CREATE TABLE IF NOT EXISTS "yalda_coupon_data_migrations" (
  "migration_key" text PRIMARY KEY,
  "applied_at" timestamp with time zone NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "yalda_coupon_data_migrations"
    WHERE "migration_key" = 'yalda-coupon-policy-v2'
  ) THEN
    RETURN;
  END IF;

  -- Coupon selections refer to coupon rows, so reset both tables together.
  TRUNCATE TABLE "yalda_reward_selections", "yalda_reward_coupons" RESTART IDENTITY;

  -- Seed the seller-issued Amazon codes with their part of the 200-point policy.
  -- The active pool totals 171 until Shopino24's pot code is added at weight 29.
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
      timestamptz '2026-12-21 00:00:00+00', timestamptz '2026-12-23 00:00:00+00');

  INSERT INTO "yalda_coupon_data_migrations" ("migration_key")
  VALUES ('yalda-coupon-policy-v2');
END $$;
