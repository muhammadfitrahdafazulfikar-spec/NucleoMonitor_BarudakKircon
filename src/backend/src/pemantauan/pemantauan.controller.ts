import { Controller, Get } from '@nestjs/common'
import { PemantauanService } from './pemantauan.service'

@Controller('api/pemantauan')
export class PemantauanController {
  constructor(private readonly pemantauanService: PemantauanService) {}

  @Get()
  findAll() {
    return this.pemantauanService.findAll()
  }
}
