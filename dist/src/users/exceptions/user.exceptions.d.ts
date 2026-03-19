import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
export declare class UserNotFoundException extends NotFoundException {
    constructor(id: number);
}
export declare class EmailAlreadyExistsException extends ConflictException {
    constructor();
}
export declare class ForbiddenUpdateException extends ForbiddenException {
    constructor();
}
