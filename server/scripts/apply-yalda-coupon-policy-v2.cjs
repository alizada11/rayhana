const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { Client } = require("pg");

dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, "../../.env"), quiet: true });

const migrationPath = path.resolve(
  __dirname,
  "../src/db/migrations/2026-12-18-reset-yalda-coupon-policy-v2.sql"
);
const migration = fs.readFileSync(migrationPath, "utf8");
const migrationKey = "yalda-coupon-policy-v2";

async function applyMigration() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to reset the Yalda coupon pool");
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const tables = await client.query(
      "SELECT to_regclass('public.yalda_reward_coupons') AS coupons, to_regclass('public.yalda_reward_selections') AS selections, to_regclass('public.yalda_coupon_data_migrations') AS migrations"
    );
    if (!tables.rows[0]?.coupons || !tables.rows[0]?.selections) {
      throw new Error("Yalda coupon tables are not present; run the schema migrations first");
    }

    if (tables.rows[0]?.migrations) {
      const applied = await client.query(
        "SELECT EXISTS (SELECT 1 FROM yalda_coupon_data_migrations WHERE migration_key = $1) AS applied",
        [migrationKey]
      );
      if (applied.rows[0]?.applied) {
        console.log("Yalda coupon policy v2 was already applied.");
        return;
      }
    }

    const selectionCount = await client.query(
      "SELECT count(*)::int AS count FROM yalda_reward_selections"
    );
    if (
      selectionCount.rows[0].count > 0 &&
      process.env.YALDA_ALLOW_SELECTION_HISTORY_RESET !== "YES"
    ) {
      throw new Error(
        `Reset would also delete ${selectionCount.rows[0].count} saved Yalda spin results. Set YALDA_ALLOW_SELECTION_HISTORY_RESET=YES only if clearing those results is intended.`
      );
    }

    await client.query("BEGIN");
    await client.query(migration);
    await client.query("COMMIT");
    console.log("Yalda coupon policy v2 was applied.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

applyMigration().catch(error => {
  console.error("Could not apply the Yalda coupon policy migration", error);
  process.exitCode = 1;
});
