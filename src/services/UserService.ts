import { users } from '../db/schema.js';
import { db } from '../db/index.js';
import type { UserData } from '../types/index.js';

export class UserService {
    async create({ firstName, lastName, email, password }: UserData) {
        return await db
            .insert(users)
            .values({
                firstName,
                lastName,
                email,
                password,
                role: 'user',
            })
            .returning();
    }
}
