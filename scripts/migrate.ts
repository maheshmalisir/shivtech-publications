import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "../src/db";
migrate(db, { migrationsFolder: "./drizzle" }).then(() => console.log("Database is up to date.")).finally(() => pool.end());
