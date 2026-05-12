import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import createHttpError from 'http-errors';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { Config } from '../config/index.js';
import { refreshTokens } from '../db/schema.js';
import type { User } from '../types/index.js';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';

export class TokenService {
    constructor(private db: NodePgDatabase) {}
    generateAccessToken(payload: JwtPayload) {
        let privateKey: Buffer;
        try {
            const __filename = fileURLToPath(import.meta.url);
            const __dirname = path.dirname(__filename);
            privateKey = fs.readFileSync(
                path.join(__dirname, '../../certs/private.pem'),
            );
        } catch (err) {
            const error = createHttpError(
                500,
                'Error while reading private key',
            );
            // return next(error);
            throw error;
        }
        const accessToken = jwt.sign(payload, privateKey, {
            algorithm: 'RS256',
            expiresIn: '1h',
            issuer: 'auth-service',
        });
        return accessToken;
    }

    generateRefreshToken(payload: JwtPayload) {
        const refreshToken = jwt.sign(payload, Config.REFRESH_TOKEN_SECRET!, {
            algorithm: 'HS256',
            expiresIn: '1y',
            issuer: 'auth-service',
            // jwtid: String(tokenRow.id),
            jwtid: String(payload.id),
        });
        return refreshToken;
    }

    async persistRefreshToken(user: User) {
        // Persist the refresh token
        const MS_IN_YEAR = new Date();
        MS_IN_YEAR.setFullYear(MS_IN_YEAR.getFullYear() + 1);

        const [tokenRow] = await this.db
            .insert(refreshTokens)
            .values({
                userId: user.id,
                expiresAt: MS_IN_YEAR,
            })
            .returning();
        return tokenRow;
    }

    async deleteRefreshToken(tokenId: number) {
        return await this.db
            .delete(refreshTokens)
            .where(eq(refreshTokens.id, tokenId));
    }
}
