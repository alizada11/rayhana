const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { Client } = require("pg");

dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, "../../.env"), quiet: true });

const migrationPath = path.resolve(
  __dirname,
  "../src/db/migrations/2026-12-19-reset-yalda-coupon-pool-v3.sql"
);
const migration = fs.readFileSync(migrationPath, "utf8");
const migrationKey = "yalda-coupon-pool-v3";

async function applyMigration() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to reset the Yalda coupon pool");
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  let inTransaction = false;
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
        console.log("Yalda coupon pool v3 was already applied.");
        return;
      }
    }

    const selectionCount = await client.query(
      "SELECT count(*)::int AS count FROM yalda_reward_selections"
    );

    await client.query("BEGIN");
    inTransaction = true;
    await client.query(migration);
    await client.query("COMMIT");
    inTransaction = false;
    console.log(
      `Yalda coupon pool v3 was applied; ${selectionCount.rows[0].count} saved spin results were preserved.`
    );
  } catch (error) {
    if (inTransaction) await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

applyMigration().catch(error => {
  console.error("Could not apply the Yalda coupon pool v3 migration", error);
  process.exitCode = 1;
});
