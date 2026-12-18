-- Additive workspace tables; existing tables and policies are unchanged.
create table public.hskrc_workspace_bookmarks (
 user_id uuid not null references auth.users(id) on delete cascade,
 record_path text not null check (length(record_path) between 1 and 250 and record_path ~ '^[a-zA-Z0-9][a-zA-Z0-9_/-]*\.html(#[a-zA-Z0-9_-]+)?$'),
 created_at timestamptz not null default now(),
 primary key(user_id,record_path)
);
create table public.hskrc_workspace_submissions (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 kind text not null check(kind in ('document','oral_history','correction','research','heritage')),
 title text not null check(length(trim(title)) between 1 and 200),
 description text not null check(length(trim(description)) between 10 and 12000),
 source_reference text not null default '' check(length(source_reference)<=2000),
 rights text not null check(length(trim(rights)) between 1 and 1000),
 review_consent boolean not null check(review_consent),
 publish_consent boolean not null default false,
 status text not null default 'received' check(status in ('received','reviewing','needs_revision','approved','rejected')),
 review_note text not null default '' check(length(review_note)<=4000),
 created_at timestamptz not null default now()
);
create index hskrc_workspace_submissions_owner_idx on public.hskrc_workspace_submissions(owner_id);
create index hskrc_workspace_submissions_status_idx on public.hskrc_workspace_submissions(status,created_at);
create table public.hskrc_workspace_exhibits (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(trim(title)) between 1 and 200),
 title_fa text not null default '' check(length(title_fa)<=200),
 description text not null check(length(trim(description)) between 1 and 3000),
 description_fa text not null default '' check(length(description_fa)<=3000),
 record_path text not null check(length(record_path) between 1 and 250 and record_path ~ '^[a-zA-Z0-9][a-zA-Z0-9_/-]*\.html(#[a-zA-Z0-9_-]+)?$'),
 status text not null default 'draft' check(status in ('draft','published')),
 created_at timestamptz not null default now()
);
alter table public.hskrc_workspace_bookmarks enable row level security;
alter table public.hskrc_workspace_submissions enable row level security;
alter table public.hskrc_workspace_exhibits enable row level security;
revoke all on public.hskrc_workspace_bookmarks,public.hskrc_workspace_submissions,public.hskrc_workspace_exhibits from public,anon,authenticated;
grant select,insert,delete on public.hskrc_workspace_bookmarks to authenticated;
grant select on public.hskrc_workspace_submissions to authenticated;
grant insert(kind,title,description,source_reference,rights,review_consent,publish_consent) on public.hskrc_workspace_submissions to authenticated;
grant update(status,review_note) on public.hskrc_workspace_submissions to authenticated;
grant select on public.hskrc_workspace_exhibits to anon,authenticated;
grant insert(title,title_fa,description,description_fa,record_path,status),update(title,title_fa,description,description_fa,record_path,status) on public.hskrc_workspace_exhibits to authenticated;
create policy workspace_bookmarks_read on public.hskrc_workspace_bookmarks for select to authenticated using (user_id=(select auth.uid()));
create policy workspace_bookmarks_insert on public.hskrc_workspace_bookmarks for insert to authenticated with check (user_id=(select auth.uid()));
create policy workspace_bookmarks_delete on public.hskrc_workspace_bookmarks for delete to authenticated using (user_id=(select auth.uid()));
create policy workspace_submissions_read on public.hskrc_workspace_submissions for select to authenticated using (owner_id=(select auth.uid()) or (select public.is_admin()));
create policy workspace_submissions_insert on public.hskrc_workspace_submissions for insert to authenticated with check(owner_id=(select auth.uid()) and status='received' and review_note='' and review_consent);
create policy workspace_submissions_review on public.hskrc_workspace_submissions for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy workspace_exhibits_public on public.hskrc_workspace_exhibits for select to anon,authenticated using(status='published');
create policy workspace_exhibits_admin_read on public.hskrc_workspace_exhibits for select to authenticated using((select public.is_admin()));
create policy workspace_exhibits_admin_insert on public.hskrc_workspace_exhibits for insert to authenticated with check((select public.is_admin()));
create policy workspace_exhibits_admin_update on public.hskrc_workspace_exhibits for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
