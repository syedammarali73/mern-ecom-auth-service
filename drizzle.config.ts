import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import { Config } from './src/config';

export default defineConfig({
    out: './drizzle',
    schema: './src/db/schema.ts',
    dialect: 'postgresql',
    dbCredentials: {
        host: Config.DB_HOST,
        port: Number(Config.DB_PORT),
        user: Config.DB_USER,
        password: Config.DB_PASSWORD,
        database: Config.DB_NAME,
    },
});
