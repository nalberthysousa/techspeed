import type { IUsersRepository } from '../repository/users.repository.interface';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { PaginationQueryDto } from '../dto/pagination-query.dto';
import { PaginatedUsersDto, UserPublicDto } from '../dto/user-response.dto';
import { JwtPayload } from '../../auth/dto/jwt-payload.interface';
export declare class UsersService {
    private readonly repo;
    private readonly logger;
    constructor(repo: IUsersRepository);
    create(dto: CreateUserDto): Promise<UserPublicDto>;
    findAll(query: PaginationQueryDto): Promise<PaginatedUsersDto>;
    findOne(id: number): Promise<UserPublicDto>;
    findMe(currentUser: JwtPayload): Promise<UserPublicDto>;
    update(id: number, dto: UpdateUserDto, currentUser: JwtPayload): Promise<UserPublicDto>;
    remove(id: number): Promise<void>;
}
