import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";

dotenv.config();

export const pool = new Pool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: parseInt(process.env.DB_PORT || "5432", 10),
  database: process.env.DB_NAME || "schoolsystem_db",
  user: process.env.DB_USER || "schooladmin",
  password: process.env.DB_PASSWORD || "School@2026",
  max: parseInt(process.env.DB_POOL_MAX || "50", 10),
  min: parseInt(process.env.DB_POOL_MIN || "5", 10),
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || "10000", 10),
  connectionTimeoutMillis: parseInt(process.env.DB_CONN_TIMEOUT || "3000", 10),
  statement_timeout: 10000, // 10s query timeout to safeguard connection availability
});

pool.on("error", (err) => {
  console.error("⚠️ PostgreSQL Pool Error:", err.message);
});


export async function testConnection() {
  try {
    const client = await pool.connect();
    const res = await client.query("SELECT current_database(), current_user, version()");
    client.release();
    return {
      connected: true,
      database: res.rows[0].current_database,
      user: res.rows[0].current_user,
      version: res.rows[0].version,
    };
  } catch (err) {
    return {
      connected: false,
      error: err.message,
    };
  }
}

export default pool;
