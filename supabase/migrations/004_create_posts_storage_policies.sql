-- 004_create_posts_storage_policies.sql
-- Storage policies for posts bucket

-- Policy: Public read access to posts files
CREATE POLICY "Posts files are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'posts');

-- Policy: Authenticated users can upload to posts bucket
CREATE POLICY "Authenticated users can upload posts files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'posts' 
    AND auth.role() = 'authenticated'
  );

-- Policy: Users can delete their own posts files
CREATE POLICY "Users can delete own posts files"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'posts' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Policy: Users can update their own posts files
CREATE POLICY "Users can update own posts files"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'posts'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
