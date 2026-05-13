import { checkSchema } from 'express-validator';

export default checkSchema({
    name: {
        trim: true,
        notEmpty: {
            errorMessage: 'name is required.',
        },
    },

    address: {
        notEmpty: {
            errorMessage: 'address is required.',
        },
        trim: true,
    },
});
