import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  IUsersRepository,
  UserEntity,
  CreateUserData,
  UpdateUserData,
} from './users.repository.interface';
import type { UserPublicDto } from '../dto/user-response.dto';

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const;

@Injectable()
export class UsersRepository implements IUsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<UserEntity> {
    return this.prisma.user.create({ data });
  }

  async findById(id: number): Promise<UserEntity | null> {
    return this.prisma.user.findFirst({ where: { id } });
  }

  async findPublicById(id: number): Promise<UserPublicDto | null> {
    return this.prisma.user.findFirst({
      where: { id },
      select: USER_PUBLIC_SELECT,
    });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.prisma.user.findFirst({ where: { email } });
  }

  async findManyPaginated(
    page: number,
    perPage: number,
  ): Promise<{ users: UserPublicDto[]; total: number }> {
    const skip = (page - 1) * perPage;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: perPage,
        select: USER_PUBLIC_SELECT,
        orderBy: { id: 'asc' },
      }),
      this.prisma.user.count(),
    ]);

    return { users, total };
  }

  async update(id: number, data: UpdateUserData): Promise<UserEntity> {
    return this.prisma.user.update({
      where: { id },
      data: data as Prisma.UserUpdateInput,
    });
  }

  async softDelete(id: number): Promise<void> {
    await this.prisma.user.softDelete({ id });
  }
}
