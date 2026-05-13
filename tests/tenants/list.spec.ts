import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import {
    tenants as tenantTable,
    users as usersTable,
} from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';

describe('GET /tenants', () => {
    let jwks: ReturnType<typeof createJWKSMock>;
    let adminToken: string; // accessToken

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

    describe('When user is authenticated', () => {
        it('should return a 200 status code', async () => {
            const response = await request(app)
                .get('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`]);
            expect(response.statusCode).toBe(200);
        });

        it('should return all tenants', async () => {
            // Assert
            const insertedTenants = await db
                .insert(tenantTable)
                .values(tenantData)
                .returning();

            const response = await request(app)
                .get('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`]);

            const tenant = insertedTenants[0]!;

            expect(response.body).toHaveLength(1);
            expect(response.body[0]).toMatchObject({
                id: tenant.id,
                name: tenant.name,
                address: tenant.address,
            });
        });
    });
});
