import { Config } from '../config/index.js';

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import logger from '../config/logger.js';

export const pool = new Pool({
    connectionString: Config.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false,
    },
});

export const db = drizzle(pool);

export async function initDB() {
    try {
        await pool.query('SELECT 1');
        logger.info('DB Connected');
    } catch (err) {
        logger.error('DB Connection Failed:', err);
        process.exit(1);
    }
}
