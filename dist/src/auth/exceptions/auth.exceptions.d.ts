import { UnauthorizedException } from '@nestjs/common';
export declare class InvalidCredentialsException extends UnauthorizedException {
    constructor();
}
export declare class InvalidTokenException extends UnauthorizedException {
    constructor();
}
