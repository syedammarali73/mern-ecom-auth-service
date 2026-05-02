import request from 'supertest';
import app from '../../src/app.js';
import { db } from '../../src/db/index.js';
import { refreshTokens, users } from '../../src/db/schema.js';
import { eq } from 'drizzle-orm';
import { Roles } from '../../src/constants/index.js';
import { PasswordService } from '../../src/services/PasswordService.js';
import { isJWT } from '../utils/index.js';

describe('POST /auth/register', () => {
    afterEach(async () => {
        await db.delete(users);
    });

    describe('Given all fields', () => {
        it('should return the 201 status code', async () => {
            // AAA
            // Arrange
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };
            // Act
            const response = await request(app)
                .post('/auth/register')
                .send(userData);
            // Assert
            expect(response.statusCode).toBe(201);
        });

        it('should return valid json response', async () => {
            // Arrange
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };
            // Act
            const response = await request(app)
                .post('/auth/register')
                .send(userData);
            // Assert
            expect(
                (response.headers as Record<string, string>)['content-type'],
            ).toEqual(expect.stringContaining('json'));
        });

        it('should persist the user in the database', async () => {
            // Arrange
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };
            // Act
            await request(app).post('/auth/register').send(userData);
            // Query specific user
            const result = await db
                .select()
                .from(users)
                .where(eq(users.email, userData.email));

            // Assertions
            expect(result).toHaveLength(1);
            const savedUser = result[0]!;
            expect(savedUser.firstName).toBe(userData.firstName);
            expect(savedUser.lastName).toBe(userData.lastName);
            expect(savedUser.email).toBe(userData.email);
        });

        it('should return an id of the created user', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            expect(response.body).toHaveProperty('id');
        });

        it('should return valid response body', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            expect(response.body).toMatchObject({
                id: expect.any(Number),
                firstName: userData.firstName,
                lastName: userData.lastName,
                email: userData.email,
                role: Roles.CUSTOMER,
            });
        });

        it('should store hashed password in DB', async () => {
            // Arrange
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };
            // Act
            await request(app).post('/auth/register').send(userData);

            // Assert
            const result = await db
                .select()
                .from(users)
                .where(eq(users.email, userData.email));

            const savedUser = result[0]!;

            const pass = new PasswordService();
            const isMatch = await pass.compare(
                userData.password,
                savedUser.password,
            );

            expect(savedUser.password).toBeDefined();
            expect(savedUser.password).not.toBe(userData.password);
            expect(savedUser.password.length).toBeGreaterThan(20);
            expect(isMatch).toBe(true);
        });

        it('should not return password in response', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            expect(response.body.password).toBeUndefined();
        });

        it('should assign a customer role', async () => {
            // Arrange
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };
            // Act
            await request(app).post('/auth/register').send(userData);
            // Assert
            const result = await db
                .select()
                .from(users)
                .where(eq(users.email, userData.email));

            const savedUser = result[0]!;

            expect(savedUser).toHaveProperty('role');
            expect(savedUser.role).toBe(Roles.CUSTOMER);
        });

        it('should return the access token and refresh token inside a cookie', async () => {
            // Arrange
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };
            // Act
            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            // Assert
            interface Headers {
                ['set-cookie']: string[];
            }
            let accessToken = null;
            let refreshToken = null;
            const cookies =
                (response.headers as unknown as Headers)['set-cookie'] || [];
            cookies.forEach((cookie) => {
                if (cookie.startsWith('accessToken=')) {
                    accessToken = cookie.split(';')[0]?.split('=')[1];
                }
                if (cookie.startsWith('refreshToken=')) {
                    refreshToken = cookie.split(';')[0]?.split('=')[1];
                }
            });

            expect(accessToken).not.toBeNull();
            expect(refreshToken).not.toBeNull();

            expect(isJWT(accessToken)).toBeTruthy();
            expect(isJWT(refreshToken)).toBeTruthy();
        });

        it('should store the refresh token in the database', async () => {
            // Arrange
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };
            // Act
            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            // Assert
            const refreshTokensData = await db.select().from(refreshTokens);
            expect(refreshTokensData).toHaveLength(1);
            const token = refreshTokensData[0]!;
            expect(token).toBeDefined();
            expect(token.id).toBeDefined();
            expect(token.userId).toBe(response.body.id);
            expect(token.expiresAt).toBeInstanceOf(Date);
            expect(token.expiresAt.getTime()).toBeGreaterThan(Date.now());

            const tokensForUser = refreshTokensData.filter(
                (t) => t.userId === response.body.id,
            );
            expect(tokensForUser).toHaveLength(1);
            // expect(refreshTokensData[0]!.id);
            // expect(response.body.id === refreshTokensData[0]?.userId);
        });
    });

    describe('Fields are missing', () => {
        it('should return 400 if firstName is missing', async () => {
            const userData = {
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            const result = await db.select().from(users);
            expect(response.statusCode).toBe(400);

            expect(result).toHaveLength(0);
        });

        it('should return 400 if lastName is missing', async () => {
            const userData = {
                firstName: 'Syed',
                email: `test_${Date.now()}@gmail.com`,
                password: 'secret123',
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);
            const result = await db.select().from(users);

            expect(response.statusCode).toBe(400);
            expect(result).toHaveLength(0);
        });

        it('should return 400 if email is missing', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                password: 'secret123',
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            const result = await db.select().from(users);

            expect(response.statusCode).toBe(400);
            expect(result).toHaveLength(0);
        });

        it('should return 400 if password is missing', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_${Date.now()}@gmail.com`,
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);
            const result = await db.select().from(users);

            expect(response.statusCode).toBe(400);
            expect(result).toHaveLength(0);
        });

        it('should return 400 if password is less than 8 characters', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                password: 'short',
                email: `test_${Date.now()}@gmail.com`,
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            const result = await db.select().from(users);

            expect(response.status).toBe(400);
            expect(result).toHaveLength(0);
        });
    });

    describe('Email already exists', () => {
        it('should return 409 if email already exists', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `test_syed@gmail.com`,
                password: 'secret123',
            };

            await request(app).post('/auth/register').send(userData);

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            const result = await db
                .select()
                .from(users)
                .where(eq(users.email, userData.email));

            expect(response.statusCode).toBe(409);
            expect(result).toHaveLength(1);
        });
    });

    describe('Fields sanitization', () => {
        it('should trim firstName, lastName and email', async () => {
            const userData = {
                firstName: '  Syed  ',
                lastName: '  Ali  ',
                email: `  test_${Date.now()}@gmail.com  `,
                password: 'secret123',
            };

            await request(app).post('/auth/register').send(userData);
            const result = await db.select().from(users);

            const savedUser = result[0]!;

            expect(savedUser.firstName).toBe('Syed');
            expect(savedUser.lastName).toBe('Ali');
            expect(savedUser.email).toBe(userData.email.trim());
        });

        it('should normalize email to lowercase', async () => {
            const userData = {
                firstName: 'Syed',
                lastName: 'Ali',
                email: `TEST_${Date.now()}@GMAIL.COM`,
                password: 'secret123',
            };

            await request(app).post('/auth/register').send(userData);

            const result = await db.select().from(users);
            const savedUser = result[0]!;

            expect(savedUser.email).toBe(userData.email.toLowerCase());
        });

        it('should treat email case-insensitively', async () => {
            const email = `test_${Date.now()}@gmail.com`;

            await request(app).post('/auth/register').send({
                firstName: 'Syed',
                lastName: 'Ali',
                email: email.toUpperCase(),
                password: 'secret123',
            });

            const response = await request(app).post('/auth/register').send({
                firstName: 'Syed',
                lastName: 'Ali',
                email: email.toLowerCase(),
                password: 'secret123',
            });

            expect(response.statusCode).toBe(409);
        });
    });
});
