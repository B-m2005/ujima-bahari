import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { USER_PUBLIC_SELECT } from './user.select';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: USER_PUBLIC_SELECT });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    if (dto.phoneNumber) {
      const clash = await this.prisma.user.findFirst({ where: { phoneNumber: dto.phoneNumber, NOT: { id } } });
      if (clash) throw new ConflictException('That phone number is already in use.');
    }
    if (dto.bmuId) {
      const bmu = await this.prisma.bmu.findUnique({ where: { id: dto.bmuId } });
      if (!bmu) throw new BadRequestException('The selected BMU does not exist.');
    }
    return this.prisma.user.update({ where: { id }, data: dto, select: USER_PUBLIC_SELECT });
  }
}
