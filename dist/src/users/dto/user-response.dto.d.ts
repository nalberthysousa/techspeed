import { Role } from '@prisma/client';
export interface UserPublicDto {
    id: number;
    name: string;
    email: string;
    role: Role;
}
export interface PaginatedUsersDto {
    data: UserPublicDto[];
    meta: {
        total: number;
        page: number;
        per_page: number;
        last_page: number;
    };
}
