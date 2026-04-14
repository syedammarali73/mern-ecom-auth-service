import type { Response } from 'express';
import type { RegisterUserRequest } from '../types/index.js';
import { UserService } from '../services/UserService.js';

export class AuthController {
    userService: UserService;

    constructor(userService: UserService) {
        this.userService = userService;
    }
    async register(req: RegisterUserRequest, res: Response) {
        try {
            const { firstName, lastName, email, password } = req.body;
            const result = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
            });
            res.status(201).json(result);
        } catch (err) {
            res.status(500).json(err);
        }
    }
}
