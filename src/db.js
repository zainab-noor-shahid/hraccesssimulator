import mysql from "mysql2/promise";

let pool = null;

export async function getDbPool() {
  if (pool !== null) return pool;

  const {
    DB_HOST,
    DB_USER,
    DB_PASSWORD,
    DB_NAME,
    DB_PORT,
    DB_ENABLED,
  } = process.env;

  if (DB_ENABLED === "true") {
    try {
      pool = mysql.createPool({
        host: DB_HOST || "127.0.0.1",
        port: Number(DB_PORT || 3306),
        user: DB_USER || "root",
        password: DB_PASSWORD || "",
        database: DB_NAME || "hr_access",
        connectionLimit: 5,
      });
      // simple test
      await pool.query("SELECT 1");
      return pool;
    } catch (e) {
      console.warn("MySQL not available, falling back to in-memory only:", e.message);
      pool = null;
      return null;
    }
  }

  return null;
}

export async function ensureSchema() {
  const p = await getDbPool();
  if (!p) return;
  await p.query(
    `CREATE TABLE IF NOT EXISTS access_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      emp_id VARCHAR(32) NOT NULL,
      room VARCHAR(64) NOT NULL,
      access_level INT NOT NULL,
      request_time VARCHAR(8) NOT NULL,
      decision VARCHAR(16) NOT NULL,
      reason VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`
  );
}


