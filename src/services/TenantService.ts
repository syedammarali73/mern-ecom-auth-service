import { tenants as tenantTable } from '../db/schema.js';
import type { ITenant } from '../types/index.js';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

export class TenantService {
    constructor(private db: NodePgDatabase) {}
    async create(tenantData: ITenant) {
        const [tenant] = await this.db
            .insert(tenantTable)
            .values(tenantData)
            .returning();

        return tenant;
    }

    async list() {
        return await this.db.select().from(tenantTable);
    }
}
