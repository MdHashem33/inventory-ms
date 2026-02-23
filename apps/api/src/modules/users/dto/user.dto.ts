import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsString() @MinLength(2) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsEnum(Role) @IsOptional() role?: Role;
}

export class UpdateUserDto {
  @IsString() @MinLength(2) @IsOptional() name?: string;
  @IsEmail() @IsOptional() email?: string;
  @IsEnum(Role) @IsOptional() role?: Role;
}
