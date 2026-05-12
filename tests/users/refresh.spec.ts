import { eq } from 'drizzle-orm';
import app from '../../src/app.js';
import { Config } from '../../src/config/index.js';
import { Roles } from '../../src/constants/index.js';
import { db } from '../../src/db/index.js';
import { refreshTokens, users } from '../../src/db/schema.js';
import { PasswordService } from '../../src/services/PasswordService.js';
import jwt from 'jsonwebtoken';
import request from 'supertest';

describe('POST /auth/refresh', () => {
    const createTestUser = async () => {
        const passwordService = new PasswordService();

        const plainPassword = 'secret123';
        const hashedPassword = await passwordService.hash(plainPassword);

        const user = {
            firstName: 'Syed',
            lastName: 'Ali',
            email: `test_${crypto.randomUUID()}@gmail.com`,
            password: hashedPassword,
            role: Roles.CUSTOMER,
        };

        const result = await db.insert(users).values(user).returning();

        const createdUser = result[0];

        if (!createdUser) {
            throw new Error('Failed to create test user');
        }

        return {
            createdUser,
            plainPassword,
        };
    };

    const createRefreshToken = async (userId: number) => {
        const result = await db
            .insert(refreshTokens)
            .values({
                userId,
                expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
            })
            .returning();

        const tokenRow = result[0];

        if (!tokenRow) {
            throw new Error('Failed to create refresh token');
        }

        const refreshToken = jwt.sign(
            {
                sub: String(userId),
                id: String(tokenRow.id),
            },
            Config.REFRESH_TOKEN_SECRET!,
            {
                algorithm: 'HS256',
                issuer: 'auth-service',
                jwtid: String(tokenRow.id),
            },
        );

        return {
            tokenRow,
            refreshToken,
        };
    };

    let userData: Awaited<ReturnType<typeof createTestUser>>;
    let refreshTokenData: Awaited<ReturnType<typeof createRefreshToken>>;

    beforeAll(async () => {
        userData = await createTestUser();
    });

    beforeEach(async () => {
        refreshTokenData = await createRefreshToken(userData.createdUser.id);
    });

    afterAll(async () => {
        await db.delete(refreshTokens);
        await db.delete(users);
    });

    describe('Given valid refresh token', () => {
        it('should return 200 status code', async () => {
            const response = await request(app)
                .post('/auth/refresh')
                .set('Cookie', [
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            expect(response.statusCode).toBe(200);
        });

        it('should return user id', async () => {
            const response = await request(app)
                .post('/auth/refresh')
                .set('Cookie', [
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();
            expect(response.body.id).toBe(userData.createdUser.id);
        });

        it('should set accessToken cookie', async () => {
            const response = await request(app)
                .post('/auth/refresh')
                .set('Cookie', [
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            interface Headers {
                ['set-cookie']: string[];
            }

            const cookies =
                (response.headers as unknown as Headers)['set-cookie'] || [];

            expect(cookies).toBeDefined();

            const accessTokenCookie = cookies.find((cookie: string) =>
                cookie.startsWith('accessToken='),
            );

            expect(accessTokenCookie).toBeDefined();
        });

        it('should set refreshToken cookie', async () => {
            const response = await request(app)
                .post('/auth/refresh')
                .set('Cookie', [
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            interface Headers {
                ['set-cookie']: string[];
            }

            const cookies =
                (response.headers as unknown as Headers)['set-cookie'] || [];

            expect(cookies).toBeDefined();

            const refreshTokenCookie = cookies.find((cookie: string) =>
                cookie.startsWith('refreshToken='),
            );

            expect(refreshTokenCookie).toBeDefined();
        });

        it('should delete old refresh token and create a new one', async () => {
            await request(app)
                .post('/auth/refresh')
                .set('Cookie', [
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            const oldToken = await db
                .select()
                .from(refreshTokens)
                .where(eq(refreshTokens.id, refreshTokenData.tokenRow.id));

            expect(oldToken.length).toBe(0);
        });

        it('should rotate refresh token', async () => {
            const oldToken = refreshTokenData.refreshToken;

            const response = await request(app)
                .post('/auth/refresh')
                .set('Cookie', [`refreshToken=${oldToken};`])
                .send();

            interface Headers {
                ['set-cookie']: string[];
            }

            const cookies =
                (response.headers as unknown as Headers)['set-cookie'] || [];

            const refreshCookie = cookies.find((cookie: string) =>
                cookie.startsWith('refreshToken='),
            );

            expect(refreshCookie).toBeDefined();

            expect(refreshCookie).not.toContain(oldToken);
        });
    });

    describe('Given invalid refresh token', () => {
        it('should return 401 if refresh token is missing', async () => {
            const response = await request(app).post('/auth/refresh').send();

            expect(response.statusCode).toBe(401);
        });

        it('should return 401 if refresh token is invalid', async () => {
            const response = await request(app)
                .post('/auth/refresh')
                .set('Cookie', [`refreshToken=invalid-token;`])
                .send();

            expect(response.statusCode).toBe(401);
        });

        it('should return 401 if refresh token is revoked', async () => {
            const revokedToken = jwt.sign(
                {
                    sub: String(userData.createdUser.id),
                    id: '999999',
                },
                Config.REFRESH_TOKEN_SECRET!,
                {
                    algorithm: 'HS256',
                },
            );

            const response = await request(app)
                .post('/auth/refresh')
                .set('Cookie', [`refreshToken=${revokedToken};`])
                .send();

            expect(response.statusCode).toBe(401);
        });
    });
});
