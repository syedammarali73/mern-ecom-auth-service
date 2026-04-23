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
import registerValidator from '../validators/register-validator.js';
import { checkSchema } from 'express-validator';

const router = express.Router();

// DI wiring
const userRepo = new UserRepository(db);
const passwordService = new PasswordService();

const userService = new UserService(userRepo, passwordService);
const authController = new AuthController(userService, logger);

router.post(
    '/register',
    registerValidator,

    (req: Request, res: Response, next: NextFunction) =>
        authController.register(req, res, next),
);

export default router;
