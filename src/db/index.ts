import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const g = globalThis as unknown as { pool?: Pool };
export const pool = (g.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: Number(process.env.DB_POOL ?? 10) }));
export const db = drizzle(pool, { schema });
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
