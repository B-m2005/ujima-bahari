import { Controller, Get, Param } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { BmusService } from './bmus.service';

@Controller('bmus')
export class BmusController {
  constructor(private readonly bmus: BmusService) {}

  // Public: fishers must choose a BMU while registering.
  @Public()
  @Get()
  list() {
    return this.bmus.list();
  }

  @Public()
  @Get(':id')
  get(@Param('id') id: string) {
    return this.bmus.get(id);
  }
}
