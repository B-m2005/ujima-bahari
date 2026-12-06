import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { PrismaService } from '../src/prisma/prisma.service';

/**
 * Needs a reachable test database: set DATABASE_URL and JWT_SECRET, run
 * `npx prisma migrate deploy` and `npm run prisma:seed`, then `npm run test:e2e`.
 */
describe('Ujima Bahari API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const stamp = Date.now();
  const fisher = { fullName: 'Test Fisher', email: `fisher${stamp}@test.ke`, phoneNumber: `0712${String(stamp).slice(-6)}`, password: 'Samaki2026' };
  const other = { fullName: 'Other Fisher', email: `other${stamp}@test.ke`, phoneNumber: `0733${String(stamp).slice(-6)}`, password: 'Samaki2026' };
  let bmuId: string;
  let fisherToken: string;
  let otherToken: string;
  let adminToken: string;
  let applicationId: string;

  const login = async (email: string, password: string) =>
    (await request(app.getHttpServer()).post('/api/v1/auth/login').send({ email, password }).expect(200)).body.accessToken as string;

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
    bmuId = (await prisma.bmu.findFirstOrThrow()).id;
  });

  afterAll(async () => {
    // Remove everything this suite created so test data never reaches the demo database.
    const emails = [fisher.email, other.email];
    await prisma.financingApplication.deleteMany({ where: { applicant: { email: { in: emails } } } }).catch(() => undefined);
    await prisma.user.deleteMany({ where: { email: { in: emails } } }).catch(() => undefined);
    await app.close();
  });

  it('registers and logs in a fisher', async () => {
    await request(app.getHttpServer()).post('/api/v1/auth/register').send({ ...fisher, bmuId }).expect(201);
    await request(app.getHttpServer()).post('/api/v1/auth/register').send({ ...other, bmuId }).expect(201);
    fisherToken = await login(fisher.email, fisher.password);
    otherToken = await login(other.email, other.password);
  });

  it('never returns the password hash', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/auth/me').set('Authorization', `Bearer ${fisherToken}`).expect(200);
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('rejects unknown fields', async () => {
    await request(app.getHttpServer()).post('/api/v1/auth/register').send({ ...fisher, role: 'ADMIN' }).expect(400);
  });

  it('blocks fishers from admin routes and anonymous users from everything private', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/applications').set('Authorization', `Bearer ${fisherToken}`).expect(403);
    await request(app.getHttpServer()).get('/api/v1/applications/my').expect(401);
  });

  it('lets a fisher submit an application', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/applications').set('Authorization', `Bearer ${fisherToken}`)
      .send({
        equipmentCategory: 'LEGAL_NETS', equipmentName: 'Gill nets 4 inch mesh', requestedAmountKes: 45000,
        purpose: 'Replace worn nets with legal mesh size before the next season.', bmuId,
        guarantor: { fullName: 'Amina Otieno', phoneNumber: '0722111222', relationship: 'BMU treasurer', consentGiven: true },
      }).expect(201);
    expect(res.body.status).toBe('SUBMITTED');
    applicationId = res.body.id;
  });

  it('hides another fisher’s application behind a 404', async () => {
    await request(app.getHttpServer()).get(`/api/v1/applications/${applicationId}`).set('Authorization', `Bearer ${otherToken}`).expect(404);
  });

  it('requires a verified guarantor before approval, then approves once', async () => {
    adminToken = await login(process.env.SEED_ADMIN_EMAIL ?? 'admin@ujimabahari.co.ke', process.env.SEED_ADMIN_PASSWORD!);
    const auth = { Authorization: `Bearer ${adminToken}` };
    await request(app.getHttpServer()).patch(`/api/v1/admin/applications/${applicationId}/decision`).set(auth)
      .send({ decision: 'APPROVED' }).expect(422);
    const detail = await request(app.getHttpServer()).get(`/api/v1/admin/applications/${applicationId}`).set(auth).expect(200);
    await request(app.getHttpServer()).patch(`/api/v1/admin/guarantors/${detail.body.guarantor.id}/verify`).set(auth)
      .send({ status: 'VERIFIED' }).expect(200);
    await request(app.getHttpServer()).patch(`/api/v1/admin/applications/${applicationId}/decision`).set(auth)
      .send({ decision: 'APPROVED', remarks: 'Approved.' }).expect(200);
    await request(app.getHttpServer()).patch(`/api/v1/admin/applications/${applicationId}/decision`).set(auth)
      .send({ decision: 'REJECTED', remarks: 'Too late.' }).expect(409);
  });

  it('requires a reason to reject', async () => {
    const auth = { Authorization: `Bearer ${adminToken}` };
    const res = await request(app.getHttpServer())
      .post('/api/v1/applications').set('Authorization', `Bearer ${fisherToken}`)
      .send({
        equipmentCategory: 'SAFETY_GEAR', equipmentName: 'Life jackets x6', requestedAmountKes: 18000,
        purpose: 'Safety equipment for the whole crew on the lake.', bmuId,
        guarantor: { fullName: 'Peter Odhiambo', phoneNumber: '0711222333', relationship: 'Chairman', consentGiven: true },
      }).expect(201);
    await request(app.getHttpServer()).patch(`/api/v1/admin/applications/${res.body.id}/decision`).set(auth)
      .send({ decision: 'REJECTED' }).expect(400);
  });
});
