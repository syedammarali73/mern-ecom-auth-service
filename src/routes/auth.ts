import express, {
    type NextFunction,
    type Request,
    type Response,
} from 'express';
import { UserService } from '../services/UserService.js';
import { AuthController } from '../controllers/AuthController.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { db } from '../db/index.js';
import { PasswordService } from '../services/PasswordService.js';
import logger from '../config/logger.js';
import registerValidator from '../validators/users/register-validator.js';
import { TokenService } from '../services/TokenService.js';
import loginValidator from '../validators/users/login-validator.js';
import authenticate from '../middlewares/authenticate.js';
import type { AuthRequest } from '../types/index.js';
import validateRefreshToken from '../middlewares/validateRefreshToken.js';
import parseRefreshToken from '../middlewares/parseRefreshToken.js';

const router = express.Router();

// DI wiring
const userRepo = new UserRepository(db);
const passwordService = new PasswordService();
const tokenService = new TokenService(db);

const userService = new UserService(userRepo, passwordService);
const authController = new AuthController(
    userService,
    logger,
    tokenService,
    userRepo,
    passwordService,
);

router.post(
    '/register',
    registerValidator,
    (req: Request, res: Response, next: NextFunction) =>
        authController.register(req, res, next),
);

router.post(
    '/login',
    loginValidator,
    (req: Request, res: Response, next: NextFunction) =>
        authController.login(req, res, next),
);

router.get(
    '/self',
    authenticate,
    (req: Request, res: Response, next: NextFunction) =>
        authController.self(req as AuthRequest, res, next),
);

router.post(
    '/refresh',
    validateRefreshToken,
    (req: Request, res: Response, next: NextFunction) =>
        authController.refresh(req as AuthRequest, res, next),
);

router.post(
    '/logout',
    authenticate,
    parseRefreshToken,
    (req: Request, res: Response, next: NextFunction) =>
        authController.logout(req as AuthRequest, res, next),
);

export default router;
