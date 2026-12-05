import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { AdminService } from './admin.service';
import { ApplicationsService } from '../applications/applications.service';
import { BmusService } from '../bmus/bmus.service';
import { CreateBmuDto, UpdateBmuDto } from '../bmus/dto/bmu.dto';
import { DecisionDto, ListApplicationsDto, StartReviewDto } from '../applications/dto/application.dto';
import { ListUsersDto, SetUserStatusDto, VerifyGuarantorDto } from './dto/admin.dto';

@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly applications: ApplicationsService,
    private readonly bmus: BmusService,
  ) {}

  @Get('dashboard')
  dashboard() {
    return this.admin.dashboard();
  }

  @Get('applications')
  list(@Query() query: ListApplicationsDto) {
    return this.admin.listApplications(query);
  }

  @Get('applications/:id')
  one(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.applications.findOne(user, id);
  }

  @Patch('applications/:id/review')
  review(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: StartReviewDto) {
    return this.applications.startReview(user.id, id, dto);
  }

  @Patch('applications/:id/decision')
  decide(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: DecisionDto) {
    return this.applications.decide(user.id, id, dto);
  }

  @Patch('guarantors/:id/verify')
  verify(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: VerifyGuarantorDto) {
    return this.admin.verifyGuarantor(user.id, id, dto);
  }

  @Get('users')
  users(@Query() query: ListUsersDto) {
    return this.admin.listUsers(query);
  }

  @Patch('users/:id/status')
  setStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: SetUserStatusDto) {
    return this.admin.setUserStatus(user.id, id, dto);
  }

  @Post('bmus')
  createBmu(@Body() dto: CreateBmuDto) {
    return this.bmus.create(dto);
  }

  @Patch('bmus/:id')
  updateBmu(@Param('id') id: string, @Body() dto: UpdateBmuDto) {
    return this.bmus.update(id, dto);
  }
}
