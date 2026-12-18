CREATE TABLE IF NOT EXISTS "yalda_coupon_data_migrations" (
  "migration_key" text PRIMARY KEY,
  "applied_at" timestamp with time zone NOT NULL DEFAULT now()
);

DO $$
DECLARE
  fk record;
BEGIN
  IF EXISTS (
    SELECT 1 FROM "yalda_coupon_data_migrations"
    WHERE "migration_key" = 'yalda-coupon-pool-v3'
  ) THEN
    RETURN;
  END IF;

  -- Preserve the saved result snapshots while detaching them from the old coupon rows.
  ALTER TABLE "yalda_reward_selections" ALTER COLUMN "coupon_id" DROP NOT NULL;
  FOR fk IN
    SELECT DISTINCT constraint_row.conname
    FROM pg_constraint AS constraint_row
    JOIN pg_attribute AS column_row
      ON column_row.attrelid = constraint_row.conrelid
     AND column_row.attnum = ANY (constraint_row.conkey)
    WHERE constraint_row.contype = 'f'
      AND constraint_row.conrelid = 'yalda_reward_selections'::regclass
      AND constraint_row.confrelid = 'yalda_reward_coupons'::regclass
      AND column_row.attname = 'coupon_id'
  LOOP
    EXECUTE format(
      'ALTER TABLE "yalda_reward_selections" DROP CONSTRAINT %I',
      fk.conname
    );
  END LOOP;
  ALTER TABLE "yalda_reward_selections"
    ADD CONSTRAINT "yalda_reward_selections_coupon_id_yalda_reward_coupons_id_fk"
    FOREIGN KEY ("coupon_id") REFERENCES "yalda_reward_coupons"("id") ON DELETE SET NULL;

  UPDATE "yalda_reward_selections" SET "coupon_id" = NULL;
  DELETE FROM "yalda_reward_coupons";

  -- Recreate the six coupons shown in the current dashboard, with fresh selection counts.
  -- Dates are stored as marketplace-local wall times encoded in UTC; valid_until is exclusive.
  INSERT INTO "yalda_reward_coupons"
    ("code", "reward_kind", "marketplace", "market", "percent_off",
     "selection_weight", "max_selections", "selection_count", "active",
     "sample", "valid_from", "valid_until")
  VALUES
    (NULL, 'mandolineGift', 'AMAZON', 'GLOBAL', 0, 1, 10, 0, true, false,
      timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00'),
    ('SH26CH005', 'both5', 'AMAZON', 'GLOBAL', 5, 1, NULL, 0, true, false,
      timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00'),
    ('SH26CH010', 'both10', 'AMAZON', 'GLOBAL', 10, 40, NULL, 0, true, false,
      timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00'),
    ('SH26CH015', 'combo15', 'AMAZON', 'GLOBAL', 15, 100, NULL, 0, true, false,
      timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00'),
    ('SH26CH015', 'pot15', 'AMAZON', 'GLOBAL', 15, 29, NULL, 0, true, false,
      timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00'),
    ('SHOPINO24', 'pot15', 'SHOPINO24', 'GLOBAL', 15, 38, 29, 0, true, false,
      timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00');

  INSERT INTO "yalda_coupon_data_migrations" ("migration_key")
  VALUES ('yalda-coupon-pool-v3');
END $$;
