import { Inject, Injectable, Logger } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import type { IUsersRepository } from '../repository/users.repository.interface';
import { USERS_REPOSITORY } from '../repository/users.repository.interface';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { PaginationQueryDto } from '../dto/pagination-query.dto';
import { PaginatedUsersDto, UserPublicDto } from '../dto/user-response.dto';
import {
  EmailAlreadyExistsException,
  ForbiddenUpdateException,
  UserNotFoundException,
} from '../exceptions/user.exceptions';
import { JwtPayload } from '../../auth/dto/jwt-payload.interface';

const SALT_ROUNDS = 12;

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly repo: IUsersRepository,
  ) {}

  async create(dto: CreateUserDto): Promise<UserPublicDto> {
    const existing = await this.repo.findByEmail(dto.email);
    if (existing) {
      throw new EmailAlreadyExistsException();
    }

    const hashed = await bcrypt.hash(dto.password, SALT_ROUNDS);

    const user = await this.repo.create({
      name: dto.name,
      email: dto.email,
      password: hashed,
      role: dto.role,
    });

    this.logger.log(`Usuário criado: id=${user.id}`);
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async findAll(query: PaginationQueryDto): Promise<PaginatedUsersDto> {
    const page = query.page ?? 1;
    const perPage = query.per_page ?? 10;

    const { users, total } = await this.repo.findManyPaginated(page, perPage);

    return {
      data: users,
      meta: {
        total,
        page,
        per_page: perPage,
        last_page: Math.ceil(total / perPage),
      },
    };
  }

  async findOne(id: number): Promise<UserPublicDto> {
    const user = await this.repo.findPublicById(id);
    if (!user) {
      throw new UserNotFoundException(id);
    }
    return user;
  }

  async findMe(currentUser: JwtPayload): Promise<UserPublicDto> {
    return this.findOne(currentUser.sub);
  }

  async update(id: number, dto: UpdateUserDto, currentUser: JwtPayload): Promise<UserPublicDto> {
    const target = await this.repo.findById(id);
    if (!target) {
      throw new UserNotFoundException(id);
    }

    const isAdmin = currentUser.role === Role.ADMIN;
    const isOwner = currentUser.sub === id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenUpdateException();
    }

    const updateData: Partial<{ name: string; email: string; role: Role; password: string }> = {};

    // ADMIN pode alterar: name, email, role
    if (isAdmin) {
      if (dto.name !== undefined) updateData.name = dto.name;
      if (dto.email !== undefined) {
        if (dto.email !== target.email) {
          const emailTaken = await this.repo.findByEmail(dto.email);
          if (emailTaken) throw new EmailAlreadyExistsException();
        }
        updateData.email = dto.email;
      }
      if (dto.role !== undefined) updateData.role = dto.role;
    }

    // Dono da sessão pode alterar: name, password
    if (isOwner) {
      if (dto.name !== undefined) updateData.name = dto.name;
      if (dto.password !== undefined) {
        updateData.password = await bcrypt.hash(dto.password, SALT_ROUNDS);
      }
      // owner sem admin NÃO pode mudar email nem role
      if (!isAdmin && (dto.email !== undefined || dto.role !== undefined)) {
        throw new ForbiddenUpdateException();
      }
    }

    const updated = await this.repo.update(id, updateData);

    return { id: updated.id, name: updated.name, email: updated.email, role: updated.role };
  }

  async remove(id: number): Promise<void> {
    const target = await this.repo.findById(id);
    if (!target) {
      throw new UserNotFoundException(id);
    }

    await this.repo.softDelete(id);
    this.logger.log(`Usuário removido (soft-delete): id=${id}`);
  }
}
