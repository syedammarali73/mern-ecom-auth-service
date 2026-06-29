import type { UserData, UserQueryParams } from '../types/index.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import type { PasswordService } from './PasswordService.js';
import createHttpError from 'http-errors';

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

        const hashedPassword = await this.passwordService.hash(data.password);

        const user = await this.userRepo.create({
            ...data,
            password: hashedPassword,
        });

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _, ...safeUser } = user;
        return safeUser;
    }

    async list(validatedQuery: UserQueryParams) {
        const users = await this.userRepo.findAll(
            validatedQuery as UserQueryParams,
        );
        return users;
    }
}
