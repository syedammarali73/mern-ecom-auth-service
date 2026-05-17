import type { NextFunction, Request, Response } from 'express';
import type { UserService } from '../services/UserService.js';
import type { CreateUserRequest } from '../types/index.js';

export class UserController {
    constructor(private userService: UserService) {}
    async create(req: CreateUserRequest, res: Response, next: NextFunction) {
        const { firstName, lastName, email, password, role, tenantId } =
            req.body;
        try {
            const user = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
                role,
                ...(tenantId !== undefined && { tenantId }),
            });
            res.status(201).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }
}
