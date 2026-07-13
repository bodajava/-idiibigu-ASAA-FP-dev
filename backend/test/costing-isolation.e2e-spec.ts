import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { json, urlencoded } from 'express';
import { PrismaService } from '../src/prisma.service';

describe('Costing and Commercial Isolation/CRUD (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ extended: true, limit: '50mb' }));
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    prisma = app.get(PrismaService);

    // Clean up to ensure test isolation
    await prisma.customer.deleteMany({
      where: {
        OR: [
          { code: { in: ['CUST-SECT-01', 'CUST-SECT-02'] } },
          { sector: { code: { in: ['TEST-SECTOR-A', 'TEST-SECTOR-B'] } } }
        ]
      },
    });
    await prisma.customerSector.deleteMany({
      where: { code: { in: ['TEST-SECTOR-A', 'TEST-SECTOR-B'] } },
    });

    // Login to get token
    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@idiibi.com', password: 'Admin@123456' });

    authToken = loginRes.body.accessToken;
  }, 120_000);

  afterAll(async () => {
    const prismaService = app.get(PrismaService);
    await prismaService.$disconnect();
    await app.close();
  });

  const h = (companyId = '1') => ({
    Authorization: `Bearer ${authToken}`,
    'x-company-id': companyId,
    'x-tenant-id': '1',
  });

  describe('Customer Sector Isolation and CRUD', () => {
    let sectorId: string;

    it('should create a customer sector', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/customer-sectors')
        .set(h('1'))
        .send({
          code: 'TEST-SECTOR-A',
          name: 'Test Sector A',
          description: 'Sector for Company 1',
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      sectorId = res.body.id.toString();
    });

    it('should list sectors only for the requested company', async () => {
      // List for Company 1
      const resA = await request(app.getHttpServer())
        .get('/api/customer-sectors?limit=100')
        .set(h('1'));
      expect(resA.status).toBe(200);
      const dataA = resA.body.data ?? resA.body;
      expect(dataA.some((s: any) => s.id.toString() === sectorId)).toBe(true);

      // List for Company 2 (isolation check)
      const resB = await request(app.getHttpServer())
        .get('/api/customer-sectors?limit=100')
        .set(h('2'));
      expect(resB.status).toBe(200);
      const dataB = resB.body.data ?? resB.body;
      expect(dataB.some((s: any) => s.id.toString() === sectorId)).toBe(false);
    });

    it('should prevent deleting sector if active customers are assigned', async () => {
      // Create customer in sector
      const cust = await request(app.getHttpServer())
        .post('/api/customers')
        .set(h('1'))
        .send({
          code: 'CUST-SECT-01',
          name: 'Customer assigned to sector',
          sectorId,
        });
      expect(cust.status).toBe(201);

      // Try delete sector
      const del = await request(app.getHttpServer())
        .delete(`/api/customer-sectors/${sectorId}`)
        .set(h('1'));
      expect(del.status).toBe(400); // Bad Request because of assigned customer

      // Cleanup customer
      await request(app.getHttpServer())
        .delete(`/api/customers/${cust.body.id}`)
        .set(h('1'));
    });

    it('should soft delete customer sector and exclude from subsequent searches', async () => {
      const del = await request(app.getHttpServer())
        .delete(`/api/customer-sectors/${sectorId}`)
        .set(h('1'));
      expect(del.status).toBe(200);

      // List should not contain deleted sector
      const res = await request(app.getHttpServer())
        .get('/api/customer-sectors?limit=100')
        .set(h('1'));
      const data = res.body.data ?? res.body;
      expect(data.some((s: any) => s.id.toString() === sectorId)).toBe(false);
    });
  });

  describe('Customer Price List CRUD', () => {
    let customerId: string;
    let productId: string;
    let priceListId: string;

    beforeAll(async () => {
      // Create a test customer and test product
      const cust = await prisma.customer.create({
        data: {
          companyId: 1,
          code: 'CUST-PRICE-TEST',
          name: 'Customer for Pricing Test',
        },
      });
      customerId = cust.id.toString();

      const prod = await prisma.product.create({
        data: {
          companyId: 1,
          sku: 'PROD-PRICE-TEST',
          name: 'Product for Pricing Test',
        },
      });
      productId = prod.id.toString();
    });

    afterAll(async () => {
      await prisma.customer.deleteMany({ where: { code: 'CUST-PRICE-TEST' } });
      await prisma.product.deleteMany({ where: { sku: 'PROD-PRICE-TEST' } });
    });

    it('should create a price list with nested lines and monthly prices', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/customer-price-lists')
        .set(h('1'))
        .send({
          name: 'Summer Promo 2026',
          customerId,
          fiscalYear: 2026,
          currencyCode: 'USD',
          notes: 'Test price list notes',
          lines: [
            {
              productId,
              monthlyPrices: [
                { periodMonth: 6, unitPrice: 45.5, notes: 'June Promo' },
                { periodMonth: 7, unitPrice: 42.0, notes: 'July Promo' },
              ],
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      priceListId = res.body.id.toString();

      // Check lines & monthly prices were saved correctly
      expect(res.body.lines).toBeDefined();
      expect(res.body.lines.length).toBe(1);
      expect(res.body.lines[0].productId.toString()).toBe(productId);
      expect(res.body.lines[0].monthlyPrices.length).toBe(2);
      expect(Number(res.body.lines[0].monthlyPrices[0].unitPrice)).toBe(45.5);
    });

    it('should list price lists under company and respect isolation', async () => {
      const resA = await request(app.getHttpServer())
        .get('/api/customer-price-lists?limit=100')
        .set(h('1'));
      expect(resA.status).toBe(200);
      const dataA = resA.body.data ?? resA.body;
      expect(dataA.some((p: any) => p.id.toString() === priceListId)).toBe(true);

      const resB = await request(app.getHttpServer())
        .get('/api/customer-price-lists?limit=100')
        .set(h('2'));
      expect(resB.status).toBe(200);
      const dataB = resB.body.data ?? resB.body;
      expect(dataB.some((p: any) => p.id.toString() === priceListId)).toBe(false);
    });

    it('should soft delete price list', async () => {
      const del = await request(app.getHttpServer())
        .delete(`/api/customer-price-lists/${priceListId}`)
        .set(h('1'));
      expect(del.status).toBe(200);

      const res = await request(app.getHttpServer())
        .get('/api/customer-price-lists?limit=100')
        .set(h('1'));
      const data = res.body.data ?? res.body;
      expect(data.some((p: any) => p.id.toString() === priceListId)).toBe(false);
    });
  });
});
