-- =====================================================================
-- al-nawras-german  |  Phase 3  |  Migration 3 of 4: storage
-- One public bucket for site images. Anyone may read a file; only an
-- administrator may upload, replace or delete one.
-- =====================================================================
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  5242880, -- 5 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/x-icon', 'image/vnd.microsoft.icon']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists site_media_public_read on storage.objects;
create policy site_media_public_read
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'site-media');

drop policy if exists site_media_admin_insert on storage.objects;
create policy site_media_admin_insert
  on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists site_media_admin_update on storage.objects;
create policy site_media_admin_update
  on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and public.is_admin())
  with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists site_media_admin_delete on storage.objects;
create policy site_media_admin_delete
  on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and public.is_admin());

commit;
