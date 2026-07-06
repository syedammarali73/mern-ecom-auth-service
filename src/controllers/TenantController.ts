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
            return next(createHttpError(400, result.array()));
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
            this.logger.debug('Request for fetching tenants', validatedQuery);

            const tenants = await this.tenantService.list(
                validatedQuery as QueryParams,
            );

            this.logger.info('All tenants have been fetched.');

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
            this.logger.debug('Request for fetching a tenant', {
                id: req.params.id,
            });

            const tenant = await this.tenantService.findById(
                Number(req.params.id),
            );

            if (!tenant) {
                throw createHttpError(404, 'Tenant not found');
            }

            this.logger.info('Tenant has been fetched', { id: tenant.id });

            return res.status(200).json({ id: tenant?.id });
        } catch (err) {
            next(err);
            return;
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            this.logger.debug('Request for updating a tenant', {
                id: req.params.id,
                body: req.body,
            });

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

            this.logger.info('Tenant has been updated', {
                id: updatedTenant.id,
            });

            res.json(updatedTenant);
        } catch (err) {
            next(err);
            return;
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            this.logger.debug('Request for deleting a tenant', {
                id: req.params.id,
            });

            const deletedTenant = await this.tenantService.delete(
                Number(req.params.id),
            );

            if (!deletedTenant) {
                throw createHttpError(404, 'Tenant not found');
            }

            this.logger.info('Tenant has been deleted', {
                id: deletedTenant.id,
            });

            return res.status(204).json({});
        } catch (err) {
            next(err);
            return;
        }
    }
}
