import { config } from 'dotenv';

const env = process.env.NODE_ENV || 'dev';

config({
    path: `.env.${env}`,
});

function getEnv(key: string): string {
    const value = process.env[key];

    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }

    return value;
}

if (process.env.NODE_ENV === 'test' && process.env.IS_TEST_DB !== 'true') {
    throw new Error(
        `Refusing to run tests against non-test database: ${process.env.DB_NAME}`,
    );
}

export const Config = {
    PORT: getEnv('PORT'),
    NODE_ENV: getEnv('NODE_ENV'),
    DB_HOST: getEnv('DB_HOST'),
    DB_PORT: getEnv('DB_PORT'),
    DB_NAME: getEnv('DB_NAME'),
    DB_USER: getEnv('DB_USER'),
    DB_PASSWORD: getEnv('DB_PASSWORD'),
    REFRESH_TOKEN_SECRET: getEnv('REFRESH_TOKEN_SECRET'),
    JWKS_URI: getEnv('JWKS_URI'),
    PRIVATE_KEY: getEnv('PRIVATE_KEY'),
    URL_ORIGIN: getEnv('URL_ORIGIN'),
    MAIN_DOMAIN: process.env.MAIN_DOMAIN || undefined,
};
