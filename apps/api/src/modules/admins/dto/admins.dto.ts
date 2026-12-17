import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateAdminDto {
  @IsString()
  @IsNotEmpty({ message: "Nama wajib diisi" })
  @MaxLength(100)
  name: string;

  @Matches(/^[a-z0-9._]{3,50}$/, {
    message: "Username 3-50 karakter: huruf kecil, angka, titik, garis bawah",
  })
  username: string;

  @IsString()
  @MinLength(8, { message: "Password minimal 8 karakter" })
  @MaxLength(100)
  password: string;
}

export class UpdateAdminDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ResetPasswordDto {
  @IsString()
  @MinLength(8, { message: "Password minimal 8 karakter" })
  @MaxLength(100)
  password: string;
}

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @IsString()
  @MinLength(8, { message: "Password baru minimal 8 karakter" })
  @MaxLength(100)
  newPassword: string;
}

export class AdminListItemDto {
  id: number;
  name: string;
  username: string;
  isActive: boolean;
  isMaster: boolean;
}
