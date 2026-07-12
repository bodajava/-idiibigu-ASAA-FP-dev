import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

async function main() {
  let url = process.env.DATABASE_URL!;
  if (url && url.startsWith('"') && url.endsWith('"')) {
    url = url.slice(1, -1);
  }
  const urlObj = new URL(url);
  if (!urlObj.searchParams.has('allowPublicKeyRetrieval')) {
    urlObj.searchParams.set('allowPublicKeyRetrieval', 'true');
  }
  url = urlObj.toString();
  const adapter = new PrismaMariaDb(url, { useTextProtocol: true });
  const prisma = new PrismaClient({ adapter });

  try {
    const budgets = await prisma.budgetCycle.findMany({ where: { status: 'locked' } });
    const forecasts = await prisma.forecastCycle.findMany({ where: { status: 'locked' } });
    const periodLocks = await prisma.fiscalPeriodLock.findMany({ where: { isLocked: true } });

    console.log('=== DATABASE LOCK STATE ===');
    console.log('Locked Budget Cycles:', budgets.map(b => ({ id: b.id.toString(), name: b.name, status: b.status, year: b.fiscalYear })));
    console.log('Locked Forecast Cycles:', forecasts.map(f => ({ id: f.id.toString(), name: f.name, status: f.status, year: f.fiscalYear })));
    console.log('Period Locks:', periodLocks.map(p => ({ id: p.id.toString(), year: p.fiscalYear, month: p.periodMonth, isLocked: p.isLocked })));
  } catch (err) {
    console.error('Error running check-locks:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
