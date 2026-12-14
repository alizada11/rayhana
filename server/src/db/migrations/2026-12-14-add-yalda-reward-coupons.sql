CREATE TABLE IF NOT EXISTS "yalda_reward_coupons" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "code" text NOT NULL,
  "reward_kind" text NOT NULL,
  "market" text NOT NULL,
  "percent_off" integer NOT NULL,
  "selection_weight" integer DEFAULT 1 NOT NULL,
  "max_selections" integer,
  "selection_count" integer DEFAULT 0 NOT NULL,
  "active" boolean DEFAULT false NOT NULL,
  "sample" boolean DEFAULT false NOT NULL,
  "valid_from" timestamp,
  "valid_until" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "yalda_reward_coupons_kind_check"
    CHECK ("reward_kind" IN ('both5', 'both10', 'pot15', 'mandolineGift', 'pot5', 'mandoline5', 'pot10', 'mandoline10', 'single15', 'combo15', 'pot5Extra')),
  CONSTRAINT "yalda_reward_coupons_market_check"
    CHECK ("market" IN ('US', 'CA', 'AU', 'DE', 'UK')),
  CONSTRAINT "yalda_reward_coupons_discount_check"
    CHECK ("percent_off" IN (0, 5, 10, 15)),
  CONSTRAINT "yalda_reward_coupons_weight_check"
    CHECK ("selection_weight" > 0 AND "selection_count" >= 0 AND ("max_selections" IS NULL OR "max_selections" > 0)),
  CONSTRAINT "yalda_reward_coupons_sample_inactive_check"
    CHECK (NOT ("sample" AND "active"))
);

CREATE UNIQUE INDEX IF NOT EXISTS "yalda_reward_coupons_market_code_unique"
  ON "yalda_reward_coupons" ("market", "code");
CREATE INDEX IF NOT EXISTS "yalda_reward_coupons_active_idx"
  ON "yalda_reward_coupons" ("active", "market", "reward_kind");

CREATE TABLE IF NOT EXISTS "yalda_reward_selections" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "request_id" uuid NOT NULL,
  "coupon_id" uuid NOT NULL REFERENCES "yalda_reward_coupons"("id") ON DELETE RESTRICT,
  "code_snapshot" text NOT NULL,
  "reward_kind_snapshot" text NOT NULL,
  "market_snapshot" text NOT NULL,
  "percent_off_snapshot" integer NOT NULL,
  "valid_until_snapshot" timestamp,
  "selected_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "yalda_reward_selections_request_unique"
  ON "yalda_reward_selections" ("request_id");
CREATE INDEX IF NOT EXISTS "yalda_reward_selections_coupon_idx"
  ON "yalda_reward_selections" ("coupon_id");
CREATE INDEX IF NOT EXISTS "yalda_reward_selections_selected_idx"
  ON "yalda_reward_selections" ("selected_at");

ALTER TABLE "yalda_wheel_email_results"
  ADD COLUMN IF NOT EXISTS "selection_id" uuid;
CREATE UNIQUE INDEX IF NOT EXISTS "yalda_wheel_email_results_selection_unique"
  ON "yalda_wheel_email_results" ("selection_id");

INSERT INTO "yalda_reward_coupons"
  ("code", "reward_kind", "market", "percent_off", "selection_weight", "active", "sample")
VALUES
  ('SAMPLE-AMAZON-POT-5', 'pot5', 'US', 5, 45, false, true),
  ('SAMPLE-AMAZON-MANDOLINE-5', 'mandoline5', 'US', 5, 40, false, true),
  ('SAMPLE-AMAZON-POT-10', 'pot10', 'US', 10, 18, false, true),
  ('SAMPLE-AMAZON-MANDOLINE-10', 'mandoline10', 'US', 10, 17, false, true),
  ('SAMPLE-AMAZON-ONE-ITEM-15', 'single15', 'US', 15, 10, false, true),
  ('SAMPLE-AMAZON-COMBO-15', 'combo15', 'US', 15, 5, false, true),
  ('SAMPLE-AMAZON-POT-5-ALT', 'pot5Extra', 'US', 5, 14, false, true)
ON CONFLICT ("market", "code") DO NOTHING;
