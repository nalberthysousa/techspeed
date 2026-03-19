"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const SOFT_DELETE_MODELS = ['User'];
function buildPrismaClient() {
    const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
    const adapter = new adapter_pg_1.PrismaPg(pool);
    const base = new client_1.PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'development'
            ? ['query', 'info', 'warn', 'error']
            : ['error'],
    });
    return base.$extends({
        query: {
            $allModels: {
                async findMany({ args, query, model }) {
                    if (SOFT_DELETE_MODELS.includes(model)) {
                        const where = args.where;
                        if (where?.deletedAt === undefined) {
                            args.where = {
                                ...(where ?? {}),
                                deletedAt: null,
                            };
                        }
                    }
                    return query(args);
                },
                async findFirst({ args, query, model }) {
                    if (SOFT_DELETE_MODELS.includes(model)) {
                        const where = args.where;
                        if (where?.deletedAt === undefined) {
                            args.where = {
                                ...(where ?? {}),
                                deletedAt: null,
                            };
                        }
                    }
                    return query(args);
                },
                async findUnique({ args, query, model }) {
                    if (SOFT_DELETE_MODELS.includes(model)) {
                        const where = args.where;
                        if (where?.deletedAt === undefined) {
                            args.where = {
                                ...(where ?? {}),
                                deletedAt: null,
                            };
                        }
                    }
                    return query(args);
                },
            },
        },
        model: {
            $allModels: {
                async softDelete(where) {
                    const ctx = client_1.Prisma.getExtensionContext(this);
                    return ctx.update({
                        where,
                        data: { deletedAt: new Date() },
                    });
                },
                async softDeleteMany(where) {
                    const ctx = client_1.Prisma.getExtensionContext(this);
                    return ctx.updateMany({
                        where,
                        data: { deletedAt: new Date() },
                    });
                },
                async restore(where) {
                    const ctx = client_1.Prisma.getExtensionContext(this);
                    return ctx.update({
                        where,
                        data: { deletedAt: null },
                    });
                },
            },
        },
    });
}
let PrismaService = class PrismaService {
    _client;
    constructor() {
        this._client = buildPrismaClient();
    }
    async onModuleInit() {
        await this._client.$connect();
    }
    async onModuleDestroy() {
        await this._client.$disconnect();
    }
    get user() {
        return this._client.user;
    }
    $transaction(fn) {
        return this._client.$transaction(fn);
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map