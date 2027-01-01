import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common'
import { LaporanService } from './laporan.service'

@Controller('api/laporan')
export class LaporanController {
  constructor(private readonly laporanService: LaporanService) {}

  @Get()
  findAll() {
    return this.laporanService.findAll()
  }

  @Put()
  replaceAll(@Body() body: unknown) {
    return this.laporanService.replaceAll(body)
  }

  @Post()
  create(@Body() body: { id: string; kategori: string; [key: string]: unknown }) {
    return this.laporanService.create(body)
  }

  @Patch(':id')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.laporanService.updateStatus(decodeURIComponent(id), body?.status)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.laporanService.remove(decodeURIComponent(id))
  }
}
