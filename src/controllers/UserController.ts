import type { NextFunction, Request, Response } from 'express';
import type { UserService } from '../services/UserService.js';
import type { CreateUserRequest, QueryParams } from '../types/index.js';
import { matchedData } from 'express-validator';
import type { Logger } from 'winston';

export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly logger: Logger,
    ) {}
    async create(req: CreateUserRequest, res: Response, next: NextFunction) {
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
            res.status(201).json({ id: user.id });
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
