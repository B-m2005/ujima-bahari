import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { UserStatus } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class VerifyGuarantorDto {
  @IsIn(['VERIFIED', 'REJECTED'])
  status: 'VERIFIED' | 'REJECTED';

  @IsOptional() @IsString() @MaxLength(1000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  notes?: string;
}

export class SetUserStatusDto {
  @IsEnum(UserStatus)
  status: UserStatus;
}

export class ListUsersDto extends PaginationDto {
  @IsOptional() @IsEnum(UserStatus)
  status?: UserStatus;
}
