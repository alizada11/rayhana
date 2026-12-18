const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { Client } = require("pg");

dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, "../../.env"), quiet: true });

const migrationPath = path.resolve(
  __dirname,
  "../src/db/migrations/2026-12-18-add-yalda-coupon-marketplace.sql"
);
const migration = fs.readFileSync(migrationPath, "utf8");

async function applyMigration() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to add Yalda coupon marketplaces");
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const tables = await client.query(
      "SELECT to_regclass('public.yalda_reward_coupons') AS coupons, to_regclass('public.yalda_reward_selections') AS selections"
    );
    if (!tables.rows[0]?.coupons || !tables.rows[0]?.selections) {
      console.log("Yalda coupon tables are not present yet; schema push will create them.");
      return;
    }
    await client.query("BEGIN");
    await client.query(migration);
    await client.query("COMMIT");
    console.log("Yalda coupon marketplace schema is up to date.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

applyMigration().catch(error => {
  console.error("Could not apply the Yalda coupon marketplace migration", error);
  process.exitCode = 1;
});
