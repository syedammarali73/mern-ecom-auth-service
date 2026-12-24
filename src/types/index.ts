import type { Request } from 'express';

export interface UserData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: string;
    tenant?: number;
}

export interface RegisterUserRequest extends Request {
    body: UserData;
}

// created user
export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    tenant: number | null;
}

export interface AuthRequest extends Request {
    auth: {
        sub: string;
        role: string;
        id?: string;
        tenantId: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

export type AuthCookie = {
    accessToken: string;
    refreshToken: string;
};

export interface IRefreshTokenPayload {
    id: string;
    sub: string;
}

export interface ITenant {
    name: string;
    address: string;
}

export interface CreateTenantRequest extends Request {
    body: ITenant;
}

export interface CreateUserRequest extends Request {
    body: UserData;
}

export interface QueryParams {
    perPage: number;
    currentPage: number;
    q?: string;
    role?: string;
}

export interface LimitedUserData {
    firstName: string;
    lastName: string;
    role: string;
    email: string;
    tenant: number;
}

export interface UpdateUserRequest extends Request {
    body: LimitedUserData;
}
