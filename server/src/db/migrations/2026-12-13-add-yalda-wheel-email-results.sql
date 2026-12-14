CREATE TABLE IF NOT EXISTS "yalda_wheel_email_results" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "request_id" uuid NOT NULL,
  "email" text NOT NULL,
  "result" text NOT NULL,
  "language" text NOT NULL,
  "marketing_consent" boolean DEFAULT false NOT NULL,
  "delivery_status" text DEFAULT 'pending' NOT NULL,
  "sent_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "yalda_wheel_email_results_status_check"
    CHECK ("delivery_status" IN ('pending', 'sent', 'failed')),
  CONSTRAINT "yalda_wheel_email_results_language_check"
    CHECK ("language" IN ('en', 'fa', 'ps')),
  CONSTRAINT "yalda_wheel_email_results_result_check"
    CHECK ("result" IN ('pot5', 'mandoline5', 'pot10', 'mandoline10', 'single15', 'combo15', 'mandolineGift', 'pot5Extra'))
);

CREATE UNIQUE INDEX IF NOT EXISTS "yalda_wheel_email_results_request_id_unique"
  ON "yalda_wheel_email_results" ("request_id");

CREATE INDEX IF NOT EXISTS "yalda_wheel_email_results_created_at_idx"
  ON "yalda_wheel_email_results" ("created_at" DESC);
