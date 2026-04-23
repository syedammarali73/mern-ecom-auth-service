import express from 'express';
import { UserService } from '../services/UserService.js';
import { AuthController } from '../controllers/AuthController.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { db } from '../db/index.js';
import { PasswordService } from '../services/PasswordService.js';
import logger from '../config/logger.js';

const router = express.Router();

// DI wiring
const userRepo = new UserRepository(db);
const passwordService = new PasswordService();

const userService = new UserService(userRepo, passwordService);
const authController = new AuthController(userService, logger);

router.post('/register', (req, res, next) =>
    authController.register(req, res, next),
);

export default router;
