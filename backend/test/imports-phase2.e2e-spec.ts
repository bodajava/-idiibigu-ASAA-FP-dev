import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { ImportsService } from '../src/imports/imports.service';
import { PrismaService } from '../src/prisma.service';

const TS = 'p2_' + Date.now().toString(36).replace(/[^a-z0-9]/g, 'x');

function csv(headers: string[], rows: string[][]): string {
  const lines = [headers.join(','), ...rows.map((r) => r.join(','))];
  return Buffer.from(lines.join('\n'), 'utf-8').toString('base64');
}

describe('Phase 2 — Additional Import Module Integration (real DB)', () => {
  let app: INestApplication;
  let importsService: ImportsService;
  let prisma: PrismaService;

  let companyId: bigint;
  let tenantId: bigint;
  let userId: bigint;
  let siteId: bigint;
  let unitId: bigint;
  let accountId: bigint;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    importsService = app.get(ImportsService);
    prisma = app.get(PrismaService);

    const plan = await prisma.plan.create({
      data: {
        name: `TEST_PLAN_${TS}`,
        monthlyPrice: 0, yearlyPrice: 0,
        maxCompanies: 1, maxUsers: 1,
      },
    });

    const tenant = await prisma.tenant.create({
      data: { planId: plan.id, name: `TEST_TENANT_${TS}` },
    });
    tenantId = tenant.id;

    const role = await prisma.role.create({
      data: { tenantId: tenant.id, name: `TEST_ROLE_${TS}` },
    });

    const user = await prisma.user.create({
      data: {
        tenantId: tenant.id, roleId: role.id,
        name: `Test User ${TS}`, email: `test-${TS}@test.com`,
        passwordHash: '$2b$10$dummyhashnotused',
      },
    });
    userId = user.id;

    const company = await prisma.company.create({
      data: { tenantId: tenant.id, name: `TEST_COMPANY_${TS}` },
    });
    companyId = company.id;

    const site = await prisma.site.create({
      data: { companyId: company.id, name: `Site_${TS}`, type: 'factory', status: 'active' },
    });
    siteId = site.id;

    const unit = await prisma.unit.create({
      data: { companyId: company.id, name: `u${TS}`, symbol: `sym${TS}` },
    });
    unitId = unit.id;

    const account = await prisma.account.create({
      data: { companyId: company.id, code: `ACC${TS}`, name: `Account ${TS}`, type: 'revenue' },
    });
    accountId = account.id;
  }, 30_000);

  afterAll(async () => {
    // Only delete records matching our TS suffix to avoid breaking other test suites
    const ts = TS;
    await prisma.budgetLine.deleteMany({ where: { budgetCycle: { name: { contains: ts } } } }).catch(() => {});
    await prisma.budgetCycle.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.forecastLine.deleteMany({ where: { forecastCycle: { name: { contains: ts } } } }).catch(() => {});
    await prisma.forecastCycle.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.bomLine.deleteMany({ where: { bomRecipe: { product: { name: { contains: ts } } } } }).catch(() => {});
    await prisma.bomRecipe.deleteMany({ where: { product: { name: { contains: ts } } } }).catch(() => {});
    await prisma.rawMaterialPrice.deleteMany({ where: { material: { name: { contains: ts } } } }).catch(() => {});
    await prisma.material.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.product.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.productCategory.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.notificationRule.deleteMany({ where: { ruleName: { contains: ts } } }).catch(() => {});
    await prisma.kpiTarget.deleteMany({ where: { kpiName: { contains: ts } } }).catch(() => {});
    await prisma.account.deleteMany({ where: { code: { contains: ts } } }).catch(() => {});
    await prisma.site.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.unit.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.user.delete({ where: { email: `test-${TS}@test.com` } }).catch(() => {});
    await prisma.role.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.company.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.tenant.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await prisma.plan.deleteMany({ where: { name: { contains: ts } } }).catch(() => {});
    await app.close();
  }, 15_000);

  it('sites: preview + commit creates site with enum type', async () => {
    const siteName = `E2E_Site_${TS}`;
    const preview = await importsService.preview(
      'sites', csv(['name', 'type', 'status'], [[siteName, 'warehouse', 'active']]),
      'sites.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'sites', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const db = await prisma.site.findFirst({ where: { companyId, name: siteName } });
    expect(db).not.toBeNull();
    expect(db!.type).toBe('warehouse');
  });

  it('accounts: preview + commit with self-referencing FK (parentCode)', async () => {
    const parentCode = `PAR_${TS}`;
    const childCode = `CHILD_${TS}`;

    await prisma.account.create({
      data: { companyId, code: parentCode, name: `Parent ${TS}`, type: 'revenue' },
    });

    const preview = await importsService.preview(
      'accounts', csv(['code', 'name', 'type', 'parentCode'],
        [[childCode, `Child ${TS}`, 'expense', parentCode]]),
      'accounts.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'accounts', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const child = await prisma.account.findFirst({ where: { companyId, code: childCode } });
    expect(child).not.toBeNull();
    expect(child!.parentId).toBe((await prisma.account.findFirst({ where: { companyId, code: parentCode } }))!.id);
  });

  it('kpi-targets: preview + commit with FK to site', async () => {
    const kpiName = `KPI_${TS}`;
    const preview = await importsService.preview(
      'kpi-targets',
      csv(['kpiName', 'fiscalYear', 'targetValue', 'unit', 'siteName', 'kpiCategory'],
        [[kpiName, '2026', '95', '%', `Site_${TS}`, 'production']]),
      'kpis.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'kpi-targets', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const db = await prisma.kpiTarget.findFirst({
      where: { companyId, kpiName },
    });
    expect(db).not.toBeNull();
    expect(Number(db!.targetValue)).toBe(95);
    expect(db!.siteId).toBe(siteId);
  });

  it('raw-material-prices: update strategy with effectiveDate', async () => {
    const mat = await prisma.material.create({
      data: { companyId, code: `RM${TS}`, name: `RM ${TS}`, unitId, isActive: true },
    });

    const initialPrice = await prisma.rawMaterialPrice.create({
      data: { companyId, materialId: mat.id, price: 10, priceDate: new Date('2026-01-15'), source: 'manual' },
    });

    const preview = await importsService.preview(
      'raw-material-prices',
      csv(['materialCode', 'price', 'effectiveDate', 'source'],
        [[`RM${TS}`, '12.5', '2026-06-01', 'import']]),
      'rmp.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'raw-material-prices', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const newRecord = await prisma.rawMaterialPrice.findFirst({
      where: { companyId, materialId: mat.id, priceDate: new Date('2026-06-01') },
    });
    expect(newRecord).not.toBeNull();
    expect(Number(newRecord!.price)).toBe(12.5);
  });

  it('notification-rules: insert with triggerType enum', async () => {
    const ruleName = `RULE_${TS}`;
    const preview = await importsService.preview(
      'notification-rules',
      csv(['ruleName', 'triggerType', 'thresholdValue', 'channel'],
        [[ruleName, 'variance_pct', '10', 'system']]),
      'rules.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'notification-rules', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const db = await prisma.notificationRule.findFirst({
      where: { companyId, ruleName },
    });
    expect(db).not.toBeNull();
    expect(db!.triggerType).toBe('variance_pct');
  });

  it('bom-recipes: insert-child creates parent + lines', async () => {
    const cat = await prisma.productCategory.create({
      data: { companyId, name: `BOM_Cat_${TS}` },
    });
    const prod = await prisma.product.create({
      data: {
        companyId, sku: `BOM_PROD_${TS}`, name: `BOM Prod ${TS}`,
        unitId, categoryId: cat.id, productType: 'finished_good', isActive: true,
      },
    });
    const mat = await prisma.material.create({
      data: { companyId, code: `BOM_MAT_${TS}`, name: `BOM Mat ${TS}`, unitId, isActive: true },
    });

    const preview = await importsService.preview(
      'bom-recipes',
      csv(['productSku', 'materialCode', 'qtyPerOutput', 'outputQty', 'laborCost', 'overheadCost', 'version'],
        [[`BOM_PROD_${TS}`, `BOM_MAT_${TS}`, '2.5', '1', '10', '5', 'v1']]),
      'bom.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'bom-recipes', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const bom = await prisma.bomRecipe.findFirst({
      where: { companyId, productId: prod.id },
    });
    expect(bom).not.toBeNull();
    expect(Number(bom!.outputQty)).toBe(1);
    const line = await prisma.bomLine.findFirst({
      where: { bomId: bom!.id },
    });
    expect(line).not.toBeNull();
    expect(Number(line!.qtyPerOutput)).toBe(2.5);
  });

  it('budget-lines: insert-child with multiple optional FKs', async () => {
    const cycleName = `BUDGET_CYCLE_${TS}`;

    const preview = await importsService.preview(
      'budget-lines',
      csv(['budgetCycleName', 'fiscalYear', 'accountCode', 'periodMonth', 'quantity', 'unitPrice', 'amount', 'siteCode'],
        [[cycleName, '2026', `ACC${TS}`, '1', '100', '50', '5000', `Site_${TS}`]]),
      'budget.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'budget-lines', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const cycle = await prisma.budgetCycle.findFirst({
      where: { companyId, name: cycleName },
    });
    expect(cycle).not.toBeNull();
    const line = await prisma.budgetLine.findFirst({
      where: { budgetCycleId: cycle!.id },
    });
    expect(line).not.toBeNull();
    expect(Number(line!.quantity)).toBe(100);
    expect(Number(line!.amount)).toBe(5000);
  });

  it('forecast-lines: insert-child with driverType', async () => {
    const cycleName = `FC_CYCLE_${TS}`;

    const preview = await importsService.preview(
      'forecast-lines',
      csv(['forecastCycleName', 'fiscalYear', 'accountCode', 'periodMonth', 'amount', 'driverType'],
        [[cycleName, '2026', `ACC${TS}`, '2', '8000', 'sales_volume']]),
      'fc.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);
    const commit = await importsService.commit(
      'forecast-lines', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);
    const cycle = await prisma.forecastCycle.findFirst({
      where: { companyId, name: cycleName },
    });
    expect(cycle).not.toBeNull();
    const line = await prisma.forecastLine.findFirst({
      where: { forecastCycleId: cycle!.id },
    });
    expect(line).not.toBeNull();
    expect(Number(line!.amount)).toBe(8000);
    expect(line!.driverType).toBe('sales_volume');
  });
});
