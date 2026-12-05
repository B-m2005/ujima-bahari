import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { ApplicationsModule } from '../applications/applications.module';
import { BmusModule } from '../bmus/bmus.module';

@Module({ imports: [ApplicationsModule, BmusModule], controllers: [AdminController], providers: [AdminService] })
export class AdminModule {}
