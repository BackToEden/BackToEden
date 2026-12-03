-- Recipe photos: Supabase Storage only deletes a file the caller is allowed
-- to see through the API, so owners and moderators also need a read rule.
-- (Anyone can still VIEW a photo through its public address: the bucket is
-- public. This rule only governs listing and deleting through the API.)
create policy "post-photos: owners and moderators see their files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'post-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_admin()));
