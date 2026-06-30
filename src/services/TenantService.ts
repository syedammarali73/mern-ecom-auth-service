import { count, desc, eq, ilike } from 'drizzle-orm';
import { tenants as tenantTable } from '../db/schema.js';
import type { ITenant, QueryParams } from '../types/index.js';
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

    async list(validatedQuery: QueryParams) {
        const countResult = await this.db
            .select({ total: count() })
            .from(tenantTable);

        const total = countResult[0]?.total ?? 0;

        const result = await this.db
            .select()
            .from(tenantTable)
            .limit(validatedQuery.perPage)
            .offset((validatedQuery.currentPage - 1) * validatedQuery.perPage)
            .orderBy(desc(tenantTable.id));

        return { data: result, total };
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
