import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString({ message: 'Username harus berupa teks.' })
  @MinLength(3, { message: 'Username minimal 3 karakter.' })
  username: string;

  @IsString({ message: 'Password harus berupa teks.' })
  @MinLength(6, { message: 'Password minimal 6 karakter.' })
  password: string;
}
