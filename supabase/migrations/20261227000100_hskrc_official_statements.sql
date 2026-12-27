-- Additive, not applied until the site owner approves deployment.
begin;
create table public.hskrc_official_statements (
  reference text primary key check (reference ~ '^HSKRC-ST-[0-9]{4}-[0-9]{3,6}$' and reference <> 'HSKRC-ST-2026-001'),
  issued_on date not null,
  category text not null check (category in ('statement','announcement','clarification')),
  version text not null default '1.0' check (version ~ '^[0-9]{1,4}\.[0-9]{1,4}$'),
  title_en text not null check (length(trim(title_en)) between 1 and 500),
  title_fa text not null check (length(trim(title_fa)) between 1 and 500),
  summary_en text not null check (length(trim(summary_en)) between 1 and 2000),
  summary_fa text not null check (length(trim(summary_fa)) between 1 and 2000),
  body_en text not null check (length(trim(body_en)) between 1 and 50000),
  body_fa text not null check (length(trim(body_fa)) between 1 and 50000),
  sources text not null default '' check (length(sources)<=20000),
  pdf_base64 text check (pdf_base64 is null or (length(pdf_base64)<=6990508 and pdf_base64 ~ '^JVBERi0[A-Za-z0-9+/=]*$')),
  status text not null default 'draft' check (status in ('draft','published')),
  updated_at timestamptz not null default now(),
  check (split_part(reference,'-',3)=to_char(issued_on,'YYYY')),
  check (status<>'published' or pdf_base64 is not null)
);
alter table public.hskrc_official_statements enable row level security;
revoke all on public.hskrc_official_statements from anon,authenticated;
grant select on public.hskrc_official_statements to anon,authenticated;
grant insert,update on public.hskrc_official_statements to authenticated;
create policy statements_public_read on public.hskrc_official_statements for select to anon,authenticated using(status='published');
create policy statements_admin_read on public.hskrc_official_statements for select to authenticated using((select public.is_admin()));
create policy statements_admin_insert on public.hskrc_official_statements for insert to authenticated with check((select public.is_admin()));
create policy statements_admin_update on public.hskrc_official_statements for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create index hskrc_official_statements_public_date on public.hskrc_official_statements(issued_on desc) where status='published';
commit;
