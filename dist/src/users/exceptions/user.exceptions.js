"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ForbiddenUpdateException = exports.EmailAlreadyExistsException = exports.UserNotFoundException = void 0;
const common_1 = require("@nestjs/common");
class UserNotFoundException extends common_1.NotFoundException {
    constructor(id) {
        super(`Usuário com id ${id} não encontrado`);
    }
}
exports.UserNotFoundException = UserNotFoundException;
class EmailAlreadyExistsException extends common_1.ConflictException {
    constructor() {
        super('Email já cadastrado');
    }
}
exports.EmailAlreadyExistsException = EmailAlreadyExistsException;
class ForbiddenUpdateException extends common_1.ForbiddenException {
    constructor() {
        super('Você não tem permissão para alterar este campo');
    }
}
exports.ForbiddenUpdateException = ForbiddenUpdateException;
//# sourceMappingURL=user.exceptions.js.map