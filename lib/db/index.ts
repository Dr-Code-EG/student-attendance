import { drizzle as drizzleNeon } from "drizzle-orm/vercel-postgres";
import { drizzle as drizzleNode } from "drizzle-orm/node-postgres";
import { sql } from "@vercel/postgres";
import { Pool } from "pg";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __drizzleDb: ReturnType<typeof createDb> | undefined;
}

function createDb() {
  const url = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "POSTGRES_URL or DATABASE_URL is not set. On Vercel, attach a Postgres database to this project."
    );
  }

  // Vercel/Neon serverless when running on Vercel runtime; node-postgres locally.
  if (process.env.VERCEL || url.includes("neon.tech")) {
    return drizzleNeon(sql, { schema });
  }
  const pool = new Pool({ connectionString: url });
  return drizzleNode(pool, { schema });
}

export const db = global.__drizzleDb ?? createDb();
if (process.env.NODE_ENV !== "production") {
  global.__drizzleDb = db;
}

export { schema };
