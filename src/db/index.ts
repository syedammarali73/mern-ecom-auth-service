import { Config } from '../config/index.js';

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

export const pool = new Pool({
    connectionString: Config.DATABASE_URL!,
});

export const db = drizzle(pool);
