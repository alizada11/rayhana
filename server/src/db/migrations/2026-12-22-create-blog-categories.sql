CREATE TABLE IF NOT EXISTS "blog_categories" (
  "slug" text PRIMARY KEY,
  "name" jsonb NOT NULL,
  "description" jsonb NOT NULL DEFAULT '{"en":"","fa":"","ps":""}'::jsonb,
  "seo_title" jsonb NOT NULL DEFAULT '{"en":"","fa":"","ps":""}'::jsonb,
  "seo_description" jsonb NOT NULL DEFAULT '{"en":"","fa":"","ps":""}'::jsonb,
  "focus_keyphrase" jsonb NOT NULL DEFAULT '{"en":"","fa":"","ps":""}'::jsonb,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

INSERT INTO "blog_categories" ("slug", "name") VALUES
  ('recipes', '{"en":"Recipes","fa":"","ps":""}'::jsonb),
  ('cooking-tips', '{"en":"Cooking Tips","fa":"","ps":""}'::jsonb),
  ('afghan-cuisine', '{"en":"Afghan Cuisine","fa":"","ps":""}'::jsonb),
  ('kitchen-stories', '{"en":"Kitchen Stories","fa":"","ps":""}'::jsonb)
ON CONFLICT ("slug") DO NOTHING;

WITH legacy AS (
  SELECT DISTINCT value AS label,
    COALESCE(NULLIF(trim(both '-' FROM regexp_replace(lower(btrim(value)), '[^a-z0-9]+', '-', 'g')), ''), 'category-' || substr(md5(value), 1, 10)) AS slug
  FROM "blog_posts", LATERAL jsonb_array_elements_text("categories") AS category(value)
  WHERE btrim(value) <> ''
)
INSERT INTO "blog_categories" ("slug", "name")
SELECT slug, jsonb_build_object('en', label, 'fa', '', 'ps', '') FROM legacy
ON CONFLICT ("slug") DO NOTHING;

UPDATE "blog_posts" AS post
SET "categories" = COALESCE((
  SELECT jsonb_agg(to_jsonb(category."slug") ORDER BY category."slug")
  FROM (
    SELECT DISTINCT matched."slug"
    FROM jsonb_array_elements_text(post."categories") AS old(value)
    JOIN "blog_categories" AS matched ON matched."name"->>'en' = old.value
  ) AS category
), '[]'::jsonb);
