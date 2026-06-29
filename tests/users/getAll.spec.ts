import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import { users as usersTable } from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';
import { createTenant, createUserData } from '../utils/index.js';

describe('GET /users', () => {
    let jwks: ReturnType<typeof createJWKSMock>;

    let adminToken: string; // accessToken

    beforeAll(async () => {
        jwks = createJWKSMock('http://localhost:5501');
    });

    beforeEach(async () => {
        jwks.start();
        adminToken = jwks.token({
            sub: '1',
            role: Roles.ADMIN,
        });
    });

    afterEach(async () => {
        jwks.stop();
        await db.delete(usersTable);
    });

    describe('When authenticated as admin', () => {
        it('should return 200 status code', async () => {
            const response = await request(app)
                .get(`/users`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send();

            expect(response.statusCode).toBe(200);
        });

        it('should retur paginated users', async () => {
            const tenant = await createTenant();
            const userData = createUserData(tenant.id);

            // Add token to cookie
            await request(app)
                .post(`/users`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(userData);

            const response = await request(app)
                .get(`/users`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send();

            expect(response.body).toEqual(
                expect.objectContaining({
                    total: 1,
                    data: expect.any(Array),
                }),
            );
            expect(response.body.data).toHaveLength(1);

            expect(response.body.data[0]).toEqual(
                expect.objectContaining({
                    email: userData.email,
                    firstName: userData.firstName,
                    role: userData.role,
                    tenant: tenant.id,
                }),
            );
        });
    });
});
