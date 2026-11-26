import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations() {
  console.log("⚡ Connecting to PostgreSQL to execute database migrations...");
  try {
    const schemaPath = path.join(__dirname, "schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf-8");

    const client = await pool.connect();
    console.log("✓ Connected to PostgreSQL. Applying schema tables...");
    await client.query(sql);
    client.release();

    console.log("✅ All PostgreSQL tables and indexes created successfully!");
    return { success: true };
  } catch (err) {
    console.error("❌ Migration error:", err.message);
    return { success: false, error: err.message };
  }
}

// Allow direct CLI execution: node migrate.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations().then((res) => {
    if (res.success) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  });
}
