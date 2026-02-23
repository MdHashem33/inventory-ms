import { IsArray, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ItemStatus } from '@prisma/client';

export class CreateItemDto {
  @IsString() name: string;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() sku?: string;
  @IsNumber() @Min(0) @IsOptional() quantity?: number;
  @IsNumber() @Min(0) @IsOptional() minQuantity?: number;
  @IsNumber() @Min(0) @IsOptional() maxQuantity?: number;
  @IsString() @IsOptional() unit?: string;
  @IsNumber() @IsOptional() price?: number;
  @IsNumber() @IsOptional() cost?: number;
  @IsEnum(ItemStatus) @IsOptional() status?: ItemStatus;
  @IsString() @IsOptional() location?: string;
  @IsArray() @IsOptional() tags?: string[];
  @IsString() @IsOptional() categoryId?: string;
  @IsString() @IsOptional() supplierId?: string;
}

export class UpdateItemDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() sku?: string;
  @IsNumber() @Min(0) @IsOptional() quantity?: number;
  @IsNumber() @Min(0) @IsOptional() minQuantity?: number;
  @IsNumber() @Min(0) @IsOptional() maxQuantity?: number;
  @IsString() @IsOptional() unit?: string;
  @IsNumber() @IsOptional() price?: number;
  @IsNumber() @IsOptional() cost?: number;
  @IsEnum(ItemStatus) @IsOptional() status?: ItemStatus;
  @IsString() @IsOptional() location?: string;
  @IsArray() @IsOptional() tags?: string[];
  @IsString() @IsOptional() categoryId?: string;
  @IsString() @IsOptional() supplierId?: string;
}

export class UpdateQuantityDto {
  @IsNumber() quantity: number;
  @IsString() @IsOptional() notes?: string;
}

export class BulkStatusDto {
  @IsArray() ids: string[];
  @IsEnum(ItemStatus) status: ItemStatus;
}
