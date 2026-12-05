import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBmuDto, UpdateBmuDto } from './dto/bmu.dto';

@Injectable()
export class BmusService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.bmu.findMany({
      orderBy: [{ county: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { members: true, applications: true } } },
    });
  }

  async get(id: string) {
    const bmu = await this.prisma.bmu.findUnique({
      where: { id },
      include: { _count: { select: { members: true, applications: true } } },
    });
    if (!bmu) throw new NotFoundException('BMU not found.');
    return bmu;
  }

  async create(dto: CreateBmuDto) {
    try {
      return await this.prisma.bmu.create({ data: dto });
    } catch (e) {
      this.rethrow(e);
    }
  }

  async update(id: string, dto: UpdateBmuDto) {
    await this.get(id);
    try {
      return await this.prisma.bmu.update({ where: { id }, data: dto });
    } catch (e) {
      this.rethrow(e);
    }
  }

  private rethrow(e: unknown): never {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new ConflictException('A BMU with this name, county or registration number already exists.');
    }
    throw e;
  }
}
