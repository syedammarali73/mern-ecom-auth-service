import { and, count, desc, eq, ilike, or } from 'drizzle-orm';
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
        const conditions = [];

        // Search
        const search = validatedQuery.q?.trim();
        if (search) {
            const searchTerm = `%${search}%`;

            conditions.push(
                or(
                    ilike(tenantTable.name, searchTerm),
                    ilike(tenantTable.address, searchTerm),
                ),
            );
        }

        const countResult = await this.db
            .select({ total: count() })
            .from(tenantTable)
            .where(conditions.length ? and(...conditions) : undefined);

        const total = countResult[0]?.total ?? 0;

        const result = await this.db
            .select()
            .from(tenantTable)
            .where(conditions.length ? and(...conditions) : undefined)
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
            .select({
                id: tenantTable.id,
                name: tenantTable.name,
                address: tenantTable.address,
            })
            .from(tenantTable)
            .where(ilike(tenantTable.address, `%${search}%`))
            .limit(20);

        return result;
    }
}
