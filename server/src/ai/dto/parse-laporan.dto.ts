import { IsString, MaxLength, MinLength } from 'class-validator';

export class ParseLaporanDto {
  @IsString({ message: 'Deskripsi harus berupa teks.' })
  @MinLength(3, { message: 'Deskripsi minimal 3 karakter.' })
  @MaxLength(500, { message: 'Deskripsi maksimal 500 karakter.' })
  deskripsi: string;
}
