alter policy workspace_assignments_admin_insert on public.hskrc_workspace_assignments with check((select public.is_admin()) and assigned_by=(select auth.uid()));
create function hskrc_workspace_internal.validate_assignment() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() or auth.uid() is null then raise exception 'Administrator required' using errcode='42501'; end if;
 if not exists(select 1 from public.hskrc_workspace_roles r where r.user_id=new.reviewer_id and r.active) or not exists(select 1 from public.hskrc_workspace_submissions s where s.id=new.submission_id and s.owner_id<>new.reviewer_id) then raise exception 'Reviewer must be active and independent of the submission' using errcode='42501'; end if;
 return new;
end $$;
revoke all on function hskrc_workspace_internal.validate_assignment() from public,anon,authenticated;
create trigger hskrc_workspace_validate_assignment before insert on public.hskrc_workspace_assignments for each row execute function hskrc_workspace_internal.validate_assignment();