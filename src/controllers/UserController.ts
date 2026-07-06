import type { NextFunction, Request, Response } from 'express';
import type { UserService } from '../services/UserService.js';
import type { CreateUserRequest, QueryParams } from '../types/index.js';
import { matchedData, validationResult } from 'express-validator';
import type { Logger } from 'winston';
import createHttpError from 'http-errors';

export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly logger: Logger,
    ) {}
    async create(req: CreateUserRequest, res: Response, next: NextFunction) {
        // Validation
        const result = validationResult(req);

        if (!result.isEmpty()) {
            return next(createHttpError(400, result.array()));
        }
        const { firstName, lastName, email, password, role, tenant } = req.body;
        try {
            const user = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
                role,
                ...(tenant !== undefined && { tenant }),
            });

            return res.status(201).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        const result = validationResult(req);

        if (!result.isEmpty()) {
            return next(createHttpError(400, result.array()));
        }

        const userId = Number(req.params.id);

        if (Number.isNaN(userId)) {
            next(createHttpError(400, 'Invalid url param.'));
            return;
        }

        const { firstName, lastName, role, email, tenant } = req.body;

        try {
            const existingUser = await this.userService.findById(userId);

            if (!existingUser) {
                throw createHttpError(404, 'User not found');
            }

            const effectiveRole = role ?? existingUser.role;

            if (
                effectiveRole !== 'admin' &&
                (tenant === undefined || tenant === null || tenant === '')
            ) {
                throw createHttpError(
                    400,
                    'Tenant is required for non-admin users',
                );
            }

            const updatedUser = await this.userService.update(userId, {
                firstName,
                lastName,
                role,
                email,
                tenant,
            });

            if (!updatedUser) {
                return next(createHttpError(404, 'User not found'));
            }

            this.logger.info('User has been updated', { id: userId });

            return res.json(updatedUser);
        } catch (err) {
            next(err);
            return;
        }
    }

    async getAll(req: Request, res: Response, next: NextFunction) {
        const validatedQuery = matchedData(req, { onlyValidData: true });
        try {
            const users = await this.userService.list(
                validatedQuery as QueryParams,
            );

            this.logger.info('All users have been fetched.');

            res.json({
                currentPage: validatedQuery.currentPage as number,
                perPage: validatedQuery.perPage as number,
                total: users.total,
                data: users.data,
            });
        } catch (err) {
            next(err);
            return;
        }
    }
}
