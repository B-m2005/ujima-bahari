import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { paginated } from '../common/dto/pagination.dto';
import { ListApplicationsDto } from '../applications/dto/application.dto';
import { ListUsersDto, SetUserStatusDto, VerifyGuarantorDto } from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard() {
    const [fishers, byStatus, totals, recent, pendingGuarantors] = await Promise.all([
      this.prisma.user.count({ where: { role: 'FISHER', deletedAt: null } }),
      this.prisma.financingApplication.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.financingApplication.groupBy({ by: ['status'], _sum: { requestedAmountKes: true } }),
      this.prisma.financingApplication.findMany({
        orderBy: { submittedAt: 'desc' }, take: 6,
        include: { applicant: { select: { fullName: true } }, bmu: { select: { name: true } } },
      }),
      this.prisma.guarantor.count({ where: { verificationStatus: 'PENDING' } }),
    ]);
    const counts: Record<string, number> = { SUBMITTED: 0, UNDER_REVIEW: 0, APPROVED: 0, REJECTED: 0, WITHDRAWN: 0 };
    byStatus.forEach((g) => (counts[g.status] = g._count._all));
    const amounts: Record<string, number> = {};
    totals.forEach((g) => (amounts[g.status] = Number(g._sum.requestedAmountKes ?? 0)));
    return {
      fishers,
      totalApplications: Object.values(counts).reduce((a, b) => a + b, 0),
      counts,
      amounts,
      pendingGuarantors,
      recent,
    };
  }

  async listApplications(query: ListApplicationsDto) {
    const where: Prisma.FinancingApplicationWhereInput = {
      ...(query.status && { status: query.status }),
      ...(query.search && {
        OR: [
          { referenceNumber: { contains: query.search, mode: 'insensitive' } },
          { equipmentName: { contains: query.search, mode: 'insensitive' } },
          { applicant: { fullName: { contains: query.search, mode: 'insensitive' } } },
        ],
      }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.financingApplication.findMany({
        where, orderBy: { submittedAt: 'desc' }, skip: (query.page - 1) * query.limit, take: query.limit,
        include: {
          bmu: { select: { id: true, name: true, county: true } },
          applicant: { select: { id: true, fullName: true, phoneNumber: true } },
          guarantor: { select: { id: true, verificationStatus: true } },
        },
      }),
      this.prisma.financingApplication.count({ where }),
    ]);
    return paginated(items, total, query.page, query.limit);
  }

  async listUsers(query: ListUsersDto) {
    const where: Prisma.UserWhereInput = {
      role: 'FISHER', deletedAt: null,
      ...(query.status && { status: query.status }),
      ...(query.search && {
        OR: [
          { fullName: { contains: query.search, mode: 'insensitive' } },
          { email: { contains: query.search, mode: 'insensitive' } },
          { phoneNumber: { contains: query.search } },
        ],
      }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where, orderBy: { createdAt: 'desc' }, skip: (query.page - 1) * query.limit, take: query.limit,
        select: {
          id: true, fullName: true, email: true, phoneNumber: true, status: true, createdAt: true, lastLoginAt: true,
          bmu: { select: { id: true, name: true, county: true } },
          _count: { select: { applications: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);
    return paginated(items, total, query.page, query.limit);
  }

  async setUserStatus(adminId: string, userId: string, dto: SetUserStatusDto) {
    if (adminId === userId) throw new BadRequestException('You cannot change your own account status.');
    const user = await this.prisma.user.findFirst({ where: { id: userId, role: 'FISHER', deletedAt: null } });
    if (!user) throw new NotFoundException('Fisher not found.');
    if (dto.status === 'SUSPENDED') {
      await this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    }
    const updated = await this.prisma.user.update({
      where: { id: userId }, data: { status: dto.status }, select: { id: true, status: true },
    });
    await this.prisma.auditLog.create({
      data: { actorId: adminId, action: `USER_${dto.status}`, entityType: 'User', entityId: userId },
    });
    return updated;
  }

  async verifyGuarantor(adminId: string, guarantorId: string, dto: VerifyGuarantorDto) {
    const g = await this.prisma.guarantor.findUnique({ where: { id: guarantorId }, include: { application: true } });
    if (!g) throw new NotFoundException('Guarantor not found.');
    if (['APPROVED', 'REJECTED', 'WITHDRAWN'].includes(g.application.status)) {
      throw new BadRequestException('This application already has a final outcome.');
    }
    if (dto.status === 'REJECTED' && !dto.notes) {
      throw new BadRequestException('Add a note explaining why the guarantor was rejected.');
    }
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.guarantor.update({
        where: { id: guarantorId },
        data: { verificationStatus: dto.status, verificationNotes: dto.notes, verifiedById: adminId, verifiedAt: new Date() },
      });
      await tx.notification.create({
        data: {
          userId: g.application.applicantId, applicationId: g.applicationId,
          type: dto.status === 'VERIFIED' ? 'GUARANTOR_VERIFIED' : 'GUARANTOR_REJECTED',
          title: dto.status === 'VERIFIED' ? 'Guarantor verified' : 'Guarantor could not be verified',
          message: dto.notes ?? `${g.fullName} was ${dto.status.toLowerCase()} as guarantor for ${g.application.referenceNumber}.`,
        },
      });
      await tx.auditLog.create({
        data: { actorId: adminId, action: `GUARANTOR_${dto.status}`, entityType: 'Guarantor', entityId: guarantorId },
      });
      return updated;
    });
  }
}
