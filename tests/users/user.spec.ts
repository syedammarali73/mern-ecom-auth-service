import app from '../../src/app.js';
import { db } from '../../src/db/index.js';
import { users } from '../../src/db/schema.js';
import request from 'supertest';
import createJWKSMock from 'mock-jwks';
import { PasswordService } from '../../src/services/PasswordService.js';
import { Roles } from '../../src/constants/index.js';

describe('GET /auth/self', () => {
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

    let userData: Awaited<ReturnType<typeof createTestUser>>;

    beforeAll(async () => {
        // Register user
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
        await db.delete(users);
    });

    describe('Given all fields', () => {
        it('should return the 200 status code', async () => {
            // Generate token
            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });
            const response = await request(app)
                .get('/auth/self')
                .set('Cookie', [`accessToken=${accessToken};`])
                .send();

            expect(response.statusCode).toBe(200);
        });

        it('should return the user data', async () => {
            // Generate token
            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            // Add token to cookie
            const response = await request(app)
                .get('/auth/self')
                .set('Cookie', [`accessToken=${accessToken};`])
                .send();
            // Assert
            // Check if user id matches with registered user
            expect(response.body.id).toBe(userData.createdUser.id);
        });

        it('should not return the password field', async () => {
            // Generate token
            const accessToken = jwks.token({
                sub: String(userData.createdUser.id),
                role: userData.createdUser.role,
            });

            // Add token to cookie
            const response = await request(app)
                .get('/auth/self')
                .set('Cookie', [`accessToken=${accessToken};`])
                .send();

            // Assert
            expect(response.body).not.toHaveProperty('password');
        });

        it('should return 401 status code if token does not exists', async () => {
            const response = await request(app).get('/auth/self').send();

            // Assert
            expect(response.statusCode).toBe(401);
        });
    });
});
