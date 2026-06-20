import { eq, ilike } from 'drizzle-orm';
import { tenants as tenantTable } from '../db/schema.js';
import type { ITenant } from '../types/index.js';
import type { DB } from '../db/types.js';

export class TenantService {
    constructor(private readonly db: DB) {}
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

    async findById(id: number) {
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
        const [deletedTenant] = await this.db
            .delete(tenantTable)
            .where(eq(tenantTable.id, id))
            .returning();

        return deletedTenant || null;
    }

    async search(search: string) {
        const result = await this.db
            .select({ id: tenantTable.id, name: tenantTable.name })
            .from(tenantTable)
            .where(ilike(tenantTable.name, `%${search}%`))
            .limit(20);

        return result;
    }
}
