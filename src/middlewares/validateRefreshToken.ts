import { expressjwt } from 'express-jwt';
import type { Request } from 'express';
import { Config } from '../config/index.js';
import { and, eq } from 'drizzle-orm';
import type { AuthCookie, IRefreshTokenPayload } from '../types/index.js';
import { db } from '../db/index.js';
import { refreshTokens } from '../db/schema.js';
import logger from '../config/logger.js';

export default expressjwt({
    secret: Config.REFRESH_TOKEN_SECRET!,
    algorithms: ['HS256'],

    getToken(req: Request) {
        const { refreshToken } = req.cookies as AuthCookie;
        return refreshToken;
    },

    async isRevoked(request: Request, token) {
        try {
            const payload = token?.payload as IRefreshTokenPayload;

            const tokenId = Number(payload.id);
            const userId = Number(payload.sub);

            const [refreshToken] = await db
                .select()
                .from(refreshTokens)
                .where(
                    and(
                        eq(refreshTokens.id, tokenId),
                        eq(refreshTokens.userId, userId),
                    ),
                )
                .limit(1);

            return !refreshToken;
        } catch (err) {
            logger.error('Error while getting the refresh token', {
                err,
                id: (token?.payload as IRefreshTokenPayload)?.id,
            });

            return true;
        }
    },
});
