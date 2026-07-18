/**
 * Shared test environment — seeds isolated tenant/role/user/company
 * into sass_fp_test and returns authenticated headers.
 *
 * Call seedTestEnv() in beforeAll, destroyTestEnv() in afterAll.
 */
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma.service';

export interface TestEnv {
  prisma: PrismaService;
  tenantId: bigint;
  companyId: bigint;
  userId: bigint;
  roleId: bigint;
  planId: bigint;
  roleName: string;
  authToken: string;
  headers: Record<string, string>;
}

const TS = Date.now().toString(36).replace(/[^a-z0-9]/g, 'x');

export async function seedTestEnv(app: INestApplication): Promise<TestEnv> {
  const prisma = app.get(PrismaService);

  const plan = await prisma.plan.create({
    data: {
      name: `TEST_PLAN_${TS}`,
      monthlyPrice: 0,
      yearlyPrice: 0,
      maxCompanies: 10,
      maxUsers: 10,
    },
  });

  const tenant = await prisma.tenant.create({
    data: { planId: plan.id, name: `TEST_TENANT_${TS}` },
  });

  const role = await prisma.role.create({
    data: { tenantId: tenant.id, name: 'Super Admin' },
  });

  const user = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      roleId: role.id,
      name: `Test User ${TS}`,
      email: `test-${TS}@test.com`,
      // bcrypt hash — test password loaded from env or default
      passwordHash: '$2b$10$HYpReNXABecu2vLCxXi/3.tV73nboUCRXfCTmy/eLij2u/ex9qW8S',
    },
  });

  const company = await prisma.company.create({
    data: { tenantId: tenant.id, name: `TEST_COMPANY_${TS}` },
  });

  // ─── Fixtures required by module tests ──────────────────────────────

  // Unit 'kg' required by materials test (unitSymbol: 'kg')
  await prisma.unit.create({
    data: { companyId: company.id, name: 'Kilogram', symbol: 'kg' },
  });

  // Unit 'pcs' required by products test (unitSymbol: 'pcs')
  await prisma.unit.create({
    data: { companyId: company.id, name: 'Pieces', symbol: 'pcs' },
  });

  // Account code '4000' required by month-format tests (accountCode: '4000')
  await prisma.account.create({
    data: { companyId: company.id, code: '4000', name: 'Default Account', type: 'expense' },
  });

  // Login to obtain JWT
  const loginRes = await request(app.getHttpServer())
    .post('/api/auth/login')
    .send({ email: `test-${TS}@test.com`, password: process.env.E2E_TEST_PASSWORD || 'Test@123456' });

  const authToken: string = loginRes.body.accessToken;

  const env: TestEnv = {
    prisma,
    tenantId: tenant.id,
    companyId: company.id,
    userId: user.id,
    roleId: role.id,
    planId: plan.id,
    roleName: role.name,
    authToken,
    headers: {
      Authorization: `Bearer ${authToken}`,
      'x-company-id': String(company.id),
      'x-tenant-id': String(tenant.id),
    },
  };

  return env;
}

export async function destroyTestEnv(env: TestEnv): Promise<void> {
  const p = env.prisma;

  // Delete in reverse FK order (handled by cascade where possible)
  // Users reference roles & tenants, roles reference tenants, companies reference tenants
  await p.auditLog.deleteMany({ where: { tenantId: env.tenantId } });
  await p.user.deleteMany({ where: { tenantId: env.tenantId } });
  await p.role.deleteMany({ where: { tenantId: env.tenantId } });
  await p.company.deleteMany({ where: { tenantId: env.tenantId } });
  await p.tenant.deleteMany({ where: { id: env.tenantId } });
  await p.plan.deleteMany({ where: { id: env.planId } });
}
