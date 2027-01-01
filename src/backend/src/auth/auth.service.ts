import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { Prisma } from '@prisma/client'
import { PrismaService } from '../database/prisma.service'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase()
    const passwordHash = await bcrypt.hash(dto.password, 12)
    try {
      const user = await this.prisma.user.create({
        data: { name: dto.name?.trim() || null, email, passwordHash },
        select: { id: true, name: true, email: true },
      })
      return this.issueToken(user)
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email sudah terdaftar.')
      }
      throw error
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } })
    const cocok = user ? await bcrypt.compare(dto.password, user.passwordHash) : false
    if (!user || !cocok) throw new UnauthorizedException('Email atau password salah.')
    return this.issueToken({ id: user.id, email: user.email, name: user.name })
  }

  private async issueToken(user: { id: string; email: string; name: string | null }) {
    const accessToken = await this.jwtService.signAsync({ sub: user.id, email: user.email })
    return { accessToken, tokenType: 'Bearer', user }
  }
}
