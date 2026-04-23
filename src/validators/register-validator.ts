import { checkSchema } from 'express-validator';

export default checkSchema({
    email: {
        trim: true,
        toLowerCase: true,
        notEmpty: {
            errorMessage: 'Email is required.',
        },
        isEmail: {
            errorMessage: 'Invalid email format.',
        },
    },

    firstName: {
        notEmpty: {
            errorMessage: 'firstName is required.',
        },
        trim: true,
    },

    lastName: {
        notEmpty: {
            errorMessage: 'lastName is required.',
        },
        trim: true,
    },

    password: {
        notEmpty: {
            errorMessage: 'Password is required.',
        },
        isLength: {
            options: { min: 8 },
            errorMessage: 'Password must be at least 8 characters.',
        },
        trim: true,
    },
});
