import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import { users as usersTable } from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';
import { createTenant, createUserData } from '../utils/index.js';

describe('PATCH /users/:id', () => {
    let jwks: ReturnType<typeof createJWKSMock>;

    let adminToken: string;
    let managerToken: string;

    beforeAll(() => {
        jwks = createJWKSMock('http://localhost:5501');
    });

    beforeEach(() => {
        jwks.start();

        adminToken = jwks.token({
            sub: '1',
            role: Roles.ADMIN,
        });

        managerToken = jwks.token({
            sub: '2',
            role: Roles.MANAGER,
        });
    });

    afterEach(async () => {
        jwks.stop();
        await db.delete(usersTable);
    });

    describe('When authenticated as admin', () => {
        it('should update firstName', async () => {
            const tenant = await createTenant();

            const user = createUserData(tenant.id);

            const createResponse = await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .patch(`/users/${createResponse.body.id}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send({
                    firstName: 'Updated Name',
                    tenant: tenant.id,
                });

            expect(response.status).toBe(200);

            expect(response.body).toEqual(
                expect.objectContaining({
                    id: createResponse.body.id,
                    firstName: 'Updated Name',
                    lastName: user.lastName,
                    email: user.email,
                    role: user.role,
                    tenant: tenant.id,
                }),
            );
        });

        it('should update multiple fields', async () => {
            const tenant = await createTenant();

            const user = createUserData(tenant.id);

            const createResponse = await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .patch(`/users/${createResponse.body.id}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send({
                    firstName: 'John',
                    lastName: 'Cena',
                    email: 'john@example.com',
                    tenant: tenant.id,
                });

            expect(response.status).toBe(200);

            expect(response.body).toEqual(
                expect.objectContaining({
                    firstName: 'John',
                    lastName: 'Cena',
                    email: 'john@example.com',
                    tenant: tenant.id,
                }),
            );
        });

        it('should update tenant', async () => {
            const tenant1 = await createTenant();
            const tenant2 = await createTenant();

            const user = createUserData(tenant1.id);

            const createResponse = await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .patch(`/users/${createResponse.body.id}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send({
                    tenant: tenant2.id,
                });

            expect(response.status).toBe(200);
            expect(response.body.tenant).toBe(tenant2.id);
        });

        it('should remove tenant when role is updated to admin', async () => {
            const tenant = await createTenant();

            const user = createUserData(tenant.id);

            const createResponse = await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .patch(`/users/${createResponse.body.id}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send({
                    role: Roles.ADMIN,
                });

            expect(response.status).toBe(200);

            expect(response.body.role).toBe(Roles.ADMIN);
            expect(response.body.tenant).toBeNull();
        });

        it('should return 404 for non-existing user', async () => {
            const response = await request(app)
                .patch('/users/999999')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send({
                    firstName: 'John',
                });

            expect(response.status).toBe(404);
        });
    });

    describe('Authentication', () => {
        it('should return 401 without token', async () => {
            const response = await request(app).patch('/users/1').send({
                firstName: 'John',
            });

            expect(response.status).toBe(401);
        });

        it('should return 403 for non-admin user', async () => {
            const response = await request(app)
                .patch('/users/1')
                .set('Cookie', [`accessToken=${managerToken}`])
                .send({
                    firstName: 'John',
                });

            expect(response.status).toBe(403);
        });
    });

    describe('Validation', () => {
        it('should return 400 for invalid email', async () => {
            const tenant = await createTenant();

            const user = createUserData(tenant.id);

            const createResponse = await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .patch(`/users/${createResponse.body.id}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send({
                    email: 'invalid-email',
                });

            expect(response.status).toBe(400);
        });

        it('should return 400 for invalid role', async () => {
            const tenant = await createTenant();

            const user = createUserData(tenant.id);

            const createResponse = await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .patch(`/users/${createResponse.body.id}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send({
                    role: 'super-admin',
                });

            expect(response.status).toBe(400);
        });
    });
});
