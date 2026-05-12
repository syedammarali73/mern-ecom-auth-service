import express, {
    type NextFunction,
    type Request,
    type Response,
} from 'express';
import { TenantController } from '../controllers/TenantController.js';
import { TenantService } from '../services/TenantService.js';
import { db } from '../db/index.js';
import logger from '../config/logger.js';
import authenticate from '../middlewares/authenticate.js';

const router = express.Router();

const tenantService = new TenantService(db);
const tenantController = new TenantController(tenantService, logger);

router.post(
    '/',
    authenticate,
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.create(req, res, next),
);

export default router;
