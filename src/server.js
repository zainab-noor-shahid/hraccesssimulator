import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { simulateAccess, ROOMS_RULES } from "./simulate.js";
import { getDbPool, ensureSchema } from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/rules", (req, res) => {
  res.json(ROOMS_RULES);
});

app.post("/api/simulate", async (req, res) => {
  try {
    const employees = req.body;
    const results = simulateAccess(employees);

    // Optionally persist to DB if configured
    const pool = await getDbPool();
    if (pool) {
      for (const r of results) {
        await pool.execute(
          "INSERT INTO access_logs(emp_id, room, access_level, request_time, decision, reason) VALUES(?,?,?,?,?,?)",
          [
            r.id,
            r.room,
            r.access_level,
            r.request_time,
            r.decision,
            r.reason,
          ]
        );
      }
    }

    res.json(results);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/logs", async (req, res) => {
  try {
    const pool = await getDbPool();
    if (!pool) return res.json([]);
    const [rows] = await pool.query(
      "SELECT id, emp_id as id_code, room, access_level, request_time, decision, reason, created_at FROM access_logs ORDER BY id DESC LIMIT 200"
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;

ensureSchema()
  .catch(() => {})
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`HR Access Simulator running on http://localhost:${PORT}`);
    });
  });


