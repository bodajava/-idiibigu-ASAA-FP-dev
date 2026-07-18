import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma.service';
import { KpiTargetsService } from '../src/kpi-targets/kpi-targets.service';

const TS = Date.now().toString(36).replace(/[^a-z0-9]/g, 'x');

describe('KPI Targets — Pagination Fix', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let kpiService: KpiTargetsService;
  let companyId: bigint;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    kpiService = app.get(KpiTargetsService);

    const plan = await prisma.plan.create({ data: { name: `TPLAN_${TS}`, monthlyPrice: 0, yearlyPrice: 0, maxCompanies: 1, maxUsers: 1 } });
    const tenant = await prisma.tenant.create({ data: { planId: plan.id, name: `TTENANT_${TS}` } });
    const role = await prisma.role.create({ data: { tenantId: tenant.id, name: `TROLE_${TS}` } });
    const user = await prisma.user.create({
      data: { tenantId: tenant.id, roleId: role.id, name: 'TUser', email: `tkpi-${TS}@t.com`, passwordHash: 'hash' },
    });
    const company = await prisma.company.create({ data: { tenantId: tenant.id, name: `TCOMPANY_${TS}` } });
    companyId = company.id;

    // Insert 50 KPI targets
    const kpis = [];
    for (let i = 0; i < 50; i++) {
      kpis.push({
        companyId: company.id,
        kpiName: `KPI_${TS}_${i}`,
        kpiCategory: 'financial' as const,
        fiscalYear: 2026,
        targetValue: 100 + i,
        unit: 'EGP',
        createdBy: user.id,
      });
    }
    await prisma.kpiTarget.createMany({ data: kpis });
  }, 60000);

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  }, 30000);

  it('findAll returns paginated result with page=1&limit=20', async () => {
    const result = await kpiService.findAll(companyId, undefined, undefined, undefined, 1, 20);
    expect(result).toHaveProperty('data');
    expect(result).toHaveProperty('total');
    expect(result).toHaveProperty('page');
    expect(result).toHaveProperty('limit');
    expect(result).toHaveProperty('totalPages');
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.data.length).toBeLessThanOrEqual(20);
    expect(result.total).toBe(50);
    expect(result.totalPages).toBe(3);
  });

  it('findAll returns page 2 of 10 items', async () => {
    const result = await kpiService.findAll(companyId, undefined, undefined, undefined, 2, 10);
    expect(result.page).toBe(2);
    expect(result.limit).toBe(10);
    expect(result.data.length).toBe(10);
    expect(result.totalPages).toBe(5);
  });

  it('findAll with no page/limit defaults to 1/10', async () => {
    const result = await kpiService.findAll(companyId);
    expect(result.page).toBe(1);
    expect(result.data.length).toBeGreaterThanOrEqual(1);
    expect(result.total).toBe(50);
  });

  it('findAll with search filter', async () => {
    const result = await kpiService.findAll(companyId, undefined, undefined, undefined, 1, 50, `KPI_${TS}_0`);
    expect(result.data.length).toBeGreaterThanOrEqual(1);
    expect(result.data.every((k) => k.kpiName.includes(`KPI_${TS}_0`))).toBe(true);
  });
});
