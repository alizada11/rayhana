const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { Client } = require("pg");

dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, "../../.env"), quiet: true });

const migrationPath = path.resolve(
  __dirname,
  "../src/db/migrations/2026-12-22-add-blog-image-alt-locales.sql"
);
const migration = fs.readFileSync(migrationPath, "utf8");

async function applyMigration() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to add localized blog image alt text");
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const table = await client.query(
      "SELECT to_regclass('public.blog_posts') AS blog_posts"
    );
    if (!table.rows[0]?.blog_posts) {
      console.log("Blog posts table is not present yet; schema push will create it.");
      return;
    }
    await client.query("BEGIN");
    await client.query(migration);
    await client.query("COMMIT");
    console.log("Localized blog image alt text schema is up to date.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

applyMigration().catch(error => {
  console.error("Could not apply the blog image alt migration", error);
  process.exitCode = 1;
});
