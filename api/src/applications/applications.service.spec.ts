import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ApplicationsService, MAX_OPEN_APPLICATIONS } from './applications.service';

/**
 * Unit tests for the riskiest business rules, with the database mocked:
 * who may approve, when rejection is allowed, how many open applications a fisher
 * may hold, who may see or withdraw an application, and double-decision protection.
 */
function setup() {
  const tx = {
    financingApplication: {
      findFirst: jest.fn(),
      updateMany: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      create: jest.fn(),
    },
    applicationStatusHistory: { create: jest.fn() },
    notification: { create: jest.fn() },
    auditLog: { create: jest.fn() },
  };
  const prisma: any = {
    bmu: { findUnique: jest.fn() },
    financingApplication: { findUnique: jest.fn(), findFirst: jest.fn(), count: jest.fn() },
    $transaction: jest.fn((arg: any) => (typeof arg === 'function' ? arg(tx) : Promise.all(arg))),
  };
  return { service: new ApplicationsService(prisma), prisma, tx };
}

const fisher: any = { id: 'fisher-1', role: 'FISHER' };
const stored = { id: 'app-1', applicantId: 'fisher-1', referenceNumber: 'UJB-2026-ABC123', status: 'SUBMITTED' };

describe('ApplicationsService.decide', () => {
  it('refuses to reject without a written reason', async () => {
    const { service, prisma } = setup();
    await expect(service.decide('admin-1', 'app-1', { decision: 'REJECTED' } as any)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.decide('admin-1', 'app-1', { decision: 'REJECTED', remarks: '   ' } as any)).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('returns not found for an application that does not exist', async () => {
    const { service, prisma } = setup();
    prisma.financingApplication.findUnique.mockResolvedValue(null);
    await expect(service.decide('admin-1', 'nope', { decision: 'APPROVED' } as any)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('will not approve while the guarantor is unverified', async () => {
    const { service, prisma, tx } = setup();
    for (const verificationStatus of ['PENDING', 'REJECTED']) {
      prisma.financingApplication.findUnique.mockResolvedValue({ ...stored, guarantor: { verificationStatus } });
      await expect(service.decide('admin-1', 'app-1', { decision: 'APPROVED' } as any)).rejects.toBeInstanceOf(UnprocessableEntityException);
    }
    expect(tx.financingApplication.updateMany).not.toHaveBeenCalled();
  });

  it('approves with a verified guarantor and records history, notification and audit entry', async () => {
    const { service, prisma, tx } = setup();
    prisma.financingApplication.findUnique.mockResolvedValue({ ...stored, guarantor: { verificationStatus: 'VERIFIED' } });
    tx.financingApplication.findFirst.mockResolvedValue(stored);
    tx.financingApplication.updateMany.mockResolvedValue({ count: 1 });
    tx.financingApplication.findUniqueOrThrow.mockResolvedValue({ ...stored, status: 'APPROVED' });

    const result = await service.decide('admin-1', 'app-1', { decision: 'APPROVED', remarks: 'Verified by phone.' } as any);

    expect(result.status).toBe('APPROVED');
    const update = tx.financingApplication.updateMany.mock.calls[0][0];
    expect(update.where.status.in).toEqual(expect.arrayContaining(['SUBMITTED', 'UNDER_REVIEW']));
    expect(update.data).toMatchObject({ status: 'APPROVED', reviewedById: 'admin-1' });
    expect(tx.applicationStatusHistory.create).toHaveBeenCalledTimes(1);
    expect(tx.notification.create).toHaveBeenCalledTimes(1);
    expect(tx.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('refuses a second decision on an application that already has an outcome', async () => {
    const { service, prisma, tx } = setup();
    prisma.financingApplication.findUnique.mockResolvedValue({ ...stored, guarantor: { verificationStatus: 'VERIFIED' } });
    tx.financingApplication.findFirst.mockResolvedValue({ ...stored, status: 'APPROVED' });
    tx.financingApplication.updateMany.mockResolvedValue({ count: 0 }); // the conditional update matched nothing
    await expect(service.decide('admin-2', 'app-1', { decision: 'REJECTED', remarks: 'Too late.' } as any)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.applicationStatusHistory.create).not.toHaveBeenCalled();
  });
});

describe('ApplicationsService.create', () => {
  const dto: any = {
    equipmentCategory: 'LEGAL_NETS', equipmentName: 'Gill nets', requestedAmountKes: 45000,
    purpose: 'Replace worn nets with legal mesh.', bmuId: 'bmu-1',
    guarantor: { fullName: 'Amina Otieno', phoneNumber: '+254722111222', relationship: 'Treasurer', consentGiven: true },
  };

  it('rejects an unknown BMU', async () => {
    const { service, prisma } = setup();
    prisma.bmu.findUnique.mockResolvedValue(null);
    await expect(service.create(fisher, dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it(`stops a fisher holding more than ${MAX_OPEN_APPLICATIONS} open applications`, async () => {
    const { service, prisma, tx } = setup();
    prisma.bmu.findUnique.mockResolvedValue({ id: 'bmu-1' });
    prisma.financingApplication.count.mockResolvedValue(MAX_OPEN_APPLICATIONS);
    await expect(service.create(fisher, dto)).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(tx.financingApplication.create).not.toHaveBeenCalled();
  });
});

describe('ApplicationsService access rules', () => {
  it('hides another fisher\'s application behind a not-found error', async () => {
    const { service, prisma } = setup();
    prisma.financingApplication.findFirst.mockResolvedValue(null);
    await expect(service.findOne({ id: 'someone-else', role: 'FISHER' } as any, 'app-1')).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.financingApplication.findFirst.mock.calls[0][0].where).toMatchObject({ id: 'app-1', applicantId: 'someone-else' });
  });

  it('lets an administrator read any application', async () => {
    const { service, prisma } = setup();
    prisma.financingApplication.findFirst.mockResolvedValue(stored);
    await service.findOne({ id: 'admin-1', role: 'ADMIN' } as any, 'app-1');
    expect(prisma.financingApplication.findFirst.mock.calls[0][0].where).toEqual({ id: 'app-1' });
  });

  it('only lets the owner withdraw an application', async () => {
    const { service, prisma } = setup();
    prisma.financingApplication.findFirst.mockResolvedValue(null);
    await expect(service.withdraw({ id: 'someone-else', role: 'FISHER' } as any, 'app-1')).rejects.toBeInstanceOf(NotFoundException);
  });
});
