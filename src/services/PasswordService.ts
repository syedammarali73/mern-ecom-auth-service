import bcrypt from 'bcryptjs';

export class PasswordService {
    async hash(password: string, rounds = 10): Promise<string> {
        const salt = await bcrypt.genSalt(rounds);
        return bcrypt.hash(password, salt);
    }

    async compare(password: string, hash: string): Promise<boolean> {
        return await bcrypt.compare(password, hash);
    }
}
