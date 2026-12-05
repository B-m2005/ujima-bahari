import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { KENYAN_PHONE_REGEX, normalizeKenyanPhone } from '../../common/phone';

export class RegisterDto {
  @IsString() @MinLength(3) @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName: string;

  @IsEmail() @MaxLength(254)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  @Transform(({ value }) => normalizeKenyanPhone(value))
  @Matches(KENYAN_PHONE_REGEX, { message: 'Enter a valid Kenyan phone number, e.g. 0712 345 678.' })
  phoneNumber: string;

  @IsString() @MinLength(8) @MaxLength(72)
  @Matches(/(?=.*[A-Za-z])(?=.*\d)/, { message: 'Password must contain at least one letter and one number.' })
  password: string;

  @IsOptional() @IsString()
  bmuId?: string;
}

export class LoginDto {
  @IsEmail()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  @IsString() @IsNotEmpty() @MaxLength(72)
  password: string;
}

export class RefreshDto {
  @IsString() @IsNotEmpty()
  refreshToken: string;
}
