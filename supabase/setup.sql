-- Run once in the BonVoyage project's SQL Editor.
begin;
create table public.journals (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  meta jsonb not null check (jsonb_typeof(meta) = 'object'),
  blocks jsonb not null check (jsonb_typeof(blocks) = 'array'),
  revision integer not null default 1
);
create index journals_owner_idx on public.journals(owner_id);
alter table public.journals enable row level security;
revoke all on public.journals from public, anon, authenticated;
grant select, insert, update, delete on public.journals to authenticated;
create policy "own journals" on public.journals for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('journal-media','journal-media',false,33554432,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']);
create policy "own journal media" on storage.objects for all to authenticated
  using (bucket_id='journal-media' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check (bucket_id='journal-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
