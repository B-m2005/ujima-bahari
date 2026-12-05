import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { KENYAN_PHONE_REGEX, normalizeKenyanPhone } from '../../common/phone';

export class UpdateProfileDto {
  @IsOptional() @IsString() @MinLength(3) @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeKenyanPhone(value))
  @Matches(KENYAN_PHONE_REGEX, { message: 'Enter a valid Kenyan phone number, e.g. 0712 345 678.' })
  phoneNumber?: string;

  @IsOptional() @IsString()
  bmuId?: string;
}
