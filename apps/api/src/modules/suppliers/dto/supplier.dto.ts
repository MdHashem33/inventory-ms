import { IsOptional, IsString } from 'class-validator';

export class CreateSupplierDto {
  @IsString() name: string;
  @IsString() @IsOptional() email?: string;
  @IsString() @IsOptional() phone?: string;
  @IsString() @IsOptional() address?: string;
  @IsString() @IsOptional() website?: string;
  @IsString() @IsOptional() notes?: string;
}

export class UpdateSupplierDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() email?: string;
  @IsString() @IsOptional() phone?: string;
  @IsString() @IsOptional() address?: string;
  @IsString() @IsOptional() website?: string;
  @IsString() @IsOptional() notes?: string;
}
