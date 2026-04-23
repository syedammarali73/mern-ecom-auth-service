import { checkSchema } from 'express-validator';

export default checkSchema({
    email: {
        errorMessage: 'Email is required.',
        notEmpty: true,
    },

    firstName: {
        errorMessage: 'firstName is required.',
        notEmpty: true,
    },

    lastName: {
        errorMessage: 'lastName is required.',
        notEmpty: true,
    },

    password: {
        notEmpty: {
            errorMessage: 'Password is required.',
        },
        isLength: {
            options: { min: 8 },
            errorMessage: 'Password must be at least 8 characters.',
        },
    },
});
