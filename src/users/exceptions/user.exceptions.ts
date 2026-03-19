import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
  constructor(id: number) {
    super(`Usuário com id ${id} não encontrado`);
  }
}

export class EmailAlreadyExistsException extends ConflictException {
  constructor() {
    super('Email já cadastrado');
  }
}

export class ForbiddenUpdateException extends ForbiddenException {
  constructor() {
    super('Você não tem permissão para alterar este campo');
  }
}
