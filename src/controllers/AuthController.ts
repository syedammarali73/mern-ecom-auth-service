import type { Response, NextFunction } from 'express';
import type { AuthRequest, RegisterUserRequest } from '../types/index.js';
import { UserService } from '../services/UserService.js';
import type { Logger } from 'winston';
import { validationResult } from 'express-validator';
import { type JwtPayload } from 'jsonwebtoken';
import type { TokenService } from '../services/TokenService.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import type { PasswordService } from '../services/PasswordService.js';
import createHttpError from 'http-errors';
import { Roles } from '../constants/index.js';

export class AuthController {
    constructor(
        private readonly userService: UserService,
        private readonly logger: Logger,
        private readonly tokenService: TokenService,
        private readonly userRepo: UserRepository,
        private readonly passwordService: PasswordService,
    ) {}
    async register(
        req: RegisterUserRequest,
        res: Response,
        next: NextFunction,
    ) {
        const result = validationResult(req);

        if (!result.isEmpty()) {
            return next(createHttpError(400, result.array()));
        }

        const { firstName, lastName, email, password } = req.body;

        this.logger.debug('New request to register a user', {
            firstName,
            lastName,
            email,
            password: '******',
        });
        try {
            const user = await this.userService.create({
                firstName,
                lastName,
                email,
                password,
                role: Roles.CUSTOMER,
            });

            this.logger.info('User has been registered', { id: user.id });

            const payload: JwtPayload = {
                sub: String(user.id),
                role: user.role,
            };
            const accessToken = this.tokenService.generateAccessToken(payload);

            const newRefreshToken =
                await this.tokenService.persistRefreshToken(user);

            if (!newRefreshToken) {
                throw new Error('Failed to create refresh token');
            }

            const refreshToken = this.tokenService.generateRefreshToken({
                ...payload,
                id: String(newRefreshToken.id),
            });

            res.cookie('accessToken', accessToken, {
                domain: 'localhost',
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60, // 1hr
                httpOnly: true,
            });

            res.cookie('refreshToken', refreshToken, {
                domain: 'localhost',
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60 * 24 * 365, // 1y
                httpOnly: true,
            });

            this.logger.info('User has been created', { id: user.id });

            return res.status(201).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async login(req: RegisterUserRequest, res: Response, next: NextFunction) {
        const result = validationResult(req);

        if (!result.isEmpty()) {
            return next(createHttpError(400, result.array()));
        }

        const { email, password } = req.body;

        this.logger.debug('New request to login a user', {
            email,
            password: '******',
        });

        // Check if username(email) exists in database
        // Compare password
        // Generate tokens
        // Add tokens to Cookies
        // Return the response(id)
        try {
            const user = await this.userRepo.findByEmail(email);

            if (!user) {
                const error = createHttpError(
                    401,
                    'Email or password does not match.',
                );
                next(error);
                return;
            }
            // Compare password
            const passwordMatch = await this.passwordService.compare(
                password,
                user.password,
            );
            if (!passwordMatch) {
                this.logger.warn('Login failed', {
                    email,
                    reason: 'Invalid password',
                });
                const error = createHttpError(
                    401,
                    'Email or password does not match.',
                );
                next(error);
                return;
            }
            const payload: JwtPayload = {
                sub: String(user.id),
                role: user.role,
            };
            const accessToken = this.tokenService.generateAccessToken(payload);

            const newRefreshToken =
                await this.tokenService.persistRefreshToken(user);

            if (!newRefreshToken) {
                throw new Error('Failed to create refresh token');
            }

            const refreshToken = this.tokenService.generateRefreshToken({
                ...payload,
                id: String(newRefreshToken.id),
            });

            res.cookie('accessToken', accessToken, {
                domain: 'localhost',
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60, // 1hr
                httpOnly: true,
            });

            res.cookie('refreshToken', refreshToken, {
                domain: 'localhost',
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60 * 24 * 365, // 1y
                httpOnly: true,
            });

            this.logger.info('User has been logged in', { id: user.id });

            return res.status(200).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async self(req: AuthRequest, res: Response, next: NextFunction) {
        if (!req.auth?.sub || Number.isNaN(Number(req.auth.sub))) {
            return next(createHttpError(400, 'Invalid auth token payload'));
        }

        try {
            this.logger.debug('Request for fetching self user', {
                id: req.auth.sub,
            });

            // token: req.auth.sub
            const user = await this.userRepo.findByIdWithTenant(
                Number(req.auth.sub),
            );

            if (!user) {
                return next(createHttpError(404, 'User not found'));
            }

            this.logger.info('Self user fetched', {
                id: user.user.id,
            });

            res.json({
                id: user.user.id,
                firstName: user.user.firstName,
                lastName: user.user.lastName,
                email: user.user.email,
                role: user.user.role,
                tenant: user.tenant,
            });
        } catch (err) {
            next(err);
            return;
        }
    }

    async refresh(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const payload: JwtPayload = {
                sub: req.auth.sub,
                role: req.auth.role,
            };

            const accessToken = this.tokenService.generateAccessToken(payload);

            const user = await this.userRepo.findById(Number(req.auth.sub));

            if (!user) {
                return next(
                    createHttpError(400, 'User with the token not found.'),
                );
            }

            const newRefreshToken =
                await this.tokenService.persistRefreshToken(user);

            // Delete old refresh token
            await this.tokenService.deleteRefreshToken(Number(req.auth.id));

            if (!newRefreshToken) {
                throw new Error('Failed to create refresh token');
            }

            const refreshToken = this.tokenService.generateRefreshToken({
                ...payload,
                id: String(newRefreshToken.id),
            });

            res.cookie('accessToken', accessToken, {
                domain: 'localhost',
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60, // 1hr
                httpOnly: true,
            });

            res.cookie('refreshToken', refreshToken, {
                domain: 'localhost',
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60 * 24 * 365, // 1y
                httpOnly: true,
            });

            this.logger.info('Token has been refreshed', { id: user.id });

            return res.status(200).json({ id: user.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async logout(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            await this.tokenService.deleteRefreshToken(Number(req.auth.id));
            this.logger.info('Refresh Token has been deleted', {
                id: req.auth.id,
            });
            this.logger.info('User has been logged out', { id: req.auth.sub });

            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');

            res.json({});
        } catch (err) {
            next(err);
            return;
        }
    }
}
