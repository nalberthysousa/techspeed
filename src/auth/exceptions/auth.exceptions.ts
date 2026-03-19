import { UnauthorizedException } from '@nestjs/common';

export class InvalidCredentialsException extends UnauthorizedException {
  constructor() {
    super('Email ou senha inválidos');
  }
}

export class InvalidTokenException extends UnauthorizedException {
  constructor() {
    super('Token inválido ou expirado');
  }
}
