import { UsersService } from '../service/users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { PaginationQueryDto } from '../dto/pagination-query.dto';
import type { JwtPayload } from '../../auth/dto/jwt-payload.interface';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(dto: CreateUserDto): Promise<import("../dto/user-response.dto").UserPublicDto>;
    findAll(query: PaginationQueryDto): Promise<import("../dto/user-response.dto").PaginatedUsersDto>;
    findMe(user: JwtPayload): Promise<import("../dto/user-response.dto").UserPublicDto>;
    findOne(id: number): Promise<import("../dto/user-response.dto").UserPublicDto>;
    update(id: number, dto: UpdateUserDto, user: JwtPayload): Promise<import("../dto/user-response.dto").UserPublicDto>;
    remove(id: number): Promise<void>;
}
