import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class UpdateCompanyProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  address: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phone: string;

  @IsOptional()
  @IsEmail({}, { message: "Format email tidak valid" })
  @MaxLength(100)
  email?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  bankName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  bankAccount: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  bankHolder: string;
}
