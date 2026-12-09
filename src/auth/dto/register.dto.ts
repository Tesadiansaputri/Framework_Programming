import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  nama: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @Matches(/^[0-9]{10,15}$/, {
    message: 'Nomor HP harus 10-15 digit',
  })
  iphone: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  alamat: string;

  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(20)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message: 'Password harus mengandung huruf besar, kecil, dan angka',
  })
  password: string;

  @IsNotEmpty()
  confirmPassword: string;
}