import { checkSchema } from 'express-validator';

export default checkSchema(
    {
        q: {
            optional: true,
            trim: true,
            customSanitizer: {
                options: (value) => {
                    return value ? value : '';
                },
            },
        },

        role: {
            optional: true,
            customSanitizer: {
                options: (value) => {
                    return value ? value : '';
                },
            },
        },

        currentPage: {
            optional: true,
            customSanitizer: {
                options: (value) => {
                    const parsedValue = Number(value);

                    return Number.isNaN(parsedValue) ? 1 : parsedValue;
                },
            },
        },

        perPage: {
            optional: true,
            customSanitizer: {
                options: (value) => {
                    const parsedValue = Number(value);

                    return Number.isNaN(parsedValue) ? 6 : parsedValue;
                },
            },
        },
    },
    ['query'],
);
