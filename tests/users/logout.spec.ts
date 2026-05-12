import app from '../../src/app.js';
import { db } from '../../src/db/index.js';
import { refreshTokens, users } from '../../src/db/schema.js';
import request from 'supertest';
import createJWKSMock from 'mock-jwks';
import { PasswordService } from '../../src/services/PasswordService.js';
import { Roles } from '../../src/constants/index.js';
import jwt from 'jsonwebtoken';
import { Config } from '../../src/config/index.js';
import { eq } from 'drizzle-orm';

describe('POST /auth/logout', () => {
    let jwks: ReturnType<typeof createJWKSMock>;

    const createTestUser = async () => {
        const passwordService = new PasswordService();

        const plainPassword = 'secret123';
        const hashedPassword = await passwordService.hash(plainPassword);

        const user = {
            firstName: 'Syed',
            lastName: 'Ali',
            email: `test_${Date.now()}@gmail.com`,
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

    beforeAll(async () => {
        userData = await createTestUser();

        jwks = createJWKSMock('http://localhost:5501');
    });

    beforeEach(async () => {
        jwks.start();
    });

    afterEach(async () => {
        jwks.stop();
    });

    afterAll(async () => {
        await db.delete(refreshTokens);
        await db.delete(users);
    });

    describe('Given valid tokens', () => {
        it('should return 200 status code', async () => {
            const refreshTokenData = await createRefreshToken(
                userData.createdUser.id,
            );

            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `accessToken=${accessToken};`,
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            expect(response.statusCode).toBe(200);
        });

        it('should delete refresh token from db', async () => {
            const refreshTokenData = await createRefreshToken(
                userData.createdUser.id,
            );

            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `accessToken=${accessToken};`,
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            const deletedToken = await db
                .select()
                .from(refreshTokens)
                .where(eq(refreshTokens.id, refreshTokenData.tokenRow.id));

            expect(deletedToken.length).toBe(0);
        });

        it('should clear accessToken cookie', async () => {
            const refreshTokenData = await createRefreshToken(
                userData.createdUser.id,
            );

            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `accessToken=${accessToken};`,
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            interface Headers {
                ['set-cookie']: string[];
            }

            const cookies =
                (response.headers as unknown as Headers)['set-cookie'] || [];

            const clearedAccessToken = cookies.find((cookie: string) =>
                cookie.startsWith('accessToken='),
            );

            expect(clearedAccessToken).toContain('Expires=Thu, 01 Jan 1970');
        });

        it('should clear refreshToken cookie', async () => {
            const refreshTokenData = await createRefreshToken(
                userData.createdUser.id,
            );

            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `accessToken=${accessToken};`,
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            interface Headers {
                ['set-cookie']: string[];
            }

            const cookies =
                (response.headers as unknown as Headers)['set-cookie'] || [];

            const clearedRefreshToken = cookies.find((cookie: string) =>
                cookie.startsWith('refreshToken='),
            );

            expect(clearedRefreshToken).toContain('Expires=Thu, 01 Jan 1970');
        });

        it('should return empty object', async () => {
            const refreshTokenData = await createRefreshToken(
                userData.createdUser.id,
            );

            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `accessToken=${accessToken};`,
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            expect(response.body).toEqual({});
        });
    });

    describe('Given invalid tokens', () => {
        it('should return 401 if access token is missing', async () => {
            const refreshTokenData = await createRefreshToken(
                userData.createdUser.id,
            );

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            expect(response.statusCode).toBe(401);
        });

        it('should return 401 if refresh token is missing', async () => {
            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [`accessToken=${accessToken};`])
                .send();

            expect(response.statusCode).toBe(401);
        });

        it('should return 401 if access token is invalid', async () => {
            const refreshTokenData = await createRefreshToken(
                userData.createdUser.id,
            );

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `accessToken=invalid-token;`,
                    `refreshToken=${refreshTokenData.refreshToken};`,
                ])
                .send();

            expect(response.statusCode).toBe(401);
        });

        it('should return 401 if refresh token is invalid', async () => {
            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            const response = await request(app)
                .post('/auth/logout')
                .set('Cookie', [
                    `accessToken=${accessToken};`,
                    `refreshToken=invalid-token;`,
                ])
                .send();

            expect(response.statusCode).toBe(401);
        });
    });
});
