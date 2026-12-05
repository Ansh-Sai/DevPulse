import dotenv from "dotenv";
import { Pool } from "pg";
dotenv.config();

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required in backend/.env");

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
pool.on("error", (error) => console.error("PostgreSQL pool error:", error));

export async function query<T = any>(sql: string, params: unknown[] = []) {
  return pool.query<T>(sql, params);
}
