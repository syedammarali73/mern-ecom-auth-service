import app from '../../src/app.js';
import request from 'supertest';
import { db } from '../../src/db/index.js';
import {
    tenants as tenantsTable,
    users as usersTable,
} from '../../src/db/schema.js';
import createJWKSMock from 'mock-jwks';
import { Roles } from '../../src/constants/index.js';
import { TenantService } from '../../src/services/TenantService.js';
import { jest } from '@jest/globals';

describe('POST /tenants', () => {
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
        await db.delete(tenantsTable);
    });

    describe('Given all fields', () => {
        it('should return a 201 status code', async () => {
            const response = await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send(tenantData);

            expect(response.statusCode).toBe(201);
        });

        it('should authenticate using authorization header token', async () => {
            const response = await request(app)
                .get('/tenants')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.statusCode).toBe(200);
        });

        it('should create a tenant in the database', async () => {
            await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send(tenantData);

            const tenants = await db.select().from(tenantsTable);
            const tenant = tenants[0]!;

            expect(tenants).toHaveLength(1);
            expect(tenant.name).toBe(tenantData.name);
            expect(tenant.address).toBe(tenantData.address);
        });

        it('should return 401 when authorization token is undefined', async () => {
            const response = await request(app)
                .get('/tenants')
                .set('Authorization', 'Bearer undefined');

            expect(response.statusCode).toBe(401);
        });

        it('should return 401 if user is not authenticated', async () => {
            const response = await request(app)
                .post('/tenants')
                .send(tenantData);

            const tenants = await db.select().from(tenantsTable);

            expect(response.statusCode).toBe(401);
            expect(tenants).toHaveLength(0);
        });

        it('should return 403 if user is not an admin', async () => {
            adminToken = jwks.token({
                sub: '1',
                role: Roles.MANAGER,
            });
            const response = await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send(tenantData);

            const tenants = await db.select().from(tenantsTable);

            expect(response.statusCode).toBe(403);
            expect(tenants).toHaveLength(0);
        });
    });

    describe('validation errors', () => {
        it('should return 400 if name is missing', async () => {
            const response = await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({
                    address: tenantData.address,
                });

            const tenants = await db.select().from(tenantsTable);

            expect(response.statusCode).toBe(400);
            expect(tenants).toHaveLength(0);
        });

        it('should return 400 if address is missing', async () => {
            const response = await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({
                    name: tenantData.name,
                });

            const tenants = await db.select().from(tenantsTable);

            expect(response.statusCode).toBe(400);
            expect(tenants).toHaveLength(0);
        });

        it('should return 400 if name is empty', async () => {
            const response = await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({
                    name: '',
                    address: tenantData.address,
                });

            const tenants = await db.select().from(tenantsTable);

            expect(response.statusCode).toBe(400);
            expect(tenants).toHaveLength(0);
        });

        it('should return 400 if address is empty', async () => {
            const response = await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken};`])
                .send({
                    name: tenantData.name,
                    address: '',
                });

            const tenants = await db.select().from(tenantsTable);

            expect(response.statusCode).toBe(400);
            expect(tenants).toHaveLength(0);
        });
    });

    describe('error handling', () => {
        it('should handle tenant creation failure', async () => {
            jest.spyOn(TenantService.prototype, 'create').mockResolvedValueOnce(
                undefined as never,
            );

            const response = await request(app)
                .post('/tenants')
                .set('Cookie', [`accessToken=${adminToken}`])
                .send(tenantData);

            expect(response.statusCode).toBe(400);
            expect(response.body.errors[0].msg).toBe('Failed to create tenant');
        });
    });
});
