import { Transform, Type } from 'class-transformer';
import {
  Equals, IsBoolean, IsEnum, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';
import { ApplicationStatus, EquipmentCategory } from '@prisma/client';
import { KENYAN_PHONE_REGEX, normalizeKenyanPhone } from '../../common/phone';
import { PaginationDto } from '../../common/dto/pagination.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class GuarantorInputDto {
  @IsString() @MinLength(3) @MaxLength(100) @Transform(trim)
  fullName: string;

  @Transform(({ value }) => normalizeKenyanPhone(value))
  @Matches(KENYAN_PHONE_REGEX, { message: 'Enter a valid Kenyan phone number for the guarantor.' })
  phoneNumber: string;

  @IsString() @MinLength(2) @MaxLength(60) @Transform(trim)
  relationship: string;

  @IsBoolean()
  @Equals(true, { message: 'The guarantor must consent to sharing their details.' })
  consentGiven: boolean;
}

export class CreateApplicationDto {
  @IsEnum(EquipmentCategory)
  equipmentCategory: EquipmentCategory;

  @IsString() @MinLength(3) @MaxLength(120) @Transform(trim)
  equipmentName: string;

  @IsOptional() @IsString() @MaxLength(1000) @Transform(trim)
  equipmentDescription?: string;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(1000) @Max(5_000_000)
  requestedAmountKes: number;

  @IsString() @MinLength(10) @MaxLength(1500) @Transform(trim)
  purpose: string;

  @IsString() @IsNotEmpty()
  bmuId: string;

  @ValidateNested() @Type(() => GuarantorInputDto)
  guarantor: GuarantorInputDto;
}

export class ListApplicationsDto extends PaginationDto {
  @IsOptional() @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;
}

export class DecisionDto {
  @IsIn(['APPROVED', 'REJECTED'])
  decision: 'APPROVED' | 'REJECTED';

  @IsOptional() @IsString() @MaxLength(1000) @Transform(trim)
  remarks?: string;
}

export class StartReviewDto {
  @IsOptional() @IsString() @MaxLength(1000) @Transform(trim)
  remarks?: string;
}
