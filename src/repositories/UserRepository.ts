import type { DB } from '../db/types.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import type { UserData } from '../types/index.js';
import { Roles } from '../constants/index.js';

export class UserRepository {
    constructor(private db: DB) {}

    async create(data: UserData) {
        const result = await this.db
            .insert(users)
            .values({
                ...data,
                role: Roles.CUSTOMER,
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
}
