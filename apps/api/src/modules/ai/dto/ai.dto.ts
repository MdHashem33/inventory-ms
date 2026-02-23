import { IsOptional, IsString } from 'class-validator';

export class AiInsightDto {
  @IsString() @IsOptional() context?: string;
}
