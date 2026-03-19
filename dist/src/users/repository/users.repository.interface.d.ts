import { Role } from '@prisma/client';
import type { UserPublicDto } from '../dto/user-response.dto';
export declare const USERS_REPOSITORY: unique symbol;
export interface UserEntity {
    id: number;
    name: string;
    email: string;
    password: string;
    role: Role;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date | null;
    deletedAt: Date | null;
}
export interface CreateUserData {
    name: string;
    email: string;
    password: string;
    role: Role;
}
export interface UpdateUserData {
    name?: string;
    email?: string;
    role?: Role;
    password?: string;
    isActive?: boolean;
}
export interface IUsersRepository {
    create(data: CreateUserData): Promise<UserEntity>;
    findById(id: number): Promise<UserEntity | null>;
    findPublicById(id: number): Promise<UserPublicDto | null>;
    findByEmail(email: string): Promise<UserEntity | null>;
    findManyPaginated(page: number, perPage: number): Promise<{
        users: UserPublicDto[];
        total: number;
    }>;
    update(id: number, data: UpdateUserData): Promise<UserEntity>;
    softDelete(id: number): Promise<void>;
}
