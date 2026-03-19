import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
declare function buildPrismaClient(): import("@prisma/client/runtime/client").DynamicClientExtensionThis<Prisma.TypeMap<import("@prisma/client/runtime/client").InternalArgs & {
    result: {};
    model: {
        $allModels: {
            softDelete: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: Date;
                };
            }, "update">>;
            softDeleteMany: () => <T>(this: T, where?: Prisma.Args<T, "updateMany">["where"]) => Promise<Prisma.Result<T, {
                data: {
                    deletedAt: Date;
                };
            }, "updateMany">>;
            restore: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: null;
                };
            }, "update">>;
        };
        user: {
            softDelete: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: Date;
                };
            }, "update">>;
            softDeleteMany: () => <T>(this: T, where?: Prisma.Args<T, "updateMany">["where"]) => Promise<Prisma.Result<T, {
                data: {
                    deletedAt: Date;
                };
            }, "updateMany">>;
            restore: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: null;
                };
            }, "update">>;
        };
    };
    query: {};
    client: {};
}, {}>, Prisma.TypeMapCb<{
    adapter: PrismaPg;
    log: ("info" | "query" | "warn" | "error")[];
}>, {
    result: {};
    model: {
        $allModels: {
            softDelete: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: Date;
                };
            }, "update">>;
            softDeleteMany: () => <T>(this: T, where?: Prisma.Args<T, "updateMany">["where"]) => Promise<Prisma.Result<T, {
                data: {
                    deletedAt: Date;
                };
            }, "updateMany">>;
            restore: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: null;
                };
            }, "update">>;
        };
        user: {
            softDelete: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: Date;
                };
            }, "update">>;
            softDeleteMany: () => <T>(this: T, where?: Prisma.Args<T, "updateMany">["where"]) => Promise<Prisma.Result<T, {
                data: {
                    deletedAt: Date;
                };
            }, "updateMany">>;
            restore: () => <T>(this: T, where: Prisma.Args<T, "update">["where"]) => Promise<Prisma.Result<T, {
                where: Prisma.Args<T, "update">["where"];
                data: {
                    deletedAt: null;
                };
            }, "update">>;
        };
    };
    query: {};
    client: {};
}>;
export type ExtendedPrismaClient = ReturnType<typeof buildPrismaClient>;
export declare class PrismaService implements OnModuleInit, OnModuleDestroy {
    private readonly _client;
    constructor();
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    get user(): ExtendedPrismaClient['user'];
    $transaction<T>(fn: (tx: ExtendedPrismaClient) => Promise<T>): Promise<T>;
}
export {};
