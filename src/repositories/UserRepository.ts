import type { DB } from '../db/types.js';
import { tenants, users } from '../db/schema.js';
import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import type { UserData, QueryParams } from '../types/index.js';

export class UserRepository {
    constructor(private readonly db: DB) {}

    async create(data: UserData) {
        const result = await this.db
            .insert(users)
            .values({
                ...data,
            })
            .returning();

        if (!result[0]) {
            throw new Error('Insert failed');
        }

        return result[0];
    }

    async update(
        userId: number,
        data: {
            firstName?: string;
            lastName?: string;
            role?: string;
            email?: string;
            tenant?: number | null;
        },
    ) {
        const [updatedUser] = await this.db
            .update(users)
            .set({
                ...data,
            })
            .where(eq(users.id, userId))
            .returning();

        return updatedUser ?? null;
    }

    async findByEmail(email: string) {
        const result = await this.db
            .select()
            .from(users)
            .where(eq(users.email, email));

        return result[0] || null;
    }

    async findById(id: number) {
        const [user] = await this.db
            .select()
            .from(users)
            .where(eq(users.id, id));

        return user ?? null;
    }

    async findByIdWithTenant(id: number) {
        const [result] = await this.db
            .select({
                user: users,
                tenant: tenants,
            })
            .from(users)
            .leftJoin(tenants, eq(users.tenant, tenants.id))
            .where(eq(users.id, id));

        return result ?? null;
    }

    async findAll(validatedQuery: QueryParams) {
        const conditions = [];

        // Search
        if (validatedQuery.q) {
            const searchTerm = `%${validatedQuery.q}%`;

            conditions.push(
                or(
                    ilike(
                        sql`concat(${users.firstName}, ' ', ${users.lastName})`,
                        searchTerm,
                    ),
                    ilike(users.email, searchTerm),
                ),
            );
        }

        // Role filter
        if (validatedQuery.role) {
            conditions.push(eq(users.role, validatedQuery.role));
        }

        const countResult = await this.db
            .select({
                total: count(),
            })
            .from(users)
            .where(conditions.length ? and(...conditions) : undefined);

        const total = countResult[0]?.total ?? 0;

        const result = await this.db
            .select({
                id: users.id,
                firstName: users.firstName,
                lastName: users.lastName,
                email: users.email,
                role: users.role,
                tenant: tenants,
            })
            .from(users)
            .leftJoin(tenants, eq(users.tenant, tenants.id))
            .where(conditions.length ? and(...conditions) : undefined)
            .limit(validatedQuery.perPage)
            .offset((validatedQuery.currentPage - 1) * validatedQuery.perPage)
            .orderBy(desc(users.id));

        return {
            data: result,
            total,
        };
    }
}
