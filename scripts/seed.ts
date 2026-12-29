import { pool } from "../src/db";
import { seed } from "../src/db/setup";
seed().finally(() => pool.end());
