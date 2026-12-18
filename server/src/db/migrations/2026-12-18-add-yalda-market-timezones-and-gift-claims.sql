ALTER TABLE "yalda_reward_coupons"
  ALTER COLUMN "code" DROP NOT NULL;

ALTER TABLE "yalda_reward_selections"
  ALTER COLUMN "code_snapshot" DROP NOT NULL;

ALTER TABLE "yalda_reward_selections"
  ADD COLUMN IF NOT EXISTS "valid_from_snapshot" timestamp with time zone;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'yalda_reward_coupons'
      AND column_name = 'valid_from' AND data_type = 'timestamp without time zone'
  ) THEN
    ALTER TABLE "yalda_reward_coupons"
      ALTER COLUMN "valid_from" TYPE timestamp with time zone
      USING "valid_from" AT TIME ZONE 'UTC';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'yalda_reward_coupons'
      AND column_name = 'valid_until' AND data_type = 'timestamp without time zone'
  ) THEN
    ALTER TABLE "yalda_reward_coupons"
      ALTER COLUMN "valid_until" TYPE timestamp with time zone
      USING "valid_until" AT TIME ZONE 'UTC';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'yalda_reward_selections'
      AND column_name = 'valid_until_snapshot' AND data_type = 'timestamp without time zone'
  ) THEN
    ALTER TABLE "yalda_reward_selections"
      ALTER COLUMN "valid_until_snapshot" TYPE timestamp with time zone
      USING "valid_until_snapshot" AT TIME ZONE 'UTC';
  END IF;
END $$;

UPDATE "yalda_reward_coupons"
SET "code" = NULL
WHERE "reward_kind" = 'mandolineGift';

UPDATE "yalda_reward_selections"
SET "code_snapshot" = NULL
WHERE "reward_kind_snapshot" = 'mandolineGift';

ALTER TABLE "yalda_reward_coupons"
  DROP CONSTRAINT IF EXISTS "yalda_reward_coupons_market_check";
ALTER TABLE "yalda_reward_coupons"
  ADD CONSTRAINT "yalda_reward_coupons_market_check"
  CHECK ("market" IN ('US', 'CA', 'AU', 'DE', 'UK', 'BE', 'NL', 'IT', 'SE', 'GLOBAL'));

-- Correct the existing Yalda window where it was previously saved as open-ended,
-- through December 31, or as one shared UTC window. Keep later admin edits intact.
UPDATE "yalda_reward_coupons"
SET
  "valid_from" = timezone(
    CASE "market"
      WHEN 'US' THEN 'America/Los_Angeles'
      WHEN 'CA' THEN 'America/Toronto'
      WHEN 'AU' THEN 'Australia/Sydney'
      WHEN 'DE' THEN 'Europe/Berlin'
      WHEN 'UK' THEN 'Europe/London'
      WHEN 'BE' THEN 'Europe/Brussels'
      WHEN 'NL' THEN 'Europe/Amsterdam'
      WHEN 'IT' THEN 'Europe/Rome'
      WHEN 'SE' THEN 'Europe/Stockholm'
    END,
    timestamp '2026-12-21 00:00:00'
  ),
  "valid_until" = timezone(
    CASE "market"
      WHEN 'US' THEN 'America/Los_Angeles'
      WHEN 'CA' THEN 'America/Toronto'
      WHEN 'AU' THEN 'Australia/Sydney'
      WHEN 'DE' THEN 'Europe/Berlin'
      WHEN 'UK' THEN 'Europe/London'
      WHEN 'BE' THEN 'Europe/Brussels'
      WHEN 'NL' THEN 'Europe/Amsterdam'
      WHEN 'IT' THEN 'Europe/Rome'
      WHEN 'SE' THEN 'Europe/Stockholm'
    END,
    timestamp '2026-12-23 00:00:00'
  )
WHERE "market" <> 'GLOBAL'
  AND (
    "valid_from" IS NULL
    OR "valid_until" = timestamptz '2026-12-31 00:00:00+00'
    OR (
      "valid_from" = timestamptz '2026-12-21 00:00:00+00'
      AND "valid_until" = timestamptz '2026-12-23 00:00:00+00'
    )
  );

UPDATE "yalda_reward_selections" AS selection
SET
  "valid_from_snapshot" = coupon."valid_from",
  "valid_until_snapshot" = coupon."valid_until"
FROM "yalda_reward_coupons" AS coupon
WHERE selection."coupon_id" = coupon."id"
  AND (
    selection."valid_from_snapshot" IS NULL
    OR selection."valid_until_snapshot" = timestamptz '2026-12-31 00:00:00+00'
    OR (
      selection."valid_from_snapshot" = timestamptz '2026-12-21 00:00:00+00'
      AND selection."valid_until_snapshot" = timestamptz '2026-12-23 00:00:00+00'
    )
  );

-- Repair the current US seller-code rows whose stored dates were outside the
-- agreed Yalda window. Match the exact legacy values so later admin edits stay intact.
UPDATE "yalda_reward_coupons"
SET
  "valid_from" = timezone('America/Los_Angeles', timestamp '2026-12-21 00:00:00'),
  "valid_until" = timezone('America/Los_Angeles', timestamp '2026-12-23 00:00:00')
WHERE "market" = 'US'
  AND (
    ("code" = 'AMAZON-MANDOLINE-10'
      AND "valid_from" = timestamptz '2026-12-12 22:46:00+00'
      AND "valid_until" = timestamptz '2026-12-22 22:46:00+00')
    OR ("code" = 'AMAZON-ONE-ITEM-15'
      AND "valid_from" = timestamptz '2026-12-12 22:46:00+00'
      AND "valid_until" = timestamptz '2026-12-22 22:47:00+00')
    OR ("code" = 'AMAZON-COMBO-15'
      AND "valid_from" = timestamptz '2026-12-12 22:47:00+00'
      AND "valid_until" = timestamptz '2026-12-22 12:50:00+00')
    OR ("code" = 'AMAZON-POT-5-ALT'
      AND "valid_from" = timestamptz '2026-12-12 22:47:00+00'
      AND "valid_until" = timestamptz '2026-12-22 22:47:00+00')
    OR ("code" = 'AMAZON-MANDOLINE-5'
      AND "valid_from" = timestamptz '2026-12-12 22:34:00+00'
      AND "valid_until" = timestamptz '2026-12-30 22:34:00+00')
  );

UPDATE "yalda_reward_selections" AS selection
SET
  "valid_from_snapshot" = coupon."valid_from",
  "valid_until_snapshot" = coupon."valid_until"
FROM "yalda_reward_coupons" AS coupon
WHERE selection."coupon_id" = coupon."id"
  AND coupon."market" = 'US'
  AND coupon."code" IN (
    'AMAZON-MANDOLINE-10',
    'AMAZON-ONE-ITEM-15',
    'AMAZON-COMBO-15',
    'AMAZON-POT-5-ALT',
    'AMAZON-MANDOLINE-5'
  )
  AND (
    (coupon."code" = 'AMAZON-MANDOLINE-10'
      AND selection."valid_from_snapshot" = timestamptz '2026-12-12 22:46:00+00'
      AND selection."valid_until_snapshot" = timestamptz '2026-12-22 22:46:00+00')
    OR (coupon."code" = 'AMAZON-ONE-ITEM-15'
      AND selection."valid_from_snapshot" = timestamptz '2026-12-12 22:46:00+00'
      AND selection."valid_until_snapshot" = timestamptz '2026-12-22 22:47:00+00')
    OR (coupon."code" = 'AMAZON-COMBO-15'
      AND selection."valid_from_snapshot" = timestamptz '2026-12-12 22:47:00+00'
      AND selection."valid_until_snapshot" = timestamptz '2026-12-22 12:50:00+00')
    OR (coupon."code" = 'AMAZON-POT-5-ALT'
      AND selection."valid_from_snapshot" = timestamptz '2026-12-12 22:47:00+00'
      AND selection."valid_until_snapshot" = timestamptz '2026-12-22 22:47:00+00')
    OR (coupon."code" = 'AMAZON-MANDOLINE-5'
      AND selection."valid_from_snapshot" = timestamptz '2026-12-12 22:34:00+00'
      AND selection."valid_until_snapshot" = timestamptz '2026-12-30 22:34:00+00')
  );

ALTER TABLE "yalda_reward_coupons"
  DROP CONSTRAINT IF EXISTS "yalda_reward_coupons_code_check";
ALTER TABLE "yalda_reward_coupons"
  ADD CONSTRAINT "yalda_reward_coupons_code_check"
  CHECK (
    ("reward_kind" = 'mandolineGift' AND "code" IS NULL)
    OR ("reward_kind" <> 'mandolineGift' AND "code" IS NOT NULL)
  );

ALTER TABLE "yalda_reward_selections"
  DROP CONSTRAINT IF EXISTS "yalda_reward_selections_code_check";
ALTER TABLE "yalda_reward_selections"
  ADD CONSTRAINT "yalda_reward_selections_code_check"
  CHECK (
    ("reward_kind_snapshot" = 'mandolineGift' AND "code_snapshot" IS NULL)
    OR ("reward_kind_snapshot" <> 'mandolineGift' AND "code_snapshot" IS NOT NULL)
  );

ALTER TABLE "yalda_reward_coupons"
  DROP CONSTRAINT IF EXISTS "yalda_reward_coupons_weight_check";
ALTER TABLE "yalda_reward_coupons"
  ADD CONSTRAINT "yalda_reward_coupons_weight_check"
  CHECK (
    "selection_weight" >= 0
    AND "selection_count" >= 0
    AND ("max_selections" IS NULL OR "max_selections" > 0)
  );

-- Apply the requested odds to the existing Yalda offers once by matching the
-- previous weights; later admin changes remain intact.
UPDATE "yalda_reward_coupons"
SET "selection_weight" = 100
WHERE "reward_kind" = 'combo15' AND "selection_weight" = 600;

UPDATE "yalda_reward_coupons"
SET "selection_weight" = 40
WHERE "reward_kind" = 'both10' AND "selection_weight" = 200;

UPDATE "yalda_reward_coupons"
SET "selection_weight" = 29
WHERE "reward_kind" = 'pot15' AND "selection_weight" = 200;

-- Convert marketplace-local instants into shared local wall-clock values,
-- encoded in UTC so each visitor's selected Amazon marketplace can interpret them.
UPDATE "yalda_reward_coupons"
SET
  "valid_from" = CASE WHEN "valid_from" IS NULL THEN NULL ELSE
    (timezone(CASE "market"
      WHEN 'US' THEN 'America/Los_Angeles'
      WHEN 'CA' THEN 'America/Toronto'
      WHEN 'AU' THEN 'Australia/Sydney'
      WHEN 'DE' THEN 'Europe/Berlin'
      WHEN 'UK' THEN 'Europe/London'
      WHEN 'BE' THEN 'Europe/Brussels'
      WHEN 'NL' THEN 'Europe/Amsterdam'
      WHEN 'IT' THEN 'Europe/Rome'
      WHEN 'SE' THEN 'Europe/Stockholm'
    END, "valid_from") AT TIME ZONE 'UTC')
  END,
  "valid_until" = CASE WHEN "valid_until" IS NULL THEN NULL ELSE
    (timezone(CASE "market"
      WHEN 'US' THEN 'America/Los_Angeles'
      WHEN 'CA' THEN 'America/Toronto'
      WHEN 'AU' THEN 'Australia/Sydney'
      WHEN 'DE' THEN 'Europe/Berlin'
      WHEN 'UK' THEN 'Europe/London'
      WHEN 'BE' THEN 'Europe/Brussels'
      WHEN 'NL' THEN 'Europe/Amsterdam'
      WHEN 'IT' THEN 'Europe/Rome'
      WHEN 'SE' THEN 'Europe/Stockholm'
    END, "valid_until") AT TIME ZONE 'UTC')
  END
WHERE "market" IN ('US', 'CA', 'AU', 'DE', 'UK', 'BE', 'NL', 'IT', 'SE');

UPDATE "yalda_reward_coupons" SET "market" = 'GLOBAL' WHERE "market" <> 'GLOBAL';

ALTER TABLE "yalda_reward_coupons"
  DROP CONSTRAINT IF EXISTS "yalda_reward_coupons_market_check";
ALTER TABLE "yalda_reward_coupons"
  ADD CONSTRAINT "yalda_reward_coupons_market_check"
  CHECK ("market" = 'GLOBAL');

-- Merge copies of the same seller code that were previously stored once per market.
CREATE TEMP TABLE "yalda_coupon_global_merge" ON COMMIT DROP AS
SELECT
  "reward_kind",
  "code",
  (array_agg("id" ORDER BY "created_at", "id"))[1] AS "keep_id",
  max("selection_weight") AS "selection_weight",
  sum("selection_count")::integer AS "selection_count",
  CASE WHEN bool_or("max_selections" IS NULL) THEN NULL ELSE sum("max_selections")::integer END AS "max_selections",
  bool_or("active") AS "active",
  bool_and("sample") AS "sample",
  min("valid_from") AS "valid_from",
  max("valid_until") AS "valid_until"
FROM "yalda_reward_coupons"
GROUP BY "reward_kind", "code";

UPDATE "yalda_reward_selections" AS selection
SET "coupon_id" = merged."keep_id"
FROM "yalda_reward_coupons" AS coupon
JOIN "yalda_coupon_global_merge" AS merged
  ON merged."reward_kind" = coupon."reward_kind"
 AND merged."code" IS NOT DISTINCT FROM coupon."code"
WHERE selection."coupon_id" = coupon."id"
  AND coupon."id" <> merged."keep_id";

UPDATE "yalda_reward_coupons" AS coupon
SET
  "selection_weight" = merged."selection_weight",
  "selection_count" = merged."selection_count",
  "max_selections" = merged."max_selections",
  "active" = merged."active",
  "sample" = merged."sample",
  "valid_from" = merged."valid_from",
  "valid_until" = merged."valid_until"
FROM "yalda_coupon_global_merge" AS merged
WHERE coupon."id" = merged."keep_id";

DELETE FROM "yalda_reward_coupons" AS coupon
USING "yalda_coupon_global_merge" AS merged
WHERE coupon."reward_kind" = merged."reward_kind"
  AND coupon."code" IS NOT DISTINCT FROM merged."code"
  AND coupon."id" <> merged."keep_id";

DROP INDEX IF EXISTS "yalda_reward_coupons_market_code_unique";
CREATE UNIQUE INDEX IF NOT EXISTS "yalda_reward_coupons_kind_code_unique"
  ON "yalda_reward_coupons" ("reward_kind", "code");
ALTER TABLE "yalda_reward_coupons"
  ALTER COLUMN "market" SET DEFAULT 'GLOBAL';

CREATE TABLE IF NOT EXISTS "yalda_coupon_data_migrations" (
  "migration_key" text PRIMARY KEY,
  "applied_at" timestamp with time zone NOT NULL DEFAULT now()
);

-- Replace the previous local coupon list with the current seller-issued codes.
-- The same 15% code can be awarded for either configured 15% outcome.
UPDATE "yalda_reward_coupons"
SET "active" = false, "selection_weight" = 0
WHERE "code" IN (
    'RAYHANA-YALDA-5',
    'STOCKUPSAVE',
    'AMAZON-COMBO-15',
    'AMAZON-MANDOLINE-10',
    'AMAZON-MANDOLINE-5',
    'AMAZON-POT-5-ALT',
    'AMAZON-ONE-ITEM-15'
  )
  AND NOT EXISTS (
    SELECT 1 FROM "yalda_coupon_data_migrations"
    WHERE "migration_key" = 'yalda-sh26-global-coupons-v1'
  );

INSERT INTO "yalda_reward_coupons"
  ("code", "reward_kind", "market", "percent_off", "selection_weight", "max_selections", "selection_count", "active", "sample", "valid_from", "valid_until")
SELECT seed."code", seed."reward_kind", 'GLOBAL', seed."percent_off", seed."selection_weight",
       seed."max_selections", 0, true, false,
       timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00'
FROM (VALUES
  (NULL::text, 'mandolineGift', 0, 1, 10),
  ('SH26CH005', 'both5', 5, 1, NULL::integer),
  ('SH26CH010', 'both10', 10, 40, NULL::integer),
  ('SH26CH015', 'combo15', 15, 100, NULL::integer),
  ('SH26CH015', 'pot15', 15, 29, NULL::integer)
) AS seed("code", "reward_kind", "percent_off", "selection_weight", "max_selections")
WHERE NOT EXISTS (
  SELECT 1 FROM "yalda_coupon_data_migrations"
  WHERE "migration_key" = 'yalda-sh26-global-coupons-v1'
)
AND NOT EXISTS (
  SELECT 1 FROM "yalda_reward_coupons" existing
  WHERE existing."reward_kind" = seed."reward_kind"
    AND existing."code" IS NOT DISTINCT FROM seed."code"
);

INSERT INTO "yalda_coupon_data_migrations" ("migration_key")
VALUES ('yalda-sh26-global-coupons-v1')
ON CONFLICT DO NOTHING;
