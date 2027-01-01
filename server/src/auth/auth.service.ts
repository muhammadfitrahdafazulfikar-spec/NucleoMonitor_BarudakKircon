import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const username = this.configService.get<string>('AI_DEMO_USERNAME');
    const password = this.configService.get<string>('AI_DEMO_PASSWORD');

    if (!username || !password) {
      throw new InternalServerErrorException(
        'Konfigurasi akun demo belum lengkap.',
      );
    }

    if (dto.username !== username || dto.password !== password) {
      throw new UnauthorizedException('Username atau password salah.');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: username,
    });

    return {
      message: 'Login berhasil.',
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: '1h',
    };
  }
}
