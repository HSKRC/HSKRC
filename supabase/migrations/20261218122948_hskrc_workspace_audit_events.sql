create schema hskrc_workspace_internal;
revoke all on schema hskrc_workspace_internal from public,anon,authenticated;
create table public.hskrc_workspace_audit (
 id bigint generated always as identity primary key,
 actor_id uuid,
 entity_type text not null check(entity_type in ('submission','exhibit')),
 entity_id uuid not null,
 action text not null check(action in ('created','status_changed','updated')),
 old_status text,
 new_status text not null,
 created_at timestamptz not null default now()
);
alter table public.hskrc_workspace_audit enable row level security;
revoke all on public.hskrc_workspace_audit from public,anon,authenticated;
grant select on public.hskrc_workspace_audit to authenticated;
create policy workspace_audit_admin_read on public.hskrc_workspace_audit for select to authenticated using((select public.is_admin()));
create index hskrc_workspace_audit_created_idx on public.hskrc_workspace_audit(created_at desc);
create function hskrc_workspace_internal.capture_change() returns trigger language plpgsql security definer set search_path='' as $$
declare typ text; act text; prior text;
begin
 if tg_table_schema<>'public' then raise exception 'Unexpected schema'; end if;
 if tg_table_name='hskrc_workspace_submissions' then typ:='submission'; elsif tg_table_name='hskrc_workspace_exhibits' then typ:='exhibit'; else raise exception 'Unexpected table'; end if;
 if auth.uid() is null then raise exception 'Authenticated actor required'; end if;
 if tg_op='INSERT' then act:='created'; prior:=null; elsif tg_op='UPDATE' then prior:=old.status; act:=case when old.status is distinct from new.status then 'status_changed' else 'updated' end; else raise exception 'Unexpected operation'; end if;
 insert into public.hskrc_workspace_audit(actor_id,entity_type,entity_id,action,old_status,new_status) values(auth.uid(),typ,new.id,act,prior,new.status);
 return new;
end $$;
revoke all on function hskrc_workspace_internal.capture_change() from public,anon,authenticated;
create trigger hskrc_workspace_submission_audit after insert or update on public.hskrc_workspace_submissions for each row execute function hskrc_workspace_internal.capture_change();
create trigger hskrc_workspace_exhibit_audit after insert or update on public.hskrc_workspace_exhibits for each row execute function hskrc_workspace_internal.capture_change();
