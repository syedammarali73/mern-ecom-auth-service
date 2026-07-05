import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import {
    tenants as tenantsTable,
    users as usersTable,
} from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';
import { createTenant } from '../utils/index.js';

describe('GET /tenants (search)', () => {
    let jwks: ReturnType<typeof createJWKSMock>;
    let adminToken: string; // accessToken

    let userToken: string; // accessToken

    beforeAll(async () => {
        jwks = createJWKSMock('http://localhost:5501');
    });

    beforeEach(async () => {
        jwks.start();

        adminToken = jwks.token({
            sub: '1',
            role: Roles.ADMIN,
        });

        userToken = jwks.token({
            sub: '2',
            role: Roles.CUSTOMER,
        });
    });

    afterEach(async () => {
        jwks.stop();

        await db.delete(usersTable);
        await db.delete(tenantsTable);
    });

    describe('When authenticated as admin', () => {
        it('should return 200 status code', async () => {
            const tenant = await createTenant();

            const response = await request(app)
                .get(`/tenants?q=${tenant.name}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send();

            expect(response.statusCode).toBe(200);
        });

        it('should return matching tenants', async () => {
            const tenant = await createTenant();

            const response = await request(app)
                .get(`/tenants?q=${tenant.name}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send();

            expect(response.body.data).toHaveLength(1);

            expect(response.body).toEqual(
                expect.objectContaining({
                    total: 1,
                    data: expect.any(Array),
                }),
            );

            const data = response.body.data[0];

            expect(data).toEqual(
                expect.objectContaining({
                    id: tenant.id,
                    name: tenant.name,
                    address: tenant.address,
                    createdAt: expect.any(String),
                    updatedAt: expect.any(String),
                }),
            );
        });

        it('should return empty array when no tenant matches', async () => {
            await createTenant();

            const response = await request(app)
                .get('/tenants?q=non-existent-tenant')
                .set('Cookie', [`accessToken=${adminToken}`])

                .send();

            expect(response.body.data).toEqual([]);
        });

        it('should perform partial search', async () => {
            const tenant = await createTenant();

            const partialName = tenant.name.substring(0, 3);

            const response = await request(app)
                .get(`/tenants?q=${partialName}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send();

            expect(response.statusCode).toBe(200);
            expect(response.body.data).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        id: tenant.id,
                        name: tenant.name,
                    }),
                ]),
            );
        });
    });

    describe('When authenticated as non-admin', () => {
        it('should return 403 status code', async () => {
            const response = await request(app)
                .get('/tenants?q=test')
                .set('Cookie', [`accessToken=${userToken}`])
                .send();
            expect(response.statusCode).toBe(403);
        });
    });

    describe('When not authenticated', () => {
        it('should return 401 status code', async () => {
            const response = await request(app).get('/tenants?q=test').send();

            expect(response.statusCode).toBe(401);
        });
    });
});
