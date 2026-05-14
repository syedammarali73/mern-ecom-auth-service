import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import {
    tenants as tenantTable,
    users as usersTable,
} from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';

describe('GET /tenants/:id', () => {
    let jwks: ReturnType<typeof createJWKSMock>;
    let adminToken: string;

    beforeAll(async () => {
        jwks = createJWKSMock('http://localhost:5501');
    });

    const tenantData = {
        name: 'Tenant name',
        address: 'Tenant address',
    };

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
        await db.delete(tenantTable);
    });

    describe('When tenant exists', () => {
        it('should return a 200 status code', async () => {
            // Arrange
            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const tenant = insertedTenants[0]!;
            // Act
            const response = await request(app)
                .get(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${adminToken};`])
                .send();

            // Assert
            expect(response.statusCode).toBe(200);
        });

        it('should return tenant by id', async () => {
            // Assert
            // Arrange
            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const tenant = insertedTenants[0]!;

            const response = await request(app)
                .get(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${adminToken};`])
                .send();

            // Assert
            expect(response.body).toMatchObject({ id: tenant.id });
        });
    });

    describe('When tenant does not exist', () => {
        it('should return 404 status code', async () => {
            // Act
            const response = await request(app)
                .get('/tenants/9999')
                .set('Cookie', [`accessToken=${adminToken};`]);

            // Assert
            expect(response.statusCode).toBe(404);
        });
    });

    describe('Authentication and authorization', () => {
        it('should return 401 if user is not authenticated', async () => {
            // Act
            const response = await request(app).get('/tenants/1');

            // Assert
            expect(response.statusCode).toBe(401);
        });

        it('should return 403 if user is not an admin', async () => {
            // Arrange
            const managerToken = jwks.token({
                sub: '1',
                role: Roles.MANAGER,
            });

            // Act
            const response = await request(app)
                .get('/tenants/1')
                .set('Cookie', [`accessToken=${managerToken};`]);

            // Assert
            expect(response.statusCode).toBe(403);
        });
    });
});
