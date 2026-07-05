import { checkSchema } from 'express-validator';
import type { UpdateUserRequest } from '../../types/index.js';

export default checkSchema({
    firstName: {
        optional: true,
        trim: true,
        notEmpty: {
            errorMessage: 'First name cannot be empty!',
        },
    },
    lastName: {
        optional: true,
        trim: true,
        notEmpty: {
            errorMessage: 'Last name cannot be empty!',
        },
    },
    role: {
        optional: true,
        trim: true,
        notEmpty: {
            errorMessage: 'Role cannot be empty!',
        },
    },
    email: {
        optional: true,
        trim: true,
        isEmail: {
            errorMessage: 'Invalid email!',
        },
    },
    tenant: {
        optional: true,
        trim: true,
        custom: {
            options: async (value: string, { req }) => {
                const role = (req as UpdateUserRequest).body.role;

                if (role === 'admin') {
                    return true;
                }

                if (value === null || value === undefined || value === '') {
                    throw new Error('Tenant is required for non-admin users!');
                }

                if (Number.isNaN(Number(value))) {
                    throw new TypeError('Tenant must be a valid number!');
                }

                return true;
            },
        },
    },
});
