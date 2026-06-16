-- 005_create_posts_rls_policies.sql
-- RLS policies for posts table

-- Policy: Select posts (public + own + followers-only)
CREATE POLICY "Users can select posts"
  ON public.posts FOR SELECT
  USING (
    visibility = 'publico' OR
    user_id = auth.uid() OR
    (visibility = 'apenas_seguidores' AND EXISTS (
      SELECT 1 FROM public.follows
      WHERE follower_id = auth.uid() AND following_id = user_id
    ))
  );

-- Policy: Authenticated users can create posts
CREATE POLICY "Authenticated users can insert posts"
  ON public.posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own posts
CREATE POLICY "Users can update own posts"
  ON public.posts FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete their own posts
CREATE POLICY "Users can delete own posts"
  ON public.posts FOR DELETE
  USING (auth.uid() = user_id);
