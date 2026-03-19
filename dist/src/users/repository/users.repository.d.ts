import { PrismaService } from '../../prisma/prisma.service';
import type { IUsersRepository, UserEntity, CreateUserData, UpdateUserData } from './users.repository.interface';
import type { UserPublicDto } from '../dto/user-response.dto';
export declare class UsersRepository implements IUsersRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
