import { Controller, Get } from '@nestjs/common'
import { FasilitasService } from './fasilitas.service'

@Controller('api/fasilitas')
export class FasilitasController {
  constructor(private readonly fasilitasService: FasilitasService) {}

  @Get()
  findAll() {
    return this.fasilitasService.findAll()
  }
}
