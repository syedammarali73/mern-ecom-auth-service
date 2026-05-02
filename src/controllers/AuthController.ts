import fs from 'node:fs';
import path from 'path';
import type { NextFunction, Response } from 'express';
import type { RegisterUserRequest } from '../types/index.js';
import { UserService } from '../services/UserService.js';
import type { Logger } from 'winston';
import { validationResult } from 'express-validator';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import createHttpError from 'http-errors';
import { fileURLToPath } from 'node:url';
import { Config } from '../config/index.js';
import { db } from '../db/index.js';
import { refreshTokens } from '../db/schema.js';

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
        const result = validationResult(req);

        if (!result.isEmpty()) {
            return res.status(400).json({ errors: result.array() });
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
            });

            this.logger.info('User has been registered', { id: user.id });

            let privateKey: Buffer;
            try {
                const __filename = fileURLToPath(import.meta.url);
                const __dirname = path.dirname(__filename);
                privateKey = await fs.readFileSync(
                    path.join(__dirname, '../../certs/private.pem'),
                );
            } catch (err) {
                const error = createHttpError(
                    500,
                    'Error while reading private key',
                );
                return next(error);
            }

            const payload: JwtPayload = {
                sub: String(user.id),
                role: user.role,
            };
            const accessToken = jwt.sign(payload, privateKey, {
                algorithm: 'RS256',
                expiresIn: '1h',
                issuer: 'auth-service',
            });

            // Persist the refresh token
            const MS_IN_YEAR = 1000 * 60 * 60 * 24 * 365; // 1y
            // Todo: Leap year
            const [tokenRow] = await db
                .insert(refreshTokens)
                .values({
                    userId: user.id,
                    expiresAt: new Date(Date.now() + MS_IN_YEAR),
                })
                .returning();
            // console.log(newRefreshToken);

            if (!tokenRow) {
                throw new Error('Failed to create refresh token');
            }

            const refreshToken = jwt.sign(
                payload,
                Config.REFRESH_TOKEN_SECRET!,
                {
                    algorithm: 'HS256',
                    expiresIn: '1y',
                    issuer: 'auth-service',
                    jwtid: String(tokenRow.id),
                },
            );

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
            return res.status(201).json(user);
        } catch (err) {
            next(err);
            return;
        }
    }
}
