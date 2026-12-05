import fs from "node:fs";
import path from "node:path";
import { pool } from "../config/db";

async function main() {
  try {
    const sql = fs.readFileSync(path.join(process.cwd(), "src/config/schema.sql"), "utf8");
    await pool.query(sql);
    console.log("DevPulse schema initialized.");
  } catch (error) {
    console.error("Database initialization failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
void main();
