const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { Client } = require("pg");

dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, "../../.env"), quiet: true });

const migrationPath = path.resolve(
  __dirname,
  "../src/db/migrations/2026-12-14-add-yalda-reward-offer-types.sql"
);
const migration = fs.readFileSync(migrationPath, "utf8");

async function applyMigration() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to apply the Yalda offer migration");
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query("BEGIN");
    await client.query(migration);
    await client.query("COMMIT");
    console.log("Yalda coupon offer constraints are up to date.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

applyMigration().catch(error => {
  console.error("Could not apply Yalda coupon offer migration", error);
  process.exitCode = 1;
});
