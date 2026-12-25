ALTER TABLE "blog_posts"
  ADD COLUMN IF NOT EXISTS "image_alt" jsonb NOT NULL
  DEFAULT '{"en":"","fa":"","ps":""}'::jsonb;
