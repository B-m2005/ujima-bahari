import { Body, Controller, Get, HttpCode, Param, Post, Query, Patch } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto, ListApplicationsDto } from './dto/application.dto';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Roles('FISHER')
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateApplicationDto) {
    return this.applications.create(user, dto);
  }

  @Roles('FISHER')
  @Get('my')
  mine(@CurrentUser() user: AuthUser, @Query() query: ListApplicationsDto) {
    return this.applications.listMine(user, query);
  }

  @Roles('FISHER')
  @Get('my/summary')
  summary(@CurrentUser() user: AuthUser) {
    return this.applications.summaryMine(user);
  }

  @Get('notifications/mine')
  notifications(@CurrentUser() user: AuthUser) {
    return this.applications.notificationsMine(user.id);
  }

  @HttpCode(200)
  @Patch('notifications/read')
  readAll(@CurrentUser() user: AuthUser) {
    return this.applications.markNotificationsRead(user.id);
  }

  @Get(':id')
  one(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.applications.findOne(user, id);
  }

  @Roles('FISHER')
  @HttpCode(200)
  @Post(':id/withdraw')
  withdraw(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.applications.withdraw(user, id);
  }
}
