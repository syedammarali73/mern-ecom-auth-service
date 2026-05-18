import { config } from 'dotenv';

config();

function getEnv(key: string): string {
    const value = process.env[key];

    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }

    return value;
}

export const Config = {
    PORT: getEnv('PORT'),
    NODE_ENV: getEnv('NODE_ENV'),
    DATABASE_URL: getEnv('DATABASE_URL'),
    REFRESH_TOKEN_SECRET: getEnv('REFRESH_TOKEN_SECRET'),
    JWKS_URI: getEnv('JWKS_URI'),
    PRIVATE_KEY: getEnv('PRIVATE_KEY'),
};
