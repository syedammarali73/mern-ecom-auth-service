import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import { users } from '../../src/db/schema.js';

describe('POST /tenants', () => {
    afterAll(async () => {
        await db.delete(users);
    });

    describe('Given all fields', () => {
        it('should return a 201 status code', async () => {
            const tenantData = {
                name: 'Tenant name',
                address: 'Tenant address',
            };

            const response = await request(app)
                .post('/tenants')
                .send(tenantData);

            expect(response.statusCode).toBe(201);
        });
    });
});
