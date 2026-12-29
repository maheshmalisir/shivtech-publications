import { pool } from "../src/db";
import { migrateAll } from "../src/db/setup";
migrateAll().then(() => console.log("Database is up to date.")).finally(() => pool.end());
