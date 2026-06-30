import type { NextFunction, Request, Response } from 'express';
import type { TenantService } from '../services/TenantService.js';
import type { CreateTenantRequest, QueryParams } from '../types/index.js';
import type { Logger } from 'winston';
import { matchedData, validationResult } from 'express-validator';
import createHttpError from 'http-errors';

export class TenantController {
    constructor(
        private readonly tenantService: TenantService,
        private readonly logger: Logger,
    ) {}
    async create(req: CreateTenantRequest, res: Response, next: NextFunction) {
        const result = validationResult(req);
        if (!result.isEmpty()) {
            return res.status(400).json({ errors: result.array() });
        }
        const { name, address } = req.body;
        this.logger.debug('Request for creating a tenant', req.body);
        try {
            const tenant = await this.tenantService.create({ name, address });

            if (!tenant) {
                const error = createHttpError(400, 'Failed to create tenant');
                throw error;
            }

            this.logger.info('Tenant has been created.', { id: tenant.id });

            res.status(201).json({ id: tenant.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async list(req: Request, res: Response, next: NextFunction) {
        const validatedQuery = matchedData(req, { onlyValidData: true });
        try {
            const tenants = await this.tenantService.list(
                validatedQuery as QueryParams,
            );
            return res.json({
                currentPage: validatedQuery.currentPage as number,
                perPage: validatedQuery.perPage as number,
                total: tenants.total,
                data: tenants.data,
            });
        } catch (err) {
            next(err);
            return;
        }
    }

    async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const tenant = await this.tenantService.findById(
                Number(req.params.id),
            );

            if (!tenant) {
                const error = createHttpError(404, 'Failed to create tenant');
                throw error;
            }

            return res.status(200).json({ id: tenant?.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            if (Object.keys(req.body).length === 0) {
                throw createHttpError(
                    400,
                    'At least one field is required for update',
                );
            }
            const updatedTenant = await this.tenantService.update(
                Number(req.params.id),
                req.body,
            );

            if (!updatedTenant) {
                throw createHttpError(404, 'Tenant not found');
            }

            res.json(updatedTenant);
        } catch (err) {
            next(err);
            return;
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const deletedTenant = await this.tenantService.delete(
                Number(req.params.id),
            );

            if (!deletedTenant) {
                throw createHttpError(404, 'Tenant not found');
            }

            res.status(204).json({});
        } catch (err) {
            next(err);
            return;
        }
    }

    async search(req: Request, res: Response, next: NextFunction) {
        try {
            const search = req.query.query as string;
            const tenants = await this.tenantService.search(search);
            res.status(200).json(tenants);
        } catch (err) {
            next(err);
            return;
        }
    }
}
