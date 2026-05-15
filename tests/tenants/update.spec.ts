import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import {
    tenants as tenantTable,
    users as usersTable,
} from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';
import { eq } from 'drizzle-orm';

describe('PATCH /tenants/:id', () => {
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

    describe('When authenticated as admin', () => {
        it('should return a 200 status code', async () => {
            // Arrange
            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const tenant = insertedTenants[0]!;

            // Act
            const response = await request(app)
                .patch(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({ name: 'tenant name' });

            // Assert
            expect(response.statusCode).toBe(200);
        });

        it('should update only provided fields', async () => {
            // Arrange
            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const tenant = insertedTenants[0]!;

            // Act
            const response = await request(app)
                .patch(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({ name: 'tenant1' });

            const updatedTenant = await db
                .select()
                .from(tenantTable)
                .where(eq(tenantTable.id, tenant.id));

            // Assert
            expect(updatedTenant[0]?.name).toBe('tenant1');
            expect(updatedTenant[0]?.address).toBe(tenantData.address);
        });

        it('should return 400 for empty payload', async () => {
            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const tenant = insertedTenants[0]!;

            const response = await request(app)
                .patch(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({});

            expect(response.statusCode).toBe(400);
        });

        it('should return 404 if tenant does not exist', async () => {
            const response = await request(app)
                .patch('/tenants/999999')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({ name: 'updated' });

            expect(response.statusCode).toBe(404);
        });
    });

    describe(' When unauthorized', () => {
        it('should return 403 for non-admin user', async () => {
            const customerToken = jwks.token({
                sub: '1',
                role: Roles.CUSTOMER,
            });

            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const tenant = insertedTenants[0]!;

            const response = await request(app)
                .patch(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${customerToken};`])
                .send({ name: 'updated' });

            expect(response.statusCode).toBe(403);
        });
    });

    describe('When unauthenticated', () => {
        it('should return 401 without access token', async () => {
            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const tenant = insertedTenants[0]!;

            const response = await request(app)
                .patch(`/tenants/${tenant.id}`)
                .send({ name: 'updated' });

            expect(response.statusCode).toBe(401);
        });
    });
});
