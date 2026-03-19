import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

/**
 * Models that carry a `deletedAt` field and participate in soft delete.
 * Extend this list as the schema grows.
 */
const SOFT_DELETE_MODELS = ['User'] as const;

function buildPrismaClient() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  // Cast to `any` to bridge the minor type mismatch between the standalone
  // `pg` types and the copy bundled inside `@prisma/adapter-pg`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const adapter = new PrismaPg(pool as any);

  const base = new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
  });

  return base.$extends({
    // ── Auto-filter soft-deleted records on read operations ──────────────
    query: {
      $allModels: {
        async findMany({ args, query, model }) {
          if ((SOFT_DELETE_MODELS as readonly string[]).includes(model)) {
            const where = (args as Record<string, unknown>).where as
              | Record<string, unknown>
              | undefined;
            if (where?.deletedAt === undefined) {
              (args as Record<string, unknown>).where = {
                ...(where ?? {}),
                deletedAt: null,
              };
            }
          }
          return query(args);
        },

        async findFirst({ args, query, model }) {
          if ((SOFT_DELETE_MODELS as readonly string[]).includes(model)) {
            const where = (args as Record<string, unknown>).where as
              | Record<string, unknown>
              | undefined;
            if (where?.deletedAt === undefined) {
              (args as Record<string, unknown>).where = {
                ...(where ?? {}),
                deletedAt: null,
              };
            }
          }
          return query(args);
        },

        async findUnique({ args, query, model }) {
          if ((SOFT_DELETE_MODELS as readonly string[]).includes(model)) {
            const where = (args as Record<string, unknown>).where as
              | Record<string, unknown>
              | undefined;
            if (where?.deletedAt === undefined) {
              (args as Record<string, unknown>).where = {
                ...(where ?? {}),
                deletedAt: null,
              };
            }
          }
          return query(args);
        },
      },
    },

    // ── Soft-delete helpers on every model ───────────────────────────────
    model: {
      $allModels: {
        /** Sets `deletedAt = now()` instead of physically deleting the record. */
        async softDelete<T>(
          this: T,
          where: Prisma.Args<T, 'update'>['where'],
        ): Promise<Prisma.Result<T, { where: typeof where; data: { deletedAt: Date } }, 'update'>> {
          const ctx = Prisma.getExtensionContext(this);
          return (ctx as unknown as Record<string, (...args: unknown[]) => unknown>).update({
            where,
            data: { deletedAt: new Date() },
          }) as Promise<Prisma.Result<T, { where: typeof where; data: { deletedAt: Date } }, 'update'>>;
        },

        /** Soft-deletes multiple records matching `where`. */
        async softDeleteMany<T>(
          this: T,
          where?: Prisma.Args<T, 'updateMany'>['where'],
        ): Promise<Prisma.Result<T, { data: { deletedAt: Date } }, 'updateMany'>> {
          const ctx = Prisma.getExtensionContext(this);
          return (ctx as unknown as Record<string, (...args: unknown[]) => unknown>).updateMany({
            where,
            data: { deletedAt: new Date() },
          }) as Promise<Prisma.Result<T, { data: { deletedAt: Date } }, 'updateMany'>>;
        },

        /** Restores a soft-deleted record by clearing `deletedAt`. */
        async restore<T>(
          this: T,
          where: Prisma.Args<T, 'update'>['where'],
        ): Promise<Prisma.Result<T, { where: typeof where; data: { deletedAt: null } }, 'update'>> {
          const ctx = Prisma.getExtensionContext(this);
          return (ctx as unknown as Record<string, (...args: unknown[]) => unknown>).update({
            where,
            data: { deletedAt: null },
          }) as Promise<Prisma.Result<T, { where: typeof where; data: { deletedAt: null } }, 'update'>>;
        },
      },
    },
  });
}

export type ExtendedPrismaClient = ReturnType<typeof buildPrismaClient>;

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly _client: ExtendedPrismaClient;

  constructor() {
    this._client = buildPrismaClient();
  }

  async onModuleInit(): Promise<void> {
    await this._client.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this._client.$disconnect();
  }

  /** User model delegate — includes softDelete, softDeleteMany and restore. */
  get user(): ExtendedPrismaClient['user'] {
    return this._client.user;
  }

  /** Post model delegate — includes softDelete, softDeleteMany and restore. */
  get post(): ExtendedPrismaClient['post'] {
    return this._client.post;
  }

  /** Wraps `$transaction` with the extended client type. */
  $transaction<T>(fn: (tx: ExtendedPrismaClient) => Promise<T>): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (this._client.$transaction as unknown as (fn: (tx: ExtendedPrismaClient) => Promise<T>) => Promise<T>)(fn);
  }
}

