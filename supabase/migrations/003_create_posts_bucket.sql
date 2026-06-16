-- 003_create_posts_bucket.sql
-- Create posts storage bucket for image/video uploads

INSERT INTO storage.buckets (id, name, public)
VALUES ('posts', 'posts', true)
ON CONFLICT (id) DO NOTHING;
