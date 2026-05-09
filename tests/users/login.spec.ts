import { users } from '../../src/db/schema.js';
import request from 'supertest';
import app from '../../src/app.js';
import { db } from '../../src/db/index.js';
import { isJWT } from '../utils/index.js';
import { PasswordService } from '../../src/services/PasswordService.js';

const createTestUser = async () => {
    const pass = new PasswordService();
    const plainPassword = 'secret123';
    const hashed = await pass.hash(plainPassword);

    const user = {
        firstName: 'Test',
        lastName: 'User',
        email: `test_${crypto.randomUUID()}@gmail.com`,
        password: hashed,
        role: 'customer',
    };

    await db.insert(users).values(user);

    return { ...user, plainPassword };
};

let userData: Awaited<ReturnType<typeof createTestUser>>;

beforeAll(async () => {
    userData = await createTestUser();
});

afterAll(async () => {
    await db.delete(users);
});

describe('POST /auth/login', () => {
    describe('Given valid credentials', () => {
        it('should return the 200 status code', async () => {
            // AAA
            // Arrange
            const response = await request(app).post('/auth/login').send({
                email: userData.email,
                password: userData.plainPassword,
            });

            // Assert
            expect(response.statusCode).toBe(200);
        });

        it('should return tokens', async () => {
            // Act
            const response = await request(app).post('/auth/login').send({
                email: userData.email,
                password: userData.plainPassword,
            });
            // console.log(response);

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
    });

    describe('Given invalid email', () => {
        it('should return 401', async () => {
            const response = await request(app).post('/auth/login').send({
                email: 'notfound@gmail.com',
                password: 'secret123',
            });

            expect(response.statusCode).toBe(401);
        });

        it('should return 400 for invalid email format', async () => {
            const response = await request(app).post('/auth/login').send({
                email: 'invalid-email',
                password: 'secret123',
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 if email is not a string', async () => {
            const response = await request(app).post('/auth/login').send({
                email: 12345,
                password: 'secret123',
            });

            expect(response.statusCode).toBe(400);
        });
    });

    describe('Given wrong password', () => {
        it('should return 401', async () => {
            const response = await request(app).post('/auth/login').send({
                email: userData.email,
                password: 'wrongpass',
            });

            expect(response.statusCode).toBe(401);
        });
    });

    describe('Given missing fields', () => {
        it('should return 400', async () => {
            const response = await request(app).post('/auth/login').send({
                email: '',
                password: '',
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 if request body is empty', async () => {
            const response = await request(app).post('/auth/login').send({});
            expect(response.statusCode).toBe(400);
        });
    });

    describe('Security', () => {
        describe('SQL Injection attempts', () => {
            it('should return 400 for SQL injection in email field', async () => {
                const response = await request(app).post('/auth/login').send({
                    email: "' OR 1=1 --",
                    password: 'anything',
                });

                expect(response.statusCode).toBe(400);
            });
        });
        describe('XSS attempts', () => {
            it('should not execute or reflect script tags', async () => {
                const response = await request(app).post('/auth/login').send({
                    email: '<script>alert("xss")</script>',
                    password: 'password',
                });

                expect(response.statusCode).toBe(400);
                expect(response.body.errors).toBeDefined();
                expect(response.body.errors[0].msg).toBe(
                    'Invalid email format.',
                );
            });
        });
        describe('Prevent DoS', () => {
            it('should reject very long email', async () => {
                const longEmail = 'a'.repeat(500) + '@gmail.com';

                const response = await request(app).post('/auth/login').send({
                    email: longEmail,
                    password: 'secret123',
                });

                expect(response.statusCode).toBe(400);
            });
        });
    });
});
