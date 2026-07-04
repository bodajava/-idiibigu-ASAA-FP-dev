/**
 * Extended Demo Seed – Comprehensive simulation data for all modules
 * Run: npx ts-node --project tsconfig.json prisma/seed-extended.ts
 */

import {
  PrismaClient, TenantStatus, IndustryType, UserStatus, SiteType, SiteStatus,
  AccountType, ProductType, CustomerType, RateSource, CycleStatus, PeriodType,
  ScenarioType, ForecastMethod, ImportSourceSystem, ImportType, ImportStatus,
  CostCenterType, BillingCycle, SubscriptionStatus, PlanSource, KpiCategory,
  TriggerType, EmploymentType, ApprovalStatus,
} from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import * as bcrypt from 'bcrypt';

function createPrismaClient(): PrismaClient {
  let url = process.env.DATABASE_URL ?? 'mysql://root:@localhost:3306/idiibi_fpa_db';
  if (url.startsWith('"') && url.endsWith('"')) url = url.slice(1, -1);
  const urlObj = new URL(url);
  if (!urlObj.searchParams.has('allowPublicKeyRetrieval')) urlObj.searchParams.set('allowPublicKeyRetrieval', 'true');
  if (!urlObj.searchParams.has('connectionLimit')) urlObj.searchParams.set('connectionLimit', '10');
  const adapter = new PrismaMariaDb(urlObj.toString(), { useTextProtocol: true });
  return new PrismaClient({ adapter });
}

const prisma = createPrismaClient();

// ─── helpers ────────────────────────────────────────────────────────────────
const rnd = (min: number, max: number) => +(Math.random() * (max - min) + min).toFixed(2);
const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const lastDay = (y: number, m: number) => new Date(y, m, 0);

async function findOrCreate<T extends { id: number }>(
  findFn: () => Promise<T | null>,
  createFn: () => Promise<T>,
  label: string,
): Promise<T> {
  const existing = await findFn();
  if (existing) { console.log(`  ↩  Already exists: ${label}`); return existing; }
  const created = await createFn();
  console.log(`  ✅ Created: ${label}`);
  return created;
}

async function main() {
  console.log('\n🌱 Starting extended demo seed...\n');

  // ══════════════════════════════════════════════════════════
  // 0. Resolve tenant + company + admin user
  // ══════════════════════════════════════════════════════════
  const tenant = await prisma.tenant.findUniqueOrThrow({ where: { slug: 'idiibi-demo' } });
  const company = await prisma.company.findFirstOrThrow({ where: { tenantId: tenant.id } });
  const adminUser = await prisma.user.findFirstOrThrow({ where: { tenantId: tenant.id, email: 'admin@idiibi.com' } });

  // Resolve existing seed entities
  const existingUnits = await prisma.unit.findMany({ where: { companyId: company.id } });
  const kgUnit = existingUnits.find(u => u.symbol === 'kg')!;
  const pcsUnit = existingUnits.find(u => u.symbol === 'pcs')!;
  const LUnit = existingUnits.find(u => u.symbol === 'L')!;

  const existingSites = await prisma.site.findMany({ where: { companyId: company.id } });

  // ══════════════════════════════════════════════════════════
  // 1. Additional Units
  // ══════════════════════════════════════════════════════════
  console.log('\n── Units ──');
  const unitDefs = [
    { name: 'Box', symbol: 'box' },
    { name: 'Carton', symbol: 'ctn' },
    { name: 'Hour', symbol: 'hr' },
    { name: 'Meter', symbol: 'm' },
  ];
  for (const u of unitDefs) {
    await findOrCreate(
      () => prisma.unit.findFirst({ where: { companyId: company.id, symbol: u.symbol } }),
      () => prisma.unit.create({ data: { companyId: company.id, name: u.name, symbol: u.symbol } }),
      `Unit ${u.symbol}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 2. Additional Sites (required by CSV import)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Sites ──');
  const siteDefs = [
    { name: 'Alex', type: SiteType.office, region: 'Alexandria', address: 'Alexandria, Egypt' },
    { name: 'Giza', type: SiteType.factory, region: 'Giza', address: 'Giza, Egypt' },
    { name: 'Cairo', type: SiteType.office, region: 'Cairo', address: 'Cairo, Egypt' },
    { name: 'North Branch', type: SiteType.warehouse, region: 'Delta', address: 'Tanta, Gharbia' },
    { name: 'South Branch', type: SiteType.office, region: 'Upper Egypt', address: 'Assiut, Upper Egypt' },
  ];
  const allSites: any[] = [...existingSites];
  for (const s of siteDefs) {
    const site = await findOrCreate(
      () => prisma.site.findFirst({ where: { companyId: company.id, name: s.name } }),
      () => prisma.site.create({ data: { companyId: company.id, name: s.name, type: s.type, region: s.region, address: s.address, status: SiteStatus.active } }),
      `Site ${s.name}`,
    );
    if (!allSites.find(x => x.id === site.id)) allSites.push(site);
  }
  const siteAlex = allSites.find(s => s.name === 'Alex')!;
  const siteGiza = allSites.find(s => s.name === 'Giza')!;
  const siteCairo = allSites.find(s => s.name === 'Cairo')!;
  const siteFactory = allSites.find(s => s.name === 'Main Factory')!;
  const siteWarehouse = allSites.find(s => s.name === 'Main Warehouse')!;

  // ══════════════════════════════════════════════════════════
  // 3. Additional Accounts
  // ══════════════════════════════════════════════════════════
  console.log('\n── Accounts ──');
  const accountDefs = [
    { code: '4001', name: 'Sales', type: AccountType.revenue },
    { code: '4002', name: 'Services Revenue', type: AccountType.revenue },
    { code: '4003', name: 'Maintenance Revenue', type: AccountType.revenue },
    { code: '4004', name: 'Subscription Revenue', type: AccountType.revenue },
    { code: '4005', name: 'Consulting Revenue', type: AccountType.revenue },
    { code: '6200', name: 'Marketing Expense', type: AccountType.expense },
    { code: '6300', name: 'Utilities Expense', type: AccountType.expense },
    { code: '6400', name: 'Depreciation Expense', type: AccountType.expense },
    { code: '6500', name: 'Travel & Entertainment', type: AccountType.expense },
    { code: '6600', name: 'Insurance Expense', type: AccountType.expense },
    { code: '5001', name: 'Direct Labor Cost', type: AccountType.cogs },
    { code: '5002', name: 'Manufacturing Overhead', type: AccountType.cogs },
    { code: '1001', name: 'Cash & Bank', type: AccountType.asset },
    { code: '1002', name: 'Accounts Receivable', type: AccountType.asset },
    { code: '2001', name: 'Loans Payable', type: AccountType.liability },
    { code: '2002', name: 'Accrued Liabilities', type: AccountType.liability },
  ];
  const allAccounts: any[] = await prisma.account.findMany({ where: { companyId: company.id } });
  for (const a of accountDefs) {
    const acc = await findOrCreate(
      () => prisma.account.findUnique({ where: { companyId_code: { companyId: company.id, code: a.code } } }),
      () => prisma.account.create({ data: { companyId: company.id, code: a.code, name: a.name, type: a.type, isActive: true } }),
      `Account ${a.code} ${a.name}`,
    );
    if (!allAccounts.find(x => x.id === acc.id)) allAccounts.push(acc);
  }
  const accSales = allAccounts.find(a => a.code === '4001')!;
  const accServicesRev = allAccounts.find(a => a.code === '4002')!;
  const accMaintenanceRev = allAccounts.find(a => a.code === '4003')!;
  const accSalesRevOrig = allAccounts.find(a => a.code === '4000')!;
  const accCOGS = allAccounts.find(a => a.code === '5000')!;
  const accSalaries = allAccounts.find(a => a.code === '6100')!;
  const accRent = allAccounts.find(a => a.code === '6000')!;
  const accMarketing = allAccounts.find(a => a.code === '6200')!;
  const accUtilities = allAccounts.find(a => a.code === '6300')!;

  // ══════════════════════════════════════════════════════════
  // 4. Additional Cost Centers
  // ══════════════════════════════════════════════════════════
  console.log('\n── Cost Centers ──');
  const ccDefs = [
    { code: 'CC-100', name: 'Operations', type: CostCenterType.production },
    { code: 'CC-200', name: 'Customer Success', type: CostCenterType.sales },
    { code: 'CC-300', name: 'R&D', type: CostCenterType.admin },
    { code: 'CC-400', name: 'Finance', type: CostCenterType.admin },
    { code: 'CC-500', name: 'HR & People', type: CostCenterType.admin },
  ];
  const allCCs: any[] = await prisma.costCenter.findMany({ where: { companyId: company.id } });
  for (const cc of ccDefs) {
    const c = await findOrCreate(
      () => prisma.costCenter.findFirst({ where: { companyId: company.id, code: cc.code } }),
      () => prisma.costCenter.create({ data: { companyId: company.id, code: cc.code, name: cc.name, type: cc.type } }),
      `CostCenter ${cc.code}`,
    );
    if (!allCCs.find(x => x.id === c.id)) allCCs.push(c);
  }
  const cc100 = allCCs.find(c => c.code === 'CC-100')!;
  const cc200 = allCCs.find(c => c.code === 'CC-200')!;
  const cc300 = allCCs.find(c => c.code === 'CC-300')!;
  const ccProd = allCCs.find(c => c.code === 'CC_PROD')!;
  const ccSales = allCCs.find(c => c.code === 'CC_SALES')!;

  // ══════════════════════════════════════════════════════════
  // 5. Additional Suppliers
  // ══════════════════════════════════════════════════════════
  console.log('\n── Suppliers ──');
  const supplierDefs = [
    { name: 'Tech Solutions Egypt', phone: '01033333333', email: 'tech@supplier.com' },
    { name: 'Arabian Ingredients Co.', phone: '01044444444', email: 'arabian@supplier.com' },
    { name: 'Mediterranean Foods Ltd.', phone: '01055555555', email: 'med@supplier.com' },
    { name: 'Global Packaging Group', phone: '01066666666', email: 'global@supplier.com' },
  ];
  const allSuppliers: any[] = await prisma.supplier.findMany({ where: { companyId: company.id } });
  for (const s of supplierDefs) {
    const sup = await findOrCreate(
      () => prisma.supplier.findFirst({ where: { companyId: company.id, name: s.name } }),
      () => prisma.supplier.create({ data: { companyId: company.id, name: s.name, phone: s.phone, email: s.email } }),
      `Supplier ${s.name}`,
    );
    if (!allSuppliers.find(x => x.id === sup.id)) allSuppliers.push(sup);
  }

  // ══════════════════════════════════════════════════════════
  // 6. Additional Customers
  // ══════════════════════════════════════════════════════════
  console.log('\n── Customers ──');
  const customerDefs = [
    { code: 'CUST-003', name: 'Delta Industries', customerType: CustomerType.corporate, email: 'delta@client.com', phone: '01077777777' },
    { code: 'CUST-004', name: 'ABC Co', customerType: CustomerType.wholesale, email: 'abc@client.com', phone: '01088888888' },
    { code: 'CUST-005', name: 'Future Group', customerType: CustomerType.corporate, email: 'future@client.com', phone: '01099999999' },
    { code: 'CUST-006', name: 'Nile Tech', customerType: CustomerType.corporate, email: 'nile@client.com', phone: '01011122233' },
    { code: 'CUST-007', name: 'Sphinx Solutions', customerType: CustomerType.retail, email: 'sphinx@client.com', phone: '01022233344' },
    { code: 'CUST-008', name: 'Pharaoh Holdings', customerType: CustomerType.corporate, email: 'pharaoh@client.com', phone: '01033344455' },
    { code: 'CUST-009', name: 'Cairo Digital', customerType: CustomerType.corporate, email: 'cairo@client.com', phone: '01044455566' },
    { code: 'CUST-010', name: 'Luxor Enterprises', customerType: CustomerType.wholesale, email: 'luxor@client.com', phone: '01055566677' },
  ];
  const allCustomers: any[] = await prisma.customer.findMany({ where: { companyId: company.id } });
  for (const c of customerDefs) {
    const cust = await findOrCreate(
      () => prisma.customer.findUnique({ where: { companyId_code: { companyId: company.id, code: c.code } } }),
      () => prisma.customer.create({ data: { companyId: company.id, code: c.code, name: c.name, customerType: c.customerType, email: c.email, phone: c.phone, isActive: true } }),
      `Customer ${c.code} ${c.name}`,
    );
    if (!allCustomers.find(x => x.id === cust.id)) allCustomers.push(cust);
  }

  // ══════════════════════════════════════════════════════════
  // 7. Product Categories + Products + Materials
  // ══════════════════════════════════════════════════════════
  console.log('\n── Product Categories ──');
  const catDefs = [
    { name: 'Software' },
    { name: 'Services' },
    { name: 'Hardware' },
    { name: 'Snacks' },
    { name: 'Frozen Foods' },
  ];
  const allCats: any[] = await prisma.productCategory.findMany({ where: { companyId: company.id } });
  for (const cat of catDefs) {
    const c = await findOrCreate(
      () => prisma.productCategory.findFirst({ where: { companyId: company.id, name: cat.name } }),
      () => prisma.productCategory.create({ data: { companyId: company.id, name: cat.name } }),
      `Category ${cat.name}`,
    );
    if (!allCats.find(x => x.id === c.id)) allCats.push(c);
  }
  const catSoftware = allCats.find(c => c.name === 'Software')!;
  const catServices = allCats.find(c => c.name === 'Services')!;

  console.log('\n── Products ──');
  const productDefs = [
    { sku: 'PROD-ERP', name: 'ERP', categoryId: catSoftware.id, unitId: pcsUnit.id, salePrice: 5000, standardCost: 1200, productType: ProductType.finished_good },
    { sku: 'PROD-PMS', name: 'PMS Subscription', categoryId: catSoftware.id, unitId: pcsUnit.id, salePrice: 800, standardCost: 200, productType: ProductType.finished_good },
    { sku: 'PROD-WEB', name: 'Website', categoryId: catServices.id, unitId: pcsUnit.id, salePrice: 3500, standardCost: 900, productType: ProductType.finished_good },
    { sku: 'PROD-CONSULT', name: 'Consulting Day', categoryId: catServices.id, unitId: pcsUnit.id, salePrice: 2500, standardCost: 800, productType: ProductType.finished_good },
    { sku: 'PROD-CHIPS', name: 'Potato Chips 80g', categoryId: allCats.find(c=>c.name==='Snacks')?.id ?? catServices.id, unitId: pcsUnit.id, salePrice: 12, standardCost: 5.5, productType: ProductType.finished_good },
    { sku: 'PROD-FROZEN', name: 'Frozen Vegetables 500g', categoryId: allCats.find(c=>c.name==='Frozen Foods')?.id ?? catServices.id, unitId: pcsUnit.id, salePrice: 28, standardCost: 14, productType: ProductType.finished_good },
  ];
  const allProducts: any[] = await prisma.product.findMany({ where: { companyId: company.id } });
  for (const p of productDefs) {
    const prod = await findOrCreate(
      () => prisma.product.findUnique({ where: { companyId_sku: { companyId: company.id, sku: p.sku } } }),
      () => prisma.product.create({ data: { companyId: company.id, sku: p.sku, name: p.name, categoryId: p.categoryId, unitId: p.unitId, salePrice: p.salePrice, standardCost: p.standardCost, productType: p.productType, isActive: true } }),
      `Product ${p.sku} ${p.name}`,
    );
    if (!allProducts.find(x => x.id === prod.id)) allProducts.push(prod);
  }
  const prodERP = allProducts.find(p => p.sku === 'PROD-ERP')!;
  const prodPMS = allProducts.find(p => p.sku === 'PROD-PMS')!;
  const prodWeb = allProducts.find(p => p.sku === 'PROD-WEB')!;
  const prodJuice = allProducts.find(p => p.sku === 'PROD-JUICE')!;
  const prodMilk = allProducts.find(p => p.sku === 'PROD-MILK')!;

  console.log('\n── Materials ──');
  const rawSup = allSuppliers[0];
  const materialDefs = [
    { code: 'MAT-001', name: 'Server License', supplierId: rawSup.id, unitId: pcsUnit.id, purchasePrice: 500 },
    { code: 'MAT-002', name: 'Cloud Infrastructure', supplierId: rawSup.id, unitId: pcsUnit.id, purchasePrice: 300 },
    { code: 'MAT-003', name: 'Support Contract', supplierId: rawSup.id, unitId: pcsUnit.id, purchasePrice: 200 },
    { code: 'MAT-004', name: 'Network Equipment', supplierId: allSuppliers[1]?.id ?? rawSup.id, unitId: pcsUnit.id, purchasePrice: 1500 },
    { code: 'MAT-CORN', name: 'Corn Starch', supplierId: allSuppliers[1]?.id ?? rawSup.id, unitId: kgUnit.id, purchasePrice: 18 },
    { code: 'MAT-OIL', name: 'Sunflower Oil', supplierId: allSuppliers[2]?.id ?? rawSup.id, unitId: LUnit.id, purchasePrice: 45 },
  ];
  const allMaterials: any[] = await prisma.material.findMany({ where: { companyId: company.id } });
  for (const m of materialDefs) {
    const mat = await findOrCreate(
      () => prisma.material.findUnique({ where: { companyId_code: { companyId: company.id, code: m.code } } }),
      () => prisma.material.create({ data: { companyId: company.id, code: m.code, name: m.name, supplierId: m.supplierId, unitId: m.unitId, purchasePrice: m.purchasePrice, isActive: true } }),
      `Material ${m.code} ${m.name}`,
    );
    if (!allMaterials.find(x => x.id === mat.id)) allMaterials.push(mat);
  }
  const mat001 = allMaterials.find(m => m.code === 'MAT-001')!;
  const mat002 = allMaterials.find(m => m.code === 'MAT-002')!;
  const mat003 = allMaterials.find(m => m.code === 'MAT-003')!;

  // Raw material prices for new materials
  console.log('\n── Raw Material Prices ──');
  const rmpDefs = [
    { materialId: mat001.id, price: 500, priceDate: new Date('2025-01-01') },
    { materialId: mat001.id, price: 520, priceDate: new Date('2025-07-01') },
    { materialId: mat002.id, price: 300, priceDate: new Date('2025-01-01') },
    { materialId: mat002.id, price: 310, priceDate: new Date('2025-04-01') },
    { materialId: mat003.id, price: 200, priceDate: new Date('2025-01-01') },
    { materialId: mat003.id, price: 215, priceDate: new Date('2026-01-01') },
  ];
  for (const r of rmpDefs) {
    await findOrCreate(
      () => prisma.rawMaterialPrice.findFirst({ where: { companyId: company.id, materialId: r.materialId, priceDate: r.priceDate } }),
      () => prisma.rawMaterialPrice.create({ data: { companyId: company.id, materialId: r.materialId, price: r.price, priceDate: r.priceDate, source: 'manual' } }),
      `Price mat=${r.materialId} date=${r.priceDate.toISOString().slice(0,10)}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 8. Additional Users (CFO, Analysts, Managers)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Users ──');
  const allRoles: any[] = await prisma.role.findMany({ where: { tenantId: tenant.id } });
  const roleCFO = allRoles.find(r => r.name.includes('CFO'))!;
  const roleFPnA = allRoles.find(r => r.name.includes('FP&A'))!;
  const roleAnalyst = allRoles.find(r => r.name.includes('Analyst'))!;
  const roleSalesMgr = allRoles.find(r => r.name.includes('Sales'))!;
  const roleProdMgr = allRoles.find(r => r.name.includes('Production'))!;

  const userDefs = [
    { name: 'Ahmed Hassan', email: 'cfo@idiibi.com', roleId: roleCFO?.id ?? allRoles[0].id, password: 'CFO@123456' },
    { name: 'Sara Mohamed', email: 'fpna@idiibi.com', roleId: roleFPnA?.id ?? allRoles[0].id, password: 'FPnA@123456' },
    { name: 'Omar Khaled', email: 'analyst@idiibi.com', roleId: roleAnalyst?.id ?? allRoles[0].id, password: 'Analyst@123456' },
    { name: 'Nadia Farouk', email: 'sales.mgr@idiibi.com', roleId: roleSalesMgr?.id ?? allRoles[0].id, password: 'Sales@123456' },
    { name: 'Karim Adel', email: 'prod.mgr@idiibi.com', roleId: roleProdMgr?.id ?? allRoles[0].id, password: 'Prod@123456' },
  ];
  const allUsers: any[] = await prisma.user.findMany({ where: { tenantId: tenant.id } });
  for (const u of userDefs) {
    const hash = await bcrypt.hash(u.password, 10);
    const usr = await findOrCreate(
      () => prisma.user.findFirst({ where: { tenantId: tenant.id, email: u.email } }),
      () => prisma.user.create({ data: { tenantId: tenant.id, roleId: u.roleId, name: u.name, email: u.email, passwordHash: hash, status: UserStatus.active } }),
      `User ${u.email}`,
    );
    if (!allUsers.find(x => x.id === usr.id)) allUsers.push(usr);
  }
  const cfoUser = allUsers.find(u => u.email === 'cfo@idiibi.com') ?? adminUser;
  const fpnaUser = allUsers.find(u => u.email === 'fpna@idiibi.com') ?? adminUser;
  const analystUser = allUsers.find(u => u.email === 'analyst@idiibi.com') ?? adminUser;

  // ══════════════════════════════════════════════════════════
  // 9. Exchange Rates (multi-year)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Exchange Rates ──');
  const rateDefs = [
    { from: 'EGP', to: 'USD', rate: 0.032, date: new Date('2025-01-01') },
    { from: 'EGP', to: 'USD', rate: 0.031, date: new Date('2025-06-01') },
    { from: 'EGP', to: 'USD', rate: 0.030, date: new Date('2026-01-01') },
    { from: 'EGP', to: 'EUR', rate: 0.027, date: new Date('2025-01-01') },
    { from: 'EGP', to: 'EUR', rate: 0.026, date: new Date('2026-01-01') },
    { from: 'USD', to: 'EGP', rate: 31.25, date: new Date('2025-01-01') },
    { from: 'USD', to: 'EGP', rate: 33.00, date: new Date('2026-01-01') },
  ];
  for (const r of rateDefs) {
    await findOrCreate(
      () => prisma.exchangeRate.findFirst({ where: { companyId: company.id, fromCurrency: r.from, toCurrency: r.to, rateDate: r.date } }),
      () => prisma.exchangeRate.create({ data: { companyId: company.id, fromCurrency: r.from, toCurrency: r.to, rate: r.rate, rateDate: r.date, source: RateSource.manual, createdBy: adminUser.id } }),
      `Rate ${r.from}->${r.to} ${r.date.toISOString().slice(0,10)}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 10. KPI Targets (2025 + 2026)
  // ══════════════════════════════════════════════════════════
  console.log('\n── KPI Targets ──');
  const kpiDefs = [
    { kpiName: 'Revenue Target', kpiCategory: KpiCategory.financial, fiscalYear: 2025, targetValue: 1200000, unit: 'EGP' },
    { kpiName: 'Gross Margin Target', kpiCategory: KpiCategory.financial, fiscalYear: 2025, targetValue: 42, unit: '%' },
    { kpiName: 'Net Profit Margin', kpiCategory: KpiCategory.financial, fiscalYear: 2025, targetValue: 18, unit: '%' },
    { kpiName: 'EBITDA Margin', kpiCategory: KpiCategory.financial, fiscalYear: 2025, targetValue: 25, unit: '%' },
    { kpiName: 'Production Efficiency', kpiCategory: KpiCategory.production, fiscalYear: 2025, targetValue: 95, unit: '%' },
    { kpiName: 'Inventory Turnover', kpiCategory: KpiCategory.production, fiscalYear: 2025, targetValue: 8, unit: 'times' },
    { kpiName: 'Customer Satisfaction', kpiCategory: KpiCategory.sales, fiscalYear: 2025, targetValue: 90, unit: '%' },
    { kpiName: 'Sales Growth', kpiCategory: KpiCategory.sales, fiscalYear: 2025, targetValue: 15, unit: '%' },
    // 2026
    { kpiName: 'Revenue Target', kpiCategory: KpiCategory.financial, fiscalYear: 2026, targetValue: 1500000, unit: 'EGP' },
    { kpiName: 'Gross Margin Target', kpiCategory: KpiCategory.financial, fiscalYear: 2026, targetValue: 45, unit: '%' },
    { kpiName: 'Net Profit Margin', kpiCategory: KpiCategory.financial, fiscalYear: 2026, targetValue: 20, unit: '%' },
    { kpiName: 'Sales Growth', kpiCategory: KpiCategory.sales, fiscalYear: 2026, targetValue: 20, unit: '%' },
  ];
  for (const k of kpiDefs) {
    await findOrCreate(
      () => prisma.kpiTarget.findFirst({ where: { companyId: company.id, kpiName: k.kpiName, fiscalYear: k.fiscalYear } }),
      () => prisma.kpiTarget.create({ data: { companyId: company.id, ...k, createdBy: adminUser.id } }),
      `KPI ${k.kpiName} ${k.fiscalYear}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 11. Scenarios
  // ══════════════════════════════════════════════════════════
  console.log('\n── Scenarios ──');
  const scenarioDefs = [
    { name: 'Optimistic 2026', scenarioType: ScenarioType.optimistic, assumptions: { revenue_growth: 0.25, cogs_reduction: 0.05, new_customers: 3 } },
    { name: 'Conservative 2026', scenarioType: ScenarioType.pessimistic, assumptions: { revenue_growth: 0.05, cogs_increase: 0.08 } },
    { name: 'Expansion Scenario', scenarioType: ScenarioType.custom, assumptions: { new_branches: 2, capex: 500000, revenue_growth: 0.30 } },
    { name: 'Cost Reduction Drive', scenarioType: ScenarioType.custom, assumptions: { headcount_reduction: 0.10, opex_reduction: 0.15 } },
    { name: 'Market Downturn', scenarioType: ScenarioType.pessimistic, assumptions: { revenue_drop: 0.20, cogs_increase: 0.10 } },
  ];
  const allScenarios: any[] = await prisma.scenario.findMany({ where: { companyId: company.id } });
  for (const s of scenarioDefs) {
    const sc = await findOrCreate(
      () => prisma.scenario.findFirst({ where: { companyId: company.id, name: s.name } }),
      () => prisma.scenario.create({ data: { companyId: company.id, name: s.name, scenarioType: s.scenarioType, assumptionsJson: JSON.stringify(s.assumptions), createdBy: adminUser.id } }),
      `Scenario ${s.name}`,
    );
    if (!allScenarios.find(x => x.id === sc.id)) allScenarios.push(sc);
  }
  const baseScenario = allScenarios.find(s => s.scenarioType === ScenarioType.base)!;
  const optimisticScenario = allScenarios.find(s => s.name === 'Optimistic 2026')!;

  // ══════════════════════════════════════════════════════════
  // 12. Budget Cycles (2026 Annual + Q1/Q2)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Budget Cycles ──');

  // Revenue base: 95k-130k/month, COGS ~55%, Salaries 20k, Rent 10k, Marketing 8k
  const revenuePlan = [95000,98000,105000,112000,118000,125000,122000,119000,115000,120000,128000,130000];
  const cogsPlan = revenuePlan.map(r => +(r * 0.55).toFixed(2));

  const budget2026 = await findOrCreate(
    () => prisma.budgetCycle.findFirst({ where: { companyId: company.id, fiscalYear: 2026, name: 'FY2026 Annual Budget' } }),
    async () => {
      const cycle = await prisma.budgetCycle.create({
        data: { companyId: company.id, name: 'FY2026 Annual Budget', fiscalYear: 2026, periodType: PeriodType.annual, status: CycleStatus.approved, createdBy: fpnaUser.id, approvedBy: cfoUser.id, approvedAt: new Date('2025-11-30') },
      });
      const lines: any[] = [];
      for (let i = 0; i < 12; i++) {
        const m = i + 1;
        lines.push({ budgetCycleId: cycle.id, accountId: accSalesRevOrig.id, periodMonth: m, amount: revenuePlan[i] });
        lines.push({ budgetCycleId: cycle.id, accountId: accSales.id, periodMonth: m, amount: +(revenuePlan[i] * 0.3).toFixed(2) });
        lines.push({ budgetCycleId: cycle.id, accountId: accServicesRev.id, periodMonth: m, amount: +(revenuePlan[i] * 0.45).toFixed(2) });
        lines.push({ budgetCycleId: cycle.id, accountId: accMaintenanceRev.id, periodMonth: m, amount: +(revenuePlan[i] * 0.25).toFixed(2) });
        lines.push({ budgetCycleId: cycle.id, accountId: accCOGS.id, periodMonth: m, amount: cogsPlan[i] });
        lines.push({ budgetCycleId: cycle.id, accountId: accSalaries.id, periodMonth: m, amount: 22000 });
        lines.push({ budgetCycleId: cycle.id, accountId: accRent.id, periodMonth: m, amount: 10500 });
        lines.push({ budgetCycleId: cycle.id, accountId: accMarketing.id, periodMonth: m, amount: 8000 });
        lines.push({ budgetCycleId: cycle.id, accountId: accUtilities.id, periodMonth: m, amount: 3500 });
      }
      await prisma.budgetLine.createMany({ data: lines });
      return cycle;
    },
    'Budget FY2026 Annual',
  );

  // 2025 Q3/Q4 supplemental budget
  await findOrCreate(
    () => prisma.budgetCycle.findFirst({ where: { companyId: company.id, fiscalYear: 2025, name: 'FY2025 Q3-Q4 Revised Budget' } }),
    async () => {
      const cycle = await prisma.budgetCycle.create({
        data: { companyId: company.id, name: 'FY2025 Q3-Q4 Revised Budget', fiscalYear: 2025, periodType: PeriodType.quarterly, status: CycleStatus.approved, createdBy: fpnaUser.id, approvedBy: cfoUser.id, approvedAt: new Date('2025-06-30') },
      });
      const lines: any[] = [];
      for (const m of [7,8,9,10,11,12]) {
        lines.push({ budgetCycleId: cycle.id, accountId: accSalesRevOrig.id, periodMonth: m, amount: rnd(105000, 135000) });
        lines.push({ budgetCycleId: cycle.id, accountId: accCOGS.id, periodMonth: m, amount: rnd(58000, 75000) });
        lines.push({ budgetCycleId: cycle.id, accountId: accSalaries.id, periodMonth: m, amount: 21000 });
        lines.push({ budgetCycleId: cycle.id, accountId: accRent.id, periodMonth: m, amount: 10000 });
      }
      await prisma.budgetLine.createMany({ data: lines });
      return cycle;
    },
    'Budget FY2025 Q3-Q4 Revised',
  );

  // ══════════════════════════════════════════════════════════
  // 13. Forecast Cycles (2025 Q2–Q4, 2026 Q1–Q2)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Forecast Cycles ──');

  const forecastDefs = [
    {
      name: 'FY2025 Q2 Forecast', fiscalYear: 2025, basePeriod: new Date('2025-03-31'),
      method: ForecastMethod.rolling, status: CycleStatus.approved,
      months: [4,5,6], revBase: 110000, revGrowth: 0.03,
    },
    {
      name: 'FY2025 Q3 Forecast', fiscalYear: 2025, basePeriod: new Date('2025-06-30'),
      method: ForecastMethod.rolling, status: CycleStatus.approved,
      months: [7,8,9], revBase: 118000, revGrowth: 0.02,
    },
    {
      name: 'FY2025 Q4 Forecast', fiscalYear: 2025, basePeriod: new Date('2025-09-30'),
      method: ForecastMethod.rolling, status: CycleStatus.approved,
      months: [10,11,12], revBase: 122000, revGrowth: 0.025,
    },
    {
      name: 'Forecast Q1', fiscalYear: 2026, basePeriod: new Date('2025-12-31'),
      method: ForecastMethod.rolling, status: CycleStatus.approved,
      months: [1,2,3], revBase: 95000, revGrowth: 0.05,
    },
    {
      name: 'Forecast Q2', fiscalYear: 2026, basePeriod: new Date('2026-03-31'),
      method: ForecastMethod.rolling, status: CycleStatus.draft,
      months: [4,5,6], revBase: 105000, revGrowth: 0.04,
    },
    {
      name: 'Forecast Q3', fiscalYear: 2026, basePeriod: new Date('2026-06-30'),
      method: ForecastMethod.manual, status: CycleStatus.draft,
      months: [7,8,9], revBase: 115000, revGrowth: 0.03,
    },
  ];

  for (const fd of forecastDefs) {
    await findOrCreate(
      () => prisma.forecastCycle.findFirst({ where: { companyId: company.id, fiscalYear: fd.fiscalYear, name: fd.name } }),
      async () => {
        const cycle = await prisma.forecastCycle.create({
          data: {
            companyId: company.id,
            scenarioId: baseScenario.id,
            name: fd.name, fiscalYear: fd.fiscalYear, basePeriod: fd.basePeriod,
            method: fd.method, status: fd.status,
            createdBy: fpnaUser.id,
            ...(fd.status === CycleStatus.approved ? { approvedBy: cfoUser.id, approvedAt: new Date() } : {}),
          },
        });
        const lines: any[] = [];
        let rev = fd.revBase;
        for (const m of fd.months) {
          rev = +(rev * (1 + fd.revGrowth)).toFixed(2);
          lines.push({ forecastCycleId: cycle.id, accountId: accSalesRevOrig.id, periodMonth: m, amount: rev, driverType: 'sales_growth' });
          lines.push({ forecastCycleId: cycle.id, accountId: accSales.id, periodMonth: m, amount: +(rev * 0.30).toFixed(2), driverType: 'sales_growth' });
          lines.push({ forecastCycleId: cycle.id, accountId: accServicesRev.id, periodMonth: m, amount: +(rev * 0.45).toFixed(2), driverType: 'manual' });
          lines.push({ forecastCycleId: cycle.id, accountId: accMaintenanceRev.id, periodMonth: m, amount: +(rev * 0.25).toFixed(2), driverType: 'manual' });
          lines.push({ forecastCycleId: cycle.id, accountId: accCOGS.id, periodMonth: m, amount: +(rev * 0.54).toFixed(2), driverType: 'rolling_avg' });
          lines.push({ forecastCycleId: cycle.id, accountId: accSalaries.id, periodMonth: m, amount: 21500, driverType: 'fixed' });
          lines.push({ forecastCycleId: cycle.id, accountId: accRent.id, periodMonth: m, amount: 10000, driverType: 'fixed' });
          lines.push({ forecastCycleId: cycle.id, accountId: accMarketing.id, periodMonth: m, amount: +(rev * 0.065).toFixed(2), driverType: 'pct_revenue' });
          // Forecast lines with site/costcenter/product/customer (for the import template compatibility)
          const products = [prodERP, prodPMS, prodWeb];
          const customers = await prisma.customer.findMany({ where: { companyId: company.id }, take: 4 });
          const ccs = [cc100, cc200, cc300];
          const sites = [siteAlex, siteGiza, siteCairo];
          const materials = [mat001, mat002, mat003];
          for (let i = 0; i < 3; i++) {
            lines.push({
              forecastCycleId: cycle.id,
              accountId: [accSales, accServicesRev, accMaintenanceRev][i].id,
              siteId: sites[i].id,
              costCenterId: ccs[i].id,
              productId: products[i].id,
              materialId: materials[i].id,
              customerId: customers[i]?.id,
              periodMonth: m,
              amount: rnd(10000, 80000),
              quantity: rnd(5, 25),
              unitPrice: rnd(1500, 9000),
              driverType: 'Revenue',
              notes: `Demo forecast line - ${fd.name}`,
            });
          }
        }
        await prisma.forecastLine.createMany({ data: lines, skipDuplicates: true });
        return cycle;
      },
      `Forecast ${fd.name}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 14. Full Year 2025 Actuals (12 months)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Actual Imports (Full Year 2025) ──');
  const actualRevenue = [120000,115000,132000,128000,140000,138000,142000,135000,130000,145000,148000,155000];
  const actualCOGS = actualRevenue.map(r => +(r * 0.58).toFixed(2));
  const actualSalaries = [21500,21500,21500,22000,22000,22000,22500,22500,22500,23000,23000,23000];
  const actualRent = Array(12).fill(10000);
  const actualMarketing = actualRevenue.map(r => +(r * 0.07).toFixed(2));

  for (const monthIdx of months) {
    const mLabel = `2025-${String(monthIdx).padStart(2,'0')}`;
    await findOrCreate(
      () => prisma.actualImport.findFirst({ where: { companyId: company.id, periodFrom: new Date(`2025-${String(monthIdx).padStart(2,'0')}-01`), importType: ImportType.gl } }),
      async () => {
        const imp = await prisma.actualImport.create({
          data: {
            companyId: company.id, sourceSystem: ImportSourceSystem.excel, importType: ImportType.gl,
            periodFrom: new Date(`2025-${String(monthIdx).padStart(2,'0')}-01`),
            periodTo: lastDay(2025, monthIdx),
            status: ImportStatus.posted, importedBy: analystUser.id,
          },
        });
        const i = monthIdx - 1;
        const txDate = new Date(`2025-${String(monthIdx).padStart(2,'0')}-15`);
        await prisma.actualLine.createMany({
          data: [
            { actualImportId: imp.id, accountId: accSalesRevOrig.id, transactionDate: txDate, amount: actualRevenue[i], referenceNo: `REV-2025${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accSales.id, transactionDate: txDate, amount: +(actualRevenue[i]*0.30).toFixed(2), referenceNo: `SALES-2025${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accServicesRev.id, transactionDate: txDate, amount: +(actualRevenue[i]*0.45).toFixed(2), referenceNo: `SERV-2025${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accMaintenanceRev.id, transactionDate: txDate, amount: +(actualRevenue[i]*0.25).toFixed(2), referenceNo: `MAINT-2025${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accCOGS.id, transactionDate: txDate, amount: actualCOGS[i], referenceNo: `COGS-2025${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accSalaries.id, transactionDate: new Date(`2025-${String(monthIdx).padStart(2,'0')}-28`), amount: actualSalaries[i], referenceNo: `PAY-2025${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accRent.id, transactionDate: new Date(`2025-${String(monthIdx).padStart(2,'0')}-01`), amount: actualRent[i], referenceNo: `RENT-2025${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accMarketing.id, transactionDate: txDate, amount: actualMarketing[i], referenceNo: `MKT-2025${String(monthIdx).padStart(2,'0')}` },
          ],
        });
        return imp;
      },
      `Actuals ${mLabel}`,
    );
  }

  // 2026 H1 Actuals (Jan–Jun)
  console.log('\n── Actual Imports (2026 H1) ──');
  const actual2026Revenue = [105000, 108000, 115000, 118000, 122000, 128000];
  for (let mi = 0; mi < 6; mi++) {
    const monthIdx = mi + 1;
    await findOrCreate(
      () => prisma.actualImport.findFirst({ where: { companyId: company.id, periodFrom: new Date(`2026-${String(monthIdx).padStart(2,'0')}-01`), importType: ImportType.gl } }),
      async () => {
        const imp = await prisma.actualImport.create({
          data: {
            companyId: company.id, sourceSystem: ImportSourceSystem.excel, importType: ImportType.gl,
            periodFrom: new Date(`2026-${String(monthIdx).padStart(2,'0')}-01`),
            periodTo: lastDay(2026, monthIdx),
            status: ImportStatus.posted, importedBy: analystUser.id,
          },
        });
        const rev = actual2026Revenue[mi];
        const txDate = new Date(`2026-${String(monthIdx).padStart(2,'0')}-15`);
        await prisma.actualLine.createMany({
          data: [
            { actualImportId: imp.id, accountId: accSalesRevOrig.id, transactionDate: txDate, amount: rev, referenceNo: `REV-2026${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accSales.id, transactionDate: txDate, amount: +(rev*0.30).toFixed(2), referenceNo: `SALES-2026${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accServicesRev.id, transactionDate: txDate, amount: +(rev*0.45).toFixed(2), referenceNo: `SERV-2026${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accMaintenanceRev.id, transactionDate: txDate, amount: +(rev*0.25).toFixed(2), referenceNo: `MAINT-2026${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accCOGS.id, transactionDate: txDate, amount: +(rev*0.54).toFixed(2), referenceNo: `COGS-2026${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accSalaries.id, transactionDate: txDate, amount: 23000, referenceNo: `PAY-2026${String(monthIdx).padStart(2,'0')}` },
            { actualImportId: imp.id, accountId: accRent.id, transactionDate: txDate, amount: 10500, referenceNo: `RENT-2026${String(monthIdx).padStart(2,'0')}` },
          ],
        });
        return imp;
      },
      `Actuals 2026-${String(monthIdx).padStart(2,'0')}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 15. Inventory Snapshots (2025 full year + 2026 H1)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Inventory Snapshots ──');
  const snapProducts = [prodJuice, prodMilk, prodERP, prodPMS, prodWeb];
  const snapMaterials = [mat001, mat002, mat003];

  for (const year of [2025, 2026]) {
    const maxMonth = year === 2025 ? 12 : 6;
    for (let mi = 1; mi <= maxMonth; mi++) {
      const snapDate = lastDay(year, mi);
      for (const prod of snapProducts) {
        await findOrCreate(
          () => prisma.inventorySnapshot.findFirst({ where: { companyId: company.id, siteId: siteWarehouse.id, productId: prod.id, snapshotDate: snapDate } }),
          () => prisma.inventorySnapshot.create({ data: { companyId: company.id, siteId: siteWarehouse.id, productId: prod.id, snapshotDate: snapDate, qtyOnHand: rnd(500, 3000), inventoryValue: rnd(10000, 80000) } }),
          `InvSnap prod=${prod.sku} ${year}-${mi}`,
        );
      }
      for (const mat of snapMaterials) {
        await findOrCreate(
          () => prisma.inventorySnapshot.findFirst({ where: { companyId: company.id, siteId: siteWarehouse.id, materialId: mat.id, snapshotDate: snapDate } }),
          () => prisma.inventorySnapshot.create({ data: { companyId: company.id, siteId: siteWarehouse.id, materialId: mat.id, snapshotDate: snapDate, qtyOnHand: rnd(100, 2000), inventoryValue: rnd(5000, 40000) } }),
          `InvSnap mat=${mat.code} ${year}-${mi}`,
        );
      }
    }
  }

  // ══════════════════════════════════════════════════════════
  // 16. Production Plans (2025 full year + 2026 H1)
  // ══════════════════════════════════════════════════════════
  console.log('\n── Production Plans ──');
  const prodPlanProducts = [prodJuice, prodMilk];
  for (const year of [2025, 2026]) {
    const maxMonth = year === 2025 ? 12 : 6;
    for (let mi = 1; mi <= maxMonth; mi++) {
      for (const prod of prodPlanProducts) {
        await findOrCreate(
          () => prisma.productionPlan.findFirst({ where: { companyId: company.id, siteId: siteFactory.id, productId: prod.id, fiscalYear: year, periodMonth: mi } }),
          () => prisma.productionPlan.create({ data: { companyId: company.id, siteId: siteFactory.id, productId: prod.id, planSource: PlanSource.manual, fiscalYear: year, periodMonth: mi, plannedQty: rnd(8000, 15000), estimatedCost: rnd(70000, 130000) } }),
          `ProdPlan ${prod.sku} ${year}-${mi}`,
        );
      }
    }
  }

  // ══════════════════════════════════════════════════════════
  // 17. Headcount Plans
  // ══════════════════════════════════════════════════════════
  console.log('\n── Headcount Plans ──');
  const budgetCycle2026 = await prisma.budgetCycle.findFirstOrThrow({ where: { companyId: company.id, fiscalYear: 2026 } });
  const hcDefs = [
    { site: siteFactory, cc: ccProd, job: 'Production Worker', dept: 'Production', hc: 22, basic: 5500, allow: 1200, ins: 550 },
    { site: siteFactory, cc: ccProd, job: 'Quality Inspector', dept: 'Quality', hc: 5, basic: 7000, allow: 1400, ins: 700 },
    { site: siteAlex, cc: cc200, job: 'Account Manager', dept: 'Sales', hc: 4, basic: 9000, allow: 2000, ins: 900 },
    { site: siteGiza, cc: cc100, job: 'Operations Engineer', dept: 'Operations', hc: 6, basic: 11000, allow: 2200, ins: 1100 },
    { site: siteCairo, cc: cc300, job: 'Software Developer', dept: 'R&D', hc: 8, basic: 15000, allow: 3000, ins: 1500 },
    { site: siteCairo, cc: cc300, job: 'Product Manager', dept: 'R&D', hc: 2, basic: 20000, allow: 4000, ins: 2000 },
    { site: siteCairo, cc: allCCs.find(c=>c.code==='CC_ADMIN')!, job: 'Finance Analyst', dept: 'Finance', hc: 3, basic: 12000, allow: 2400, ins: 1200 },
  ];
  for (const hc of hcDefs) {
    await findOrCreate(
      () => prisma.headcountPlan.findFirst({ where: { budgetCycleId: budgetCycle2026.id, siteId: hc.site.id, costCenterId: hc.cc.id, periodMonth: 1 } }),
      () => prisma.headcountPlan.create({ data: { budgetCycleId: budgetCycle2026.id, siteId: hc.site.id, costCenterId: hc.cc.id, jobTitle: hc.job, department: hc.dept, employmentType: EmploymentType.full_time, headcount: hc.hc, periodMonth: 1, basicSalary: hc.basic, allowances: hc.allow, socialInsurance: hc.ins, totalCost: (hc.basic + hc.allow + hc.ins) * hc.hc } }),
      `Headcount ${hc.job}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 18. Promotions
  // ══════════════════════════════════════════════════════════
  console.log('\n── Promotions ──');
  const promoDefs = [
    { name: 'Ramadan ERP Bundle 2026', productId: prodERP.id, discountPct: 20, startDate: new Date('2026-03-01'), endDate: new Date('2026-03-31'), budget: 30000 },
    { name: 'PMS Annual Plan Discount', productId: prodPMS.id, discountPct: 25, startDate: new Date('2026-01-01'), endDate: new Date('2026-01-31'), budget: 15000 },
    { name: 'Website Launch Offer', productId: prodWeb.id, discountPct: 15, startDate: new Date('2026-02-01'), endDate: new Date('2026-02-28'), budget: 10000 },
    { name: 'Q3 Juice Promo 2025', productId: prodJuice.id, discountPct: 10, startDate: new Date('2025-07-01'), endDate: new Date('2025-09-30'), budget: 12000 },
  ];
  for (const p of promoDefs) {
    await findOrCreate(
      () => prisma.promotion.findFirst({ where: { companyId: company.id, name: p.name } }),
      () => prisma.promotion.create({ data: { companyId: company.id, name: p.name, productId: p.productId, discountPct: p.discountPct, startDate: p.startDate, endDate: p.endDate, budgetAmt: p.budget, createdBy: adminUser.id } }),
      `Promo ${p.name}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 19. Notification Rules
  // ══════════════════════════════════════════════════════════
  console.log('\n── Notification Rules ──');
  const notifRuleDefs = [
    { ruleName: 'Revenue Variance >10%', triggerType: TriggerType.variance_pct, thresholdValue: 10, accountId: accSalesRevOrig.id },
    { ruleName: 'COGS Overspend Alert', triggerType: TriggerType.variance_pct, thresholdValue: 8, accountId: accCOGS.id },
    { ruleName: 'Import Failure', triggerType: TriggerType.import_failed, thresholdValue: null, accountId: null },
    { ruleName: 'Budget Approval Pending', triggerType: TriggerType.budget_approval, thresholdValue: null, accountId: null },
    { ruleName: 'Forecast Deviation >15%', triggerType: TriggerType.variance_pct, thresholdValue: 15, accountId: accSales.id },
  ];
  for (const r of notifRuleDefs) {
    await findOrCreate(
      () => prisma.notificationRule.findFirst({ where: { companyId: company.id, ruleName: r.ruleName } }),
      () => prisma.notificationRule.create({ data: { companyId: company.id, ruleName: r.ruleName, triggerType: r.triggerType, thresholdValue: r.thresholdValue, accountId: r.accountId, channel: 'system', createdBy: adminUser.id } }),
      `NotifRule ${r.ruleName}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  // 20. Approval Workflows
  // ══════════════════════════════════════════════════════════
  console.log('\n── Approvals ──');
  const approvDefs = [
    { entityType: 'budget', entityId: budget2026.id, requestedBy: fpnaUser.id, status: ApprovalStatus.approved, approvedBy: cfoUser.id, comments: 'FY2026 budget reviewed and approved' },
    { entityType: 'forecast', entityId: BigInt(1), requestedBy: analystUser.id, status: ApprovalStatus.approved, approvedBy: fpnaUser.id, comments: 'Q1 2026 forecast approved' },
    { entityType: 'forecast', entityId: BigInt(2), requestedBy: analystUser.id, status: ApprovalStatus.pending, approvedBy: null, comments: 'Pending CFO review' },
    { entityType: 'budget', entityId: BigInt(3), requestedBy: fpnaUser.id, status: ApprovalStatus.rejected, approvedBy: cfoUser.id, comments: 'Marketing budget too high, revise' },
  ];
  for (const a of approvDefs) {
    const existing = await prisma.approval.findFirst({ where: { tenantId: tenant.id, entityType: a.entityType, entityId: a.entityId } });
    if (!existing) {
      await prisma.approval.create({
        data: {
          tenantId: tenant.id,
          entityType: a.entityType,
          entityId: a.entityId,
          requestedBy: a.requestedBy,
          status: a.status,
          approvedBy: a.approvedBy,
          approvedAt: a.status !== ApprovalStatus.pending ? new Date() : null,
          comments: a.comments,
        },
      });
      console.log(`  ✅ Created: Approval ${a.entityType} status=${a.status}`);
    } else {
      console.log(`  ↩  Already exists: Approval ${a.entityType}`);
    }
  }

  // ══════════════════════════════════════════════════════════
  // 21. BOM Recipes for new products
  // ══════════════════════════════════════════════════════════
  console.log('\n── BOM Recipes ──');
  const bomDefs = [
    {
      productId: prodERP.id,
      version: 'v1', outputQty: 1, wastagePct: 0, laborCost: 500, overheadCost: 200,
      lines: [
        { materialId: mat001.id, qtyPerOutput: 1, unitCost: 500 },
        { materialId: mat002.id, qtyPerOutput: 1, unitCost: 300 },
      ],
    },
    {
      productId: prodPMS.id,
      version: 'v1', outputQty: 1, wastagePct: 0, laborCost: 120, overheadCost: 80,
      lines: [
        { materialId: mat002.id, qtyPerOutput: 0.5, unitCost: 300 },
        { materialId: mat003.id, qtyPerOutput: 1, unitCost: 200 },
      ],
    },
    {
      productId: prodWeb.id,
      version: 'v1', outputQty: 1, wastagePct: 0, laborCost: 600, overheadCost: 300,
      lines: [
        { materialId: mat001.id, qtyPerOutput: 0.5, unitCost: 500 },
        { materialId: mat003.id, qtyPerOutput: 1, unitCost: 200 },
      ],
    },
  ];
  for (const bom of bomDefs) {
    const prod = allProducts.find(p => p.id === bom.productId);
    await findOrCreate(
      () => prisma.bomRecipe.findFirst({ where: { companyId: company.id, productId: bom.productId } }),
      async () => {
        const recipe = await prisma.bomRecipe.create({ data: { companyId: company.id, productId: bom.productId, version: bom.version, outputQty: bom.outputQty, wastagePct: bom.wastagePct, laborCost: bom.laborCost, overheadCost: bom.overheadCost, isActive: true } });
        await prisma.bomLine.createMany({ data: bom.lines.map(l => ({ bomId: recipe.id, ...l })) });
        return recipe;
      },
      `BOM for ${prod?.name}`,
    );
  }

  // ══════════════════════════════════════════════════════════
  console.log('\n════════════════════════════════════════');
  console.log('🎉 Extended seed completed successfully!');
  console.log('\n  Login credentials:');
  console.log('  admin@idiibi.com     / Admin@123456   (Super Admin)');
  console.log('  cfo@idiibi.com       / CFO@123456     (CFO)');
  console.log('  fpna@idiibi.com      / FPnA@123456    (FP&A Manager)');
  console.log('  analyst@idiibi.com   / Analyst@123456 (Financial Analyst)');
  console.log('\n  Company ID: 1  |  Tenant ID: 1');
  console.log('════════════════════════════════════════\n');
}

main()
  .catch(e => { console.error('❌ Extended seed failed:', e.message ?? e); process.exit(1); })
  .finally(() => prisma.$disconnect());
