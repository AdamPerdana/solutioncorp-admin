import {
  IsInt,
  isNotEmpty,
  IsNotEmpty,
  IsOptional,
  isString,
  IsString,
  maxLength,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

export class CreateCustomerDto {
  
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phone: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  address: string;

  @IsInt()
  @IsOptional()
  @MinLength(0)
  @MaxLength(30)
  defaultTermDays? : number;
}

