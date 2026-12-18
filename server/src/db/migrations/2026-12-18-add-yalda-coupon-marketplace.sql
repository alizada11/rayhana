ALTER TABLE "yalda_reward_coupons"
  ADD COLUMN IF NOT EXISTS "marketplace" text NOT NULL DEFAULT 'AMAZON';

UPDATE "yalda_reward_coupons"
SET "marketplace" = 'AMAZON'
WHERE "marketplace" IS NULL OR "marketplace" NOT IN ('AMAZON', 'SHOPINO24');

ALTER TABLE "yalda_reward_coupons"
  DROP CONSTRAINT IF EXISTS "yalda_reward_coupons_marketplace_check";
ALTER TABLE "yalda_reward_coupons"
  ADD CONSTRAINT "yalda_reward_coupons_marketplace_check"
  CHECK ("marketplace" IN ('AMAZON', 'SHOPINO24'));

ALTER TABLE "yalda_reward_selections"
  ADD COLUMN IF NOT EXISTS "marketplace_snapshot" text NOT NULL DEFAULT 'AMAZON';

UPDATE "yalda_reward_selections" AS selection
SET "marketplace_snapshot" = coupon."marketplace"
FROM "yalda_reward_coupons" AS coupon
WHERE coupon."id" = selection."coupon_id"
  AND selection."marketplace_snapshot" IS DISTINCT FROM coupon."marketplace";

ALTER TABLE "yalda_reward_selections"
  DROP CONSTRAINT IF EXISTS "yalda_reward_selections_marketplace_check";
ALTER TABLE "yalda_reward_selections"
  ADD CONSTRAINT "yalda_reward_selections_marketplace_check"
  CHECK ("marketplace_snapshot" IN ('AMAZON', 'SHOPINO24'));

DROP INDEX IF EXISTS "yalda_reward_coupons_kind_code_unique";
CREATE UNIQUE INDEX IF NOT EXISTS "yalda_reward_coupons_market_kind_code_unique"
  ON "yalda_reward_coupons" ("marketplace", "reward_kind", "code");
