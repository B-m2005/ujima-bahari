import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class PaginationDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit: number = 20;

  @IsOptional() @IsString() @MaxLength(100)
  search?: string;
}

export function paginated<T>(items: T[], total: number, page: number, limit: number) {
  return { items, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}
