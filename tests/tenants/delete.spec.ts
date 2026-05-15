import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import {
    tenants as tenantTable,
    users as usersTable,
} from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';

describe('DELETE /tenants/:id', () => {
    let jwks: ReturnType<typeof createJWKSMock>;
    let adminToken: string;

    beforeAll(async () => {
        jwks = createJWKSMock('http://localhost:5501');
    });

    const tenantData = {
        name: 'Tenant name',
        address: 'Tenant address',
    };
    const createTenant = async () => {
        const insertedTenants = await db
            .insert(tenantTable)
            .values(tenantData)
            .returning();

        const tenant = insertedTenants[0]!;
        return tenant;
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
        it('should delete tenant successfully', async () => {
            const tenant = await createTenant();

            const response = await request(app)
                .delete(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${adminToken}`])
                .send();

            expect(response.statusCode).toBe(204);
            expect(response.body).toEqual({});
        });

        it('should return 404 if tenant does not exist', async () => {
            const response = await request(app)
                .delete('/api/tenants/99999')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send();

            expect(response.statusCode).toBe(404);
        });
    });

    describe('When unauthenticated', () => {
        it('should return 401 if user is not authenticated', async () => {
            const tenant = await createTenant();
            const response = await request(app).delete(`/tenants/${tenant.id}`);

            expect(response.statusCode).toBe(401);
        });
    });

    describe('When unauthorized', () => {
        it('should return 403 if user is not admin', async () => {
            const tenant = await createTenant();
            const customerToken = jwks.token({
                sub: '1',
                role: Roles.CUSTOMER,
            });

            const response = await request(app)
                .delete(`/tenants/${tenant.id}`)
                .set('Cookie', [`accessToken=${customerToken}`])
                .send();

            expect(response.statusCode).toBe(403);
        });
    });
});
