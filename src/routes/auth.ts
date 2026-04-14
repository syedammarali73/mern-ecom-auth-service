import express from 'express';
import { UserService } from '../services/UserService.js';
import { AuthController } from '../controllers/AuthController.js';

const router = express.Router();
const userService = new UserService();
const authController = new AuthController(userService);

router.post('/register', (req, res) => authController.register(req, res));

export default router;
