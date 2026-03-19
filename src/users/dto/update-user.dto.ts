import { IsEmail, IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

/**
 * ADMIN pode atualizar: name, email, role
 * Dono da sessão pode atualizar: name, password
 * Cada campo é opcional — a validação de permissão ocorre no service.
 */
export class UpdateUserDto {
  @IsString()
  @IsOptional()
  @MaxLength(150)
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @IsString()
  @IsOptional()
  @MinLength(8)
  @Matches(/(?=.*[a-z])/, { message: 'password deve conter ao menos 1 letra minúscula' })
  @Matches(/(?=.*[A-Z])/, { message: 'password deve conter ao menos 1 letra maiúscula' })
  @Matches(/(?=.*\d)/, { message: 'password deve conter ao menos 1 número' })
  @Matches(/(?=.*[\W_])/, { message: 'password deve conter ao menos 1 símbolo' })
  password?: string;
}
