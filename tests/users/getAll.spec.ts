import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import { users as usersTable } from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';
import {
    createAdminData,
    createTenant,
    createUserData,
} from '../utils/index.js';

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

        it('should return paginated users', async () => {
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
            const data = response.body.data[0];

            expect(data).toEqual(
                expect.objectContaining({
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    email: userData.email,
                    role: userData.role,
                }),
            );

            if (tenant) {
                expect(response.body.data[0].tenant).toEqual(
                    expect.objectContaining({
                        id: tenant.id,
                        name: tenant.name,
                        address: tenant.address,
                        createdAt: expect.any(String),
                        updatedAt: expect.any(String),
                    }),
                );
            } else {
                expect(data.tenant).toBeNull();
            }
        });

        it('should search users by email', async () => {
            const tenant = await createTenant();
            const user = createUserData(tenant.id);

            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            user.firstName = 'John';
            user.lastName = 'Cena';
            user.email = 'john@example.com';

            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .get(`/users?q=${user.email}`)
                .set('Cookie', [`accessToken=${adminToken}`]);

            expect(response.status).toBe(200);
            expect(response.body.total).toBe(1);
            expect(response.body.data).toHaveLength(1);
            expect(response.body.data[0].email).toBe(user.email);
        });

        it('should search users by full name', async () => {
            const tenant = await createTenant();
            const user = createUserData(tenant.id);

            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(user);

            const response = await request(app)
                .get(`/users?q=${user.firstName} ${user.lastName}`)
                .set('Cookie', [`accessToken=${adminToken}`]);

            expect(response.status).toBe(200);
            expect(response.body.total).toBe(1);
            expect(response.body.data).toHaveLength(1);
            expect(response.body.data[0].firstName).toBe(`${user.firstName}`);
            expect(response.body.data[0].lastName).toBe(`${user.lastName}`);
        });

        it('should filter users by role', async () => {
            const tenant = await createTenant();
            const admin = createAdminData();
            const manager = createUserData(tenant.id);

            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(admin);

            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(manager);

            const response = await request(app)
                .get(`/users?role=${Roles.ADMIN}`)
                .set('Cookie', [`accessToken=${adminToken}`]);

            expect(response.status).toBe(200);
            expect(response.body.total).toBe(1);
            expect(response.body.data).toHaveLength(1);
            expect(response.body.data[0].role).toBe(Roles.ADMIN);
        });

        it('should combine search and role filter', async () => {
            const tenant = await createTenant();

            const admin = createAdminData(tenant.id);

            const manager = createUserData(tenant.id);
            manager.firstName = 'John';

            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(admin);

            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(manager);

            const response = await request(app)
                .get(`/users?q=${admin.firstName}&role=${Roles.ADMIN}`)
                .set('Cookie', [`accessToken=${adminToken}`]);

            expect(response.status).toBe(200);
            expect(response.body.total).toBe(1);
            expect(response.body.data).toHaveLength(1);
            expect(response.body.data[0].role).toBe(Roles.ADMIN);
        });
    });
});
