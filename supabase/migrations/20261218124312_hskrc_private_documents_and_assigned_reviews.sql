-- Isolated reviewer workflow and private document intake.
create table public.hskrc_workspace_roles(
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check(role in ('reviewer','editor')),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.hskrc_workspace_assignments(
 submission_id uuid not null references public.hskrc_workspace_submissions(id) on delete cascade,
 reviewer_id uuid not null references public.hskrc_workspace_roles(user_id),
 assigned_by uuid not null default auth.uid() references auth.users(id),
 active boolean not null default true,
 created_at timestamptz not null default now(),
 primary key(submission_id,reviewer_id)
);
create index hskrc_workspace_assignments_reviewer_idx on public.hskrc_workspace_assignments(reviewer_id,active);
create table public.hskrc_workspace_peer_reviews(
 submission_id uuid not null,
 reviewer_id uuid not null default auth.uid(),
 outcome text not null check(outcome in ('recommend','revise','decline')),
 comments text not null check(length(trim(comments)) between 10 and 8000),
 conflict_declaration text not null check(length(trim(conflict_declaration)) between 1 and 2000),
 created_at timestamptz not null default now(),
 primary key(submission_id,reviewer_id),
 foreign key(submission_id,reviewer_id) references public.hskrc_workspace_assignments(submission_id,reviewer_id)
);
create table public.hskrc_workspace_attachments(
 submission_id uuid primary key references public.hskrc_workspace_submissions(id) on delete cascade,
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 original_name text not null check(length(trim(original_name)) between 1 and 200),
 mime_type text not null check(mime_type in ('application/pdf','image/jpeg','image/png','audio/mpeg','audio/wav')),
 byte_size integer not null check(byte_size between 1 and 10485760),
 object_path text generated always as (owner_id::text||'/'||submission_id::text||'/attachment.'||case mime_type when 'application/pdf' then 'pdf' when 'image/jpeg' then 'jpg' when 'image/png' then 'png' when 'audio/mpeg' then 'mp3' else 'wav' end) stored unique,
 scan_status text not null default 'pending' check(scan_status in ('pending','cleared','rejected')),
 created_at timestamptz not null default now()
);
alter table public.hskrc_workspace_roles enable row level security;
alter table public.hskrc_workspace_assignments enable row level security;
alter table public.hskrc_workspace_peer_reviews enable row level security;
alter table public.hskrc_workspace_attachments enable row level security;
revoke all on public.hskrc_workspace_roles,public.hskrc_workspace_assignments,public.hskrc_workspace_peer_reviews,public.hskrc_workspace_attachments from public,anon,authenticated;
grant select on public.hskrc_workspace_roles,public.hskrc_workspace_assignments,public.hskrc_workspace_peer_reviews,public.hskrc_workspace_attachments to authenticated;
grant insert(user_id,role,active),update(role,active) on public.hskrc_workspace_roles to authenticated;
grant insert(submission_id,reviewer_id),update(active) on public.hskrc_workspace_assignments to authenticated;
grant insert(submission_id,outcome,comments,conflict_declaration) on public.hskrc_workspace_peer_reviews to authenticated;
grant insert(submission_id,original_name,mime_type,byte_size),update(scan_status) on public.hskrc_workspace_attachments to authenticated;
create policy workspace_roles_read on public.hskrc_workspace_roles for select to authenticated using(user_id=(select auth.uid()) or (select public.is_admin()));
create policy workspace_roles_admin_insert on public.hskrc_workspace_roles for insert to authenticated with check((select public.is_admin()));
create policy workspace_roles_admin_update on public.hskrc_workspace_roles for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy workspace_assignments_read on public.hskrc_workspace_assignments for select to authenticated using((select public.is_admin()) or (active and reviewer_id=(select auth.uid()) and exists(select 1 from public.hskrc_workspace_roles r where r.user_id=reviewer_id and r.active)));
create policy workspace_assignments_admin_insert on public.hskrc_workspace_assignments for insert to authenticated with check((select public.is_admin()) and assigned_by=(select auth.uid()) and exists(select 1 from public.hskrc_workspace_roles r where r.user_id=reviewer_id and r.active) and exists(select 1 from public.hskrc_workspace_submissions s where s.id=submission_id and s.owner_id<>reviewer_id));
create policy workspace_assignments_admin_update on public.hskrc_workspace_assignments for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy workspace_submissions_assigned_reviewers on public.hskrc_workspace_submissions for select to authenticated using(exists(select 1 from public.hskrc_workspace_assignments a where a.submission_id=id and a.reviewer_id=(select auth.uid()) and a.active));
create policy workspace_peer_reviews_read on public.hskrc_workspace_peer_reviews for select to authenticated using((select public.is_admin()) or reviewer_id=(select auth.uid()));
create policy workspace_peer_reviews_submit on public.hskrc_workspace_peer_reviews for insert to authenticated with check(reviewer_id=(select auth.uid()) and exists(select 1 from public.hskrc_workspace_assignments a where a.submission_id=hskrc_workspace_peer_reviews.submission_id and a.reviewer_id=hskrc_workspace_peer_reviews.reviewer_id and a.active));
create policy workspace_attachments_read on public.hskrc_workspace_attachments for select to authenticated using(owner_id=(select auth.uid()) or (select public.is_admin()) or (scan_status='cleared' and exists(select 1 from public.hskrc_workspace_assignments a where a.submission_id=hskrc_workspace_attachments.submission_id and a.reviewer_id=(select auth.uid()) and a.active)));
create policy workspace_attachments_owner_insert on public.hskrc_workspace_attachments for insert to authenticated with check(owner_id=(select auth.uid()) and scan_status='pending' and exists(select 1 from public.hskrc_workspace_submissions s where s.id=submission_id and s.owner_id=(select auth.uid()) and s.status in ('received','needs_revision')));
create policy workspace_attachments_admin_scan on public.hskrc_workspace_attachments for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('hskrc-private-intake','hskrc-private-intake',false,10485760,array['application/pdf','image/jpeg','image/png','audio/mpeg','audio/wav']);
create policy hskrc_private_intake_owner_upload on storage.objects for insert to authenticated with check(bucket_id='hskrc-private-intake' and exists(select 1 from public.hskrc_workspace_attachments f join public.hskrc_workspace_submissions s on s.id=f.submission_id where f.object_path=name and f.owner_id=(select auth.uid()) and f.scan_status='pending' and s.status in ('received','needs_revision')));
create policy hskrc_private_intake_read on storage.objects for select to authenticated using(bucket_id='hskrc-private-intake' and exists(select 1 from public.hskrc_workspace_attachments f where f.object_path=name));
