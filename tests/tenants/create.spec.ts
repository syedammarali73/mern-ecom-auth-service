import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import {
    tenants as tenantsTable,
    users as usersTable,
} from '../../src/db/schema.js';

describe('POST /tenants', () => {
    const tenantData = {
        name: 'Tenant name',
        address: 'Tenant address',
    };

    afterEach(async () => {
        await db.delete(usersTable);
        await db.delete(tenantsTable);
    });

    describe('Given all fields', () => {
        it('should return a 201 status code', async () => {
            const response = await request(app)
                .post('/tenants')
                .send(tenantData);

            expect(response.statusCode).toBe(201);
        });

        it('should create a tenant in the database', async () => {
            await request(app).post('/tenants').send(tenantData);

            const tenants = await db.select().from(tenantsTable);
            const tenant = tenants[0]!;

            expect(tenants).toHaveLength(1);
            expect(tenant.name).toBe(tenantData.name);
            expect(tenant.address).toBe(tenantData.address);
        });
    });
});
