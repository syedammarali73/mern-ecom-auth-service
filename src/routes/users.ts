import express, {
    type NextFunction,
    type Request,
    type Response,
} from 'express';
import authenticate from '../middlewares/authenticate.js';
import { UserController } from '../controllers/UserController.js';
import { canAccess } from '../middlewares/canAccess.js';
import { Roles } from '../constants/index.js';
import { UserService } from '../services/UserService.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { db } from '../db/index.js';
import { PasswordService } from '../services/PasswordService.js';
import listUsersValidator from '../validators/users/list-users-validator.js';
import logger from '../config/logger.js';
import updateValidator from '../validators/users/update-validator.js';
import registerValidator from '../validators/users/register-validator.js';

const router = express.Router();

const userRepo = new UserRepository(db);
const passwordService = new PasswordService();
const userService = new UserService(userRepo, passwordService);
const userController = new UserController(userService, logger);

router.post(
    '/',
    authenticate,
    canAccess([Roles.ADMIN]),
    registerValidator,
    (req: Request, res: Response, next: NextFunction) =>
        userController.create(req, res, next),
);

router.patch(
    '/:id',
    authenticate,
    canAccess([Roles.ADMIN]),
    updateValidator,
    (req: Request, res: Response, next: NextFunction) =>
        userController.update(req, res, next),
);

router.get(
    '/',
    authenticate,
    canAccess([Roles.ADMIN]),
    listUsersValidator,
    (req: Request, res: Response, next: NextFunction) =>
        userController.getAll(req, res, next),
);

export default router;
