import { checkSchema } from 'express-validator';

export default checkSchema({
    email: {
        in: ['body'],
        trim: true,
        toLowerCase: true,
        notEmpty: {
            errorMessage: 'Email is required.',
        },
        isString: {
            errorMessage: 'Email must be a string',
        },
        isLength: {
            options: { max: 100 },
            errorMessage: 'Email must be at most 100 characters.',
        },
        isEmail: {
            errorMessage: 'Invalid email format.',
        },
        normalizeEmail: true,
    },

    password: {
        in: ['body'],
        trim: true,
        notEmpty: {
            errorMessage: 'Password is required.',
        },
        isString: {
            errorMessage: 'Password must be a string.',
        },
        isLength: {
            options: { min: 6, max: 100 },
            errorMessage: 'Password must be between 6 and 100 characters.',
        },
    },
});
