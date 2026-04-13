import request from 'supertest';
import app from '../../src/app.js';

describe('POST /auth/register', () => {
    describe('Given all fields', () => {
        it('should return the 201 status code', async () => {
            // AAA
            // Arange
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
            // Arange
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
    });
    describe('Fields are missing', () => {});
});
