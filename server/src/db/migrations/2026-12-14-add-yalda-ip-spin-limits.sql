CREATE TABLE IF NOT EXISTS "yalda_wheel_settings" (
  "id" integer PRIMARY KEY,
  "max_spins_per_ip" integer NOT NULL DEFAULT 1,
  "ip_hash_secret" text NOT NULL,
  "updated_at" timestamp NOT NULL DEFAULT now(),
  CONSTRAINT "yalda_wheel_settings_singleton_check" CHECK ("id" = 1),
  CONSTRAINT "yalda_wheel_settings_spin_limit_check"
    CHECK ("max_spins_per_ip" BETWEEN 1 AND 1000)
);

CREATE TABLE IF NOT EXISTS "yalda_wheel_ip_spin_counts" (
  "ip_hash" text PRIMARY KEY,
  "spins_used" integer NOT NULL DEFAULT 0,
  "updated_at" timestamp NOT NULL DEFAULT now(),
  CONSTRAINT "yalda_wheel_ip_spin_counts_used_check" CHECK ("spins_used" >= 0)
);
