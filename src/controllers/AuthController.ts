import type { NextFunction, Response } from 'express';
import type { RegisterUserRequest } from '../types/index.js';
import { UserService } from '../services/UserService.js';
import type { Logger } from 'winston';

export class AuthController {
    constructor(
        private userService: UserService,
        private logger: Logger,
    ) {}
    async register(
        req: RegisterUserRequest,
        res: Response,
        next: NextFunction,
    ) {
        const { firstName, lastName, email, password } = req.body;
        this.logger.debug('New request to register a user', {
            firstName,
            lastName,
            email,
            password: '******',
        });
        try {
            if (!firstName || !lastName || !email || !password) {
                return res.status(400).json({
                    message: 'All fields are required.',
                });
            }

            const user = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
            });

            this.logger.info('User has been registered', { id: user.id });

            return res.status(201).json(user);
        } catch (err) {
            next(err);
            return;
        }
    }
}
