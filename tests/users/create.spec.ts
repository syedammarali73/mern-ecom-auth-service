import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import { users as usersTable } from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';
import { UserRepository } from '../../src/repositories/UserRepository.js';
import { createTenant, createUserData } from '../utils/index.js';

describe('POST /users', () => {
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

    describe('Given all fields', () => {
        it('should return 201 status code', async () => {
            const tenant = await createTenant();
            const userData = createUserData(tenant.id);

            const response = await request(app)
                .post(`/users`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(userData);

            expect(response.statusCode).toBe(201);
        });

        it('should persist user in the database', async () => {
            const tenant = await createTenant();
            const userData = createUserData(tenant.id);

            // Add token to cookie
            await request(app)
                .post(`/users`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(userData);

            const userRepo = new UserRepository(db);
            const user = await userRepo.findByEmail(userData.email);

            expect(user?.email).toBe(userData.email);
        });

        it('should create a manager user', async () => {
            const tenant = await createTenant();
            const userData = createUserData(tenant.id);

            // Add token to cookie
            await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(userData);

            const userRepo = new UserRepository(db);
            const user = await userRepo.findByEmail(userData.email);

            expect(user?.role).toBe(Roles.MANAGER);
        });

        it('should return 403 if non admin user tries to create a user', async () => {
            const tenant = await createTenant();
            const userData = createUserData(tenant.id);

            const managerToken = jwks.token({
                sub: '1',
                role: Roles.MANAGER,
            });

            // Add token to cookie
            const response = await request(app)
                .post('/users')
                .set('Cookie', [`accessToken=${managerToken};`])
                .send(userData);

            expect(response.statusCode).toBe(403);
        });
    });
});
