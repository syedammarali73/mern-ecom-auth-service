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
import { canAccess } from '../middlewares/canAccess.js';
import { Roles } from '../constants/index.js';
import createValidator from '../validators/tenants/createValidator.js';
import listTenantsValidator from '../validators/tenants/list-tenants-validator.js';

const router = express.Router();

const tenantService = new TenantService(db);
const tenantController = new TenantController(tenantService, logger);

router.post(
    '/',
    createValidator,
    authenticate,
    canAccess([Roles.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.create(req, res, next),
);

router.get(
    '/',
    authenticate,
    canAccess([Roles.ADMIN]),
    listTenantsValidator,
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.list(req, res, next),
);

router.get(
    '/search',
    authenticate,
    canAccess([Roles.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.search(req, res, next),
);

router.get(
    '/:id',
    authenticate,
    canAccess([Roles.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.getById(req, res, next),
);

router.patch(
    '/:id',
    authenticate,
    canAccess([Roles.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.update(req, res, next),
);

router.delete(
    '/:id',
    authenticate,
    canAccess([Roles.ADMIN]),
    (req: Request, res: Response, next: NextFunction) =>
        tenantController.delete(req, res, next),
);

export default router;
