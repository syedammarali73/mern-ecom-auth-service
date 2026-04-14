import request from 'supertest';
import app from '../../src/app.js';
import { db } from '../../src/db/index.js';
import { users } from '../../src/db/schema.js';
import { eq } from 'drizzle-orm';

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
                password: 'secret',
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
                password: 'secret',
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
                password: 'secret',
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
    });
    describe('Fields are missing', () => {});
});
