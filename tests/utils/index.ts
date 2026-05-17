import createHttpError from 'http-errors';
import { Roles } from '../../src/constants/index.js';
import { TenantService } from '../../src/services/TenantService.js';
import { db } from '../../src/db/index.js';

export const isJWT = (token: string | null): boolean => {
    if (token === null) {
        return false;
    }

    const parts = token.split('.');
    if (parts.length !== 3) {
        return false;
    }

    try {
        parts.forEach((part) => {
            Buffer.from(part, 'base64').toString('utf-8');
        });
        return true;
    } catch (err) {
        return false;
    }
};

const tenantData = {
    name: 'Tenant name',
    address: 'Tenant address',
};

export const createTenant = async () => {
    const tenantService = new TenantService(db);
    const tenant = await tenantService.create(tenantData);

    if (!tenant) {
        throw createHttpError(404, 'Tenant not found');
    }

    return tenant;
};

export const createUserData = (tenantId: number) => ({
    firstName: 'Syed',
    lastName: 'Ali',
    email: `test_${crypto.randomUUID()}@gmail.com`,
    password: 'secret123',
    tenantId,
    role: Roles.MANAGER,
});
