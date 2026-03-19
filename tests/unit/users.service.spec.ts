import { Role } from '@prisma/client';
import { UsersService } from '../../src/users/service/users.service';
import type { IUsersRepository } from '../../src/users/repository/users.repository.interface';
import {
  EmailAlreadyExistsException,
  ForbiddenUpdateException,
  UserNotFoundException,
} from '../../src/users/exceptions/user.exceptions';
import type { JwtPayload } from '../../src/auth/dto/jwt-payload.interface';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

import * as bcrypt from 'bcrypt';

// ── helpers ───────────────────────────────────────────────────────────────────

function buildFullUser(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    name: 'Alice',
    email: 'alice@example.com',
    password: '$2b$12$hashed',
    role: Role.USER,
    isActive: true,
    createdAt: new Date(),
    updatedAt: null,
    deletedAt: null,
    ...overrides,
  };
}

function buildPublicUser(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    name: 'Alice',
    email: 'alice@example.com',
    role: Role.USER,
    ...overrides,
  };
}

function makeUserPayload(overrides: Partial<JwtPayload> = {}): JwtPayload {
  return { sub: 1, email: 'alice@example.com', role: Role.USER, ...overrides };
}

// ── factory ───────────────────────────────────────────────────────────────────

function buildSut() {
  const repoMock = {
    create: jest.fn(),
    findById: jest.fn(),
    findPublicById: jest.fn(),
    findByEmail: jest.fn(),
    findManyPaginated: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  } as jest.Mocked<IUsersRepository>;

  const service = new UsersService(repoMock);
  return { service, repoMock };
}

// ── tests ─────────────────────────────────────────────────────────────────────

describe('UsersService', () => {
  afterEach(() => jest.clearAllMocks());

  // ── create ──────────────────────────────────────────────────────────────────

  describe('create', () => {
    it('deve lançar EmailAlreadyExistsException quando o email já está cadastrado', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findByEmail.mockResolvedValue(buildFullUser());

      await expect(
        service.create({
          name: 'Bob',
          email: 'alice@example.com',
          password: 'Abc@1234',
          role: Role.USER,
        }),
      ).rejects.toThrow(EmailAlreadyExistsException);

      expect(repoMock.create).not.toHaveBeenCalled();
    });

    it('deve criar usuário com senha hasheada e retornar dados públicos', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findByEmail.mockResolvedValue(null);
      repoMock.create.mockResolvedValue(buildFullUser({ name: 'Bob', email: 'bob@example.com' }));

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_pwd');

      const result = await service.create({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'Abc@1234',
        role: Role.USER,
      });

      expect(bcrypt.hash).toHaveBeenCalledWith('Abc@1234', 12);
      expect(repoMock.create).toHaveBeenCalledWith(
        expect.objectContaining({ password: 'hashed_pwd' }),
      );
      expect(result).not.toHaveProperty('password');
      expect(result).toMatchObject({ email: 'bob@example.com' });
    });
  });

  // ── findOne ─────────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('deve lançar UserNotFoundException quando o usuário não existe', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findPublicById.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(UserNotFoundException);
    });

    it('deve retornar dados públicos do usuário quando encontrado', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findPublicById.mockResolvedValue(buildPublicUser());

      const result = await service.findOne(1);

      expect(result).toMatchObject({ id: 1, email: 'alice@example.com' });
    });
  });

  // ── update ──────────────────────────────────────────────────────────────────

  describe('update', () => {
    it('deve lançar ForbiddenUpdateException quando nem admin nem dono da sessão', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findById.mockResolvedValue(buildFullUser({ id: 1 }));

      const outsider = makeUserPayload({ sub: 99, role: Role.USER });

      await expect(service.update(1, { name: 'Hacker' }, outsider)).rejects.toThrow(
        ForbiddenUpdateException,
      );
    });

    it('deve lançar ForbiddenUpdateException quando dono tenta alterar email', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findById.mockResolvedValue(buildFullUser());

      const owner = makeUserPayload({ sub: 1, role: Role.USER });

      await expect(
        service.update(1, { email: 'novo@example.com' }, owner),
      ).rejects.toThrow(ForbiddenUpdateException);
    });

    it('deve lançar ForbiddenUpdateException quando dono tenta alterar role', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findById.mockResolvedValue(buildFullUser());

      const owner = makeUserPayload({ sub: 1, role: Role.USER });

      await expect(
        service.update(1, { role: Role.ADMIN }, owner),
      ).rejects.toThrow(ForbiddenUpdateException);
    });

    it('deve permitir admin atualizar name, email e role', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findById.mockResolvedValue(buildFullUser());
      repoMock.findByEmail.mockResolvedValue(null);
      repoMock.update.mockResolvedValue(
        buildFullUser({ name: 'Updated', email: 'updated@example.com', role: Role.ADMIN }),
      );

      const admin = makeUserPayload({ sub: 99, role: Role.ADMIN });

      const result = await service.update(
        1,
        { name: 'Updated', email: 'updated@example.com', role: Role.ADMIN },
        admin,
      );

      expect(repoMock.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ name: 'Updated', email: 'updated@example.com', role: Role.ADMIN }),
      );
      expect(result).toMatchObject({ name: 'Updated' });
    });

    it('deve permitir dono atualizar nome e senha', async () => {
      const { service, repoMock } = buildSut();
      repoMock.findById.mockResolvedValue(buildFullUser());
      repoMock.update.mockResolvedValue(buildFullUser({ name: 'NovoNome' }));
      (bcrypt.hash as jest.Mock).mockResolvedValue('new_hashed');

      const owner = makeUserPayload({ sub: 1, role: Role.USER });

      await service.update(1, { name: 'NovoNome', password: 'NewPass@1' }, owner);

      expect(repoMock.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ name: 'NovoNome', password: 'new_hashed' }),
      );
    });
  });
});
