import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  /**
   * Mínimo 8 caracteres, ao menos:
   * 1 letra minúscula, 1 maiúscula, 1 número, 1 símbolo
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(/(?=.*[a-z])/, { message: 'password deve conter ao menos 1 letra minúscula' })
  @Matches(/(?=.*[A-Z])/, { message: 'password deve conter ao menos 1 letra maiúscula' })
  @Matches(/(?=.*\d)/, { message: 'password deve conter ao menos 1 número' })
  @Matches(/(?=.*[\W_])/, { message: 'password deve conter ao menos 1 símbolo' })
  password!: string;

  @IsEnum(Role)
  @IsNotEmpty()
  role!: Role;
}
