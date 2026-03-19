import { AuthService } from '../service/auth.service';
import { LoginDto, RefreshTokenDto } from '../dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<import("../service/auth.service").AuthTokens>;
    refresh(dto: RefreshTokenDto): Promise<import("../service/auth.service").AuthTokens>;
}
