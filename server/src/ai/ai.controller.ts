import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { ParseLaporanDto } from './dto/parse-laporan.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-laporan')
  async parseLaporan(@Body() dto: ParseLaporanDto) {
    const draft = await this.aiService.parseLaporan(dto);

    return {
      message: 'Draft laporan berhasil dibuat oleh AI.',
      data: draft,
    };
  }
}
