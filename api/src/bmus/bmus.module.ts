import { Module } from '@nestjs/common';
import { BmusController } from './bmus.controller';
import { BmusService } from './bmus.service';

@Module({ controllers: [BmusController], providers: [BmusService], exports: [BmusService] })
export class BmusModule {}
