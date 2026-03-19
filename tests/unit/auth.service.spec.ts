import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Role } from '@prisma/client';
import { AuthService } from '../../src/auth/service/auth.service';
import { PrismaService } from '../../src/prisma/prisma.service';
import { InvalidCredentialsException } from '../../src/auth/exceptions/auth.exceptions';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

import * as bcrypt from 'bcrypt';

// ── helpers ──────────────────────────────────────────────────────────────────

function buildUser(overrides: Partial<ReturnType<typeof makeUser>> = {}) {
  return {
    id: 1,
    name: 'Alice',
    email: 'alice@example.com',
    password: '$2b$12$hashedpassword',
    role: Role.USER,
    isActive: true,
    createdAt: new Date(),
    updatedAt: null,
    deletedAt: null,
    ...overrides,
  };
}

function makeUser() {
  return buildUser();
}

// ── factory ───────────────────────────────────────────────────────────────────

function buildSut() {
  const prismaMock = {
    user: {
      findFirst: jest.fn(),
    },
  } as unknown as PrismaService;

  const jwtMock = {
    sign: jest.fn().mockReturnValue('token'),
    verify: jest.fn(),
  } as unknown as JwtService;

  const configMock = {
    getOrThrow: jest.fn().mockReturnValue('supersecretkey_32chars_minimum_len'),
    get: jest.fn().mockReturnValue('15m'),
  } as unknown as ConfigService;

  const service = new AuthService(prismaMock, jwtMock, configMock);

  return { service, prismaMock, jwtMock };
}

// ── tests ─────────────────────────────────────────────────────────────────────

describe('AuthService', () => {
  afterEach(() => jest.clearAllMocks());

  describe('login', () => {
    it('deve lançar InvalidCredentialsException quando o email não existe', async () => {
      const { service, prismaMock } = buildSut();
      (prismaMock.user.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        service.login({ email: 'naoexiste@example.com', password: 'Abc@1234' }),
      ).rejects.toThrow(InvalidCredentialsException);
    });

    it('deve lançar InvalidCredentialsException quando a senha está errada', async () => {
      const { service, prismaMock } = buildSut();
      (prismaMock.user.findFirst as jest.Mock).mockResolvedValue(buildUser());

      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login({ email: 'alice@example.com', password: 'SenhaErrada@1' }),
      ).rejects.toThrow(InvalidCredentialsException);
    });

    it('deve lançar InvalidCredentialsException quando a conta está inativa', async () => {
      const { service, prismaMock } = buildSut();
      (prismaMock.user.findFirst as jest.Mock).mockResolvedValue(
        buildUser({ isActive: false }),
      );

      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      await expect(
        service.login({ email: 'alice@example.com', password: 'Abc@1234' }),
      ).rejects.toThrow(InvalidCredentialsException);
    });

    it('deve retornar accessToken e refreshToken em login bem-sucedido', async () => {
      const { service, prismaMock, jwtMock } = buildSut();
      (prismaMock.user.findFirst as jest.Mock).mockResolvedValue(buildUser());
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwtMock.sign as jest.Mock)
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      const result = await service.login({ email: 'alice@example.com', password: 'Abc@1234' });

      expect(result).toEqual({ accessToken: 'access-token', refreshToken: 'refresh-token' });
      expect(jwtMock.sign).toHaveBeenCalledTimes(2);
    });
  });
});
