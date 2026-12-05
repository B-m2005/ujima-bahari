import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateBmuDto {
  @IsString() @MinLength(3) @MaxLength(120) @Transform(trim) name: string;
  @IsString() @MinLength(2) @MaxLength(60) @Transform(trim) county: string;
  @IsString() @MinLength(2) @MaxLength(160) @Transform(trim) location: string;
  @IsOptional() @IsString() @MaxLength(60) @Transform(trim) registrationNumber?: string;
  @IsOptional() @IsBoolean() isVerified?: boolean;
}

export class UpdateBmuDto {
  @IsOptional() @IsString() @MinLength(3) @MaxLength(120) @Transform(trim) name?: string;
  @IsOptional() @IsString() @MinLength(2) @MaxLength(60) @Transform(trim) county?: string;
  @IsOptional() @IsString() @MinLength(2) @MaxLength(160) @Transform(trim) location?: string;
  @IsOptional() @IsString() @MaxLength(60) @Transform(trim) registrationNumber?: string;
  @IsOptional() @IsBoolean() isVerified?: boolean;
}
