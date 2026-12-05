import {
  BadRequestException, ConflictException, Injectable, NotFoundException, UnprocessableEntityException,
} from '@nestjs/common';
import { ApplicationStatus, NotificationType, Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { paginated } from '../common/dto/pagination.dto';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { CreateApplicationDto, DecisionDto, ListApplicationsDto, StartReviewDto } from './dto/application.dto';
import { OPEN_STATUSES, statusesThatCanMoveTo } from './application-status';

export const MAX_OPEN_APPLICATIONS = 2;

const LIST_INCLUDE = {
  bmu: { select: { id: true, name: true, county: true } },
  applicant: { select: { id: true, fullName: true, phoneNumber: true } },
  guarantor: { select: { id: true, verificationStatus: true } },
} satisfies Prisma.FinancingApplicationInclude;

const DETAIL_INCLUDE = {
  bmu: { select: { id: true, name: true, county: true, location: true, isVerified: true } },
  applicant: { select: { id: true, fullName: true, email: true, phoneNumber: true, createdAt: true } },
  reviewer: { select: { id: true, fullName: true } },
  guarantor: true,
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
    include: { changedBy: { select: { fullName: true, role: true } } },
  },
} satisfies Prisma.FinancingApplicationInclude;

const STATUS_NOTIFICATION: Partial<Record<ApplicationStatus, { type: NotificationType; title: string }>> = {
  UNDER_REVIEW: { type: 'APPLICATION_UNDER_REVIEW', title: 'Your application is under review' },
  APPROVED: { type: 'APPLICATION_APPROVED', title: 'Your application was approved' },
  REJECTED: { type: 'APPLICATION_REJECTED', title: 'Your application was not approved' },
};

function newReference() {
  const code = randomBytes(5).toString('hex').toUpperCase().slice(0, 6);
  return `UJB-${new Date().getFullYear()}-${code}`;
}

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthUser, dto: CreateApplicationDto) {
    const bmu = await this.prisma.bmu.findUnique({ where: { id: dto.bmuId } });
    if (!bmu) throw new BadRequestException('The selected BMU does not exist.');

    const open = await this.prisma.financingApplication.count({
      where: { applicantId: user.id, status: { in: OPEN_STATUSES } },
    });
    if (open >= MAX_OPEN_APPLICATIONS) {
      throw new UnprocessableEntityException(
        `You already have ${MAX_OPEN_APPLICATIONS} open applications. Wait for a decision or withdraw one first.`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const app = await tx.financingApplication.create({
        data: {
          referenceNumber: newReference(),
          applicantId: user.id,
          bmuId: dto.bmuId,
          equipmentCategory: dto.equipmentCategory,
          equipmentName: dto.equipmentName,
          equipmentDescription: dto.equipmentDescription,
          requestedAmountKes: dto.requestedAmountKes,
          purpose: dto.purpose,
          guarantor: {
            create: {
              fullName: dto.guarantor.fullName,
              phoneNumber: dto.guarantor.phoneNumber,
              relationship: dto.guarantor.relationship,
              consentGivenAt: new Date(),
            },
          },
          statusHistory: {
            create: { fromStatus: null, toStatus: 'SUBMITTED', changedById: user.id, remarks: 'Application submitted.' },
          },
        },
        include: DETAIL_INCLUDE,
      });
      await tx.notification.create({
        data: {
          userId: user.id,
          applicationId: app.id,
          type: 'APPLICATION_SUBMITTED',
          title: 'Application received',
          message: `Your application ${app.referenceNumber} for ${app.equipmentName} was submitted.`,
        },
      });
      await tx.auditLog.create({
        data: { actorId: user.id, action: 'APPLICATION_SUBMITTED', entityType: 'FinancingApplication', entityId: app.id },
      });
      return app;
    });
  }

  async listMine(user: AuthUser, query: ListApplicationsDto) {
    const where: Prisma.FinancingApplicationWhereInput = {
      applicantId: user.id,
      ...(query.status && { status: query.status }),
      ...(query.search && {
        OR: [
          { referenceNumber: { contains: query.search, mode: 'insensitive' } },
          { equipmentName: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.financingApplication.findMany({
        where, include: LIST_INCLUDE, orderBy: { submittedAt: 'desc' },
        skip: (query.page - 1) * query.limit, take: query.limit,
      }),
      this.prisma.financingApplication.count({ where }),
    ]);
    return paginated(items, total, query.page, query.limit);
  }

  async summaryMine(user: AuthUser) {
    const groups = await this.prisma.financingApplication.groupBy({
      by: ['status'], where: { applicantId: user.id }, _count: { _all: true },
    });
    const counts: Record<string, number> = { SUBMITTED: 0, UNDER_REVIEW: 0, APPROVED: 0, REJECTED: 0, WITHDRAWN: 0 };
    groups.forEach((g) => (counts[g.status] = g._count._all));
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const recent = await this.prisma.financingApplication.findMany({
      where: { applicantId: user.id }, include: LIST_INCLUDE, orderBy: { submittedAt: 'desc' }, take: 5,
    });
    return { total, counts, recent };
  }

  /** Fishers get a 404 for other people's applications so IDs cannot be probed. */
  async findOne(user: AuthUser, id: string) {
    const app = await this.prisma.financingApplication.findFirst({
      where: { id, ...(user.role === 'ADMIN' ? {} : { applicantId: user.id }) },
      include: DETAIL_INCLUDE,
    });
    if (!app) throw new NotFoundException('Application not found.');
    return app;
  }

  async withdraw(user: AuthUser, id: string) {
    await this.findOne(user, id);
    return this.moveStatus({
      id, to: 'WITHDRAWN', actorId: user.id, remarks: 'Withdrawn by applicant.',
      extraWhere: { applicantId: user.id }, notify: false, action: 'APPLICATION_WITHDRAWN',
    });
  }

  async startReview(adminId: string, id: string, dto: StartReviewDto) {
    return this.moveStatus({
      id, to: 'UNDER_REVIEW', actorId: adminId, remarks: dto.remarks ?? 'Review started.',
      data: { reviewedById: adminId }, notify: true, action: 'APPLICATION_REVIEW_STARTED',
    });
  }

  async decide(adminId: string, id: string, dto: DecisionDto) {
    if (dto.decision === 'REJECTED' && !dto.remarks?.trim()) {
      throw new BadRequestException('Please give a reason when rejecting an application.');
    }
    const current = await this.prisma.financingApplication.findUnique({ where: { id }, include: { guarantor: true } });
    if (!current) throw new NotFoundException('Application not found.');
    if (dto.decision === 'APPROVED' && current.guarantor?.verificationStatus !== 'VERIFIED') {
      throw new UnprocessableEntityException('Verify the guarantor before approving this application.');
    }
    return this.moveStatus({
      id, to: dto.decision, actorId: adminId, remarks: dto.remarks,
      data: { decisionRemarks: dto.remarks, reviewedById: adminId, reviewedAt: new Date() },
      notify: true, action: `APPLICATION_${dto.decision}`,
    });
  }

  /**
   * Atomic transition. The conditional updateMany means two admins deciding at the same
   * moment cannot both succeed: only one row update matches the allowed source statuses.
   */
  private async moveStatus(opts: {
    id: string; to: ApplicationStatus; actorId: string; remarks?: string;
    data?: Prisma.FinancingApplicationUncheckedUpdateManyInput;
    extraWhere?: Prisma.FinancingApplicationWhereInput;
    notify: boolean; action: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.financingApplication.findFirst({ where: { id: opts.id, ...opts.extraWhere } });
      if (!before) throw new NotFoundException('Application not found.');

      const res = await tx.financingApplication.updateMany({
        where: { id: opts.id, ...opts.extraWhere, status: { in: statusesThatCanMoveTo(opts.to) } },
        data: { ...opts.data, status: opts.to },
      });
      if (res.count === 0) {
        throw new ConflictException(`This application is ${before.status.toLowerCase().replace('_', ' ')} and cannot be changed to ${opts.to.toLowerCase().replace('_', ' ')}.`);
      }
      await tx.applicationStatusHistory.create({
        data: { applicationId: opts.id, fromStatus: before.status, toStatus: opts.to, changedById: opts.actorId, remarks: opts.remarks },
      });
      const note = STATUS_NOTIFICATION[opts.to];
      if (opts.notify && note) {
        await tx.notification.create({
          data: {
            userId: before.applicantId, applicationId: opts.id, type: note.type, title: note.title,
            message: opts.remarks ?? `Application ${before.referenceNumber} is now ${opts.to.toLowerCase().replace('_', ' ')}.`,
          },
        });
      }
      await tx.auditLog.create({
        data: { actorId: opts.actorId, action: opts.action, entityType: 'FinancingApplication', entityId: opts.id },
      });
      return tx.financingApplication.findUniqueOrThrow({ where: { id: opts.id }, include: DETAIL_INCLUDE });
    });
  }

  async notificationsMine(userId: string) {
    return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 30 });
  }

  async markNotificationsRead(userId: string) {
    await this.prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
    return { success: true };
  }
}
