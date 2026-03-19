"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const users_repository_interface_1 = require("../repository/users.repository.interface");
const user_exceptions_1 = require("../exceptions/user.exceptions");
const SALT_ROUNDS = 12;
let UsersService = UsersService_1 = class UsersService {
    repo;
    logger = new common_1.Logger(UsersService_1.name);
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const existing = await this.repo.findByEmail(dto.email);
        if (existing) {
            throw new user_exceptions_1.EmailAlreadyExistsException();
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
    async findAll(query) {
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
    async findOne(id) {
        const user = await this.repo.findPublicById(id);
        if (!user) {
            throw new user_exceptions_1.UserNotFoundException(id);
        }
        return user;
    }
    async findMe(currentUser) {
        return this.findOne(currentUser.sub);
    }
    async update(id, dto, currentUser) {
        const target = await this.repo.findById(id);
        if (!target) {
            throw new user_exceptions_1.UserNotFoundException(id);
        }
        const isAdmin = currentUser.role === client_1.Role.ADMIN;
        const isOwner = currentUser.sub === id;
        if (!isAdmin && !isOwner) {
            throw new user_exceptions_1.ForbiddenUpdateException();
        }
        const updateData = {};
        if (isAdmin) {
            if (dto.name !== undefined)
                updateData.name = dto.name;
            if (dto.email !== undefined) {
                if (dto.email !== target.email) {
                    const emailTaken = await this.repo.findByEmail(dto.email);
                    if (emailTaken)
                        throw new user_exceptions_1.EmailAlreadyExistsException();
                }
                updateData.email = dto.email;
            }
            if (dto.role !== undefined)
                updateData.role = dto.role;
        }
        if (isOwner) {
            if (dto.name !== undefined)
                updateData.name = dto.name;
            if (dto.password !== undefined) {
                updateData.password = await bcrypt.hash(dto.password, SALT_ROUNDS);
            }
            if (!isAdmin && (dto.email !== undefined || dto.role !== undefined)) {
                throw new user_exceptions_1.ForbiddenUpdateException();
            }
        }
        const updated = await this.repo.update(id, updateData);
        return { id: updated.id, name: updated.name, email: updated.email, role: updated.role };
    }
    async remove(id) {
        const target = await this.repo.findById(id);
        if (!target) {
            throw new user_exceptions_1.UserNotFoundException(id);
        }
        await this.repo.softDelete(id);
        this.logger.log(`Usuário removido (soft-delete): id=${id}`);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(users_repository_interface_1.USERS_REPOSITORY)),
    __metadata("design:paramtypes", [Object])
], UsersService);
//# sourceMappingURL=users.service.js.map