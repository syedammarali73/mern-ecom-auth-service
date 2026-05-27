import dns from 'node:dns';

dns.setDefaultResultOrder('ipv4first');

import { Config } from '../config/index.js';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import logger from '../config/logger.js';

export const pool = new Pool({
    host: Config.DB_HOST,
    port: Number(Config.DB_PORT),
    database: Config.DB_NAME,
    user: Config.DB_USER,
    password: Config.DB_PASSWORD,
    ssl: {
        rejectUnauthorized: false,
    },
    idleTimeoutMillis: 1000,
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
