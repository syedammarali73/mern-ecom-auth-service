import { eq } from 'drizzle-orm';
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

    async get(id: number) {
        const [result] = await this.db
            .select()
            .from(tenantTable)
            .where(eq(tenantTable.id, id));
        return result;
    }

    async update(
        id: number,
        tenantData: Partial<typeof tenantTable.$inferInsert>,
    ) {
        const [updatedTenant] = await this.db
            .update(tenantTable)
            .set({
                ...tenantData,
                updatedAt: new Date(),
            })
            .where(eq(tenantTable.id, id))
            .returning();
        return updatedTenant;
    }

    async delete(id: number) {
        const deletedTenant = await this.db
            .delete(tenantTable)
            .where(eq(tenantTable.id, id))
            .returning();

        return deletedTenant[0] || null;
    }
}
