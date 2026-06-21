import type { DB } from '../db/types.js';
import { tenants, users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import type { UserData } from '../types/index.js';

export class UserRepository {
    constructor(private readonly db: DB) {}

    async create(data: UserData) {
        const result = await this.db
            .insert(users)
            .values({
                ...data,
                tenantId: data.tenant,
            })
            .returning();

        if (!result[0]) {
            throw new Error('Insert failed');
        }

        return result[0];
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
            .leftJoin(tenants, eq(users.tenantId, tenants.id))
            .where(eq(users.id, id));

        return result ?? null;
    }

    async findAll() {
        const result = await this.db
            .select({
                id: users.id,
                firstName: users.firstName,
                lastName: users.lastName,
                email: users.email,
                role: users.role,
                tenant: users.tenantId,
            })
            .from(users);

        return result;
    }
}
