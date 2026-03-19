"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvalidTokenException = exports.InvalidCredentialsException = void 0;
const common_1 = require("@nestjs/common");
class InvalidCredentialsException extends common_1.UnauthorizedException {
    constructor() {
        super('Email ou senha inválidos');
    }
}
exports.InvalidCredentialsException = InvalidCredentialsException;
class InvalidTokenException extends common_1.UnauthorizedException {
    constructor() {
        super('Token inválido ou expirado');
    }
}
exports.InvalidTokenException = InvalidTokenException;
//# sourceMappingURL=auth.exceptions.js.map