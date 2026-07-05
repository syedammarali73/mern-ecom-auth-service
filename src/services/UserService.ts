import type { UserData, QueryParams, LimitedUserData } from '../types/index.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import type { PasswordService } from './PasswordService.js';
import createHttpError from 'http-errors';
import { Roles } from '../constants/index.js';

export class UserService {
    constructor(
        private readonly userRepo: UserRepository,
        private readonly passwordService: PasswordService,
    ) {}

    async create(data: UserData) {
        const existingUser = await this.userRepo.findByEmail(data.email);

        if (existingUser) {
            const error = createHttpError(409, 'Email already exists');
            throw error;
        }

        const createData: UserData = {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            password: data.password,
            role: data.role,
        };

        if (data.role !== Roles.ADMIN && data.tenant !== undefined) {
            createData.tenant = data.tenant;
        }

        const hashedPassword = await this.passwordService.hash(data.password);

        const user = await this.userRepo.create({
            ...createData,
            password: hashedPassword,
        });

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _, ...safeUser } = user;
        return safeUser;
    }

    async update(
        userId: number,
        data: Partial<LimitedUserData> & { tenant?: number | null },
    ) {
        try {
            const updateData: {
                firstName?: string;
                lastName?: string;
                role?: string;
                email?: string;
                tenant?: number | null;
            } = {
                ...(data.firstName !== undefined && {
                    firstName: data.firstName,
                }),
                ...(data.lastName !== undefined && { lastName: data.lastName }),
                ...(data.role !== undefined && { role: data.role }),
                ...(data.email !== undefined && { email: data.email }),
            };

            if (data.role === 'admin') {
                updateData.tenant = null;
            } else if (data.tenant !== undefined) {
                updateData.tenant = data.tenant;
            }

            return await this.userRepo.update(userId, updateData);
        } catch {
            throw createHttpError(
                500,
                'Failed to update the user in the database',
            );
        }
    }

    async findById(userId: number) {
        return await this.userRepo.findById(userId);
    }

    async list(validatedQuery: QueryParams) {
        return await this.userRepo.findAll(validatedQuery);
    }
}
