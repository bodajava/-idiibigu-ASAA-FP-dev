import { Response } from 'express';
import { toCsv, sendCsv } from '../src/common/utils/csv.util';

function header(csv: string): string {
  return csv.replace(/^\uFEFF/, '').split('\r\n')[0];
}

describe('Export Regression — caps, nested JSON, BOM', () => {

  // ─── BOM presence ───────────────────────────────────────────────

  it('BOM prefix for empty data', () => {
    expect(toCsv([]).charCodeAt(0)).toBe(0xFEFF);
  });

  it('BOM prefix for data with rows', () => {
    const csv = toCsv([{ id: '1', name: 'test' }]);
    expect(csv.charCodeAt(0)).toBe(0xFEFF);
    expect(csv).toContain('\r\n');
  });

  // ─── No nested JSON when explicit columns ───────────────────────

  it('excludes nested objects when columns specified', () => {
    const rows = [
      { id: '1', name: 'Cycle 1', budgetLines: [{ amount: 100 }], extra: { deep: true } },
    ];
    const csv = toCsv(rows, ['id', 'name']);
    const h = header(csv);
    expect(h).not.toContain('budgetLines');
    expect(h).not.toContain('extra');
    expect(h).toBe('id,name');
    const dataLine = csv.split('\r\n')[1];
    expect(dataLine).toBe('1,Cycle 1');
  });

  it('includes nested JSON when no columns specified, with quote escaping', () => {
    const csv = toCsv([{ id: '1', name: 'Cycle 1', budgetLines: [{ amount: 100 }] }]);
    const h = header(csv);
    expect(h).toContain('budgetLines');
    // JSON string is quote-escaped per CSV spec
    expect(csv).toContain('""amount"":100');
  });

  it('budgets columns exclude budgetLines', () => {
    const safeCols = ['id', 'companyId', 'name', 'fiscalYear', 'periodType', 'version', 'status', 'createdBy', 'approvedBy', 'approvedAt', 'createdAt', 'updatedAt'];
    const csv = toCsv([{ id: '1', companyId: '1', name: 'B1', fiscalYear: '2026', periodType: 'monthly', version: 'v1', status: 'active', createdBy: '1', approvedBy: null, approvedAt: null, createdAt: new Date(), updatedAt: new Date(), budgetLines: [] }], safeCols);
    const h = header(csv);
    expect(h).not.toContain('budgetLines');
    expect(h).toContain('id');
    expect(h).toContain('name');
    expect(h).toContain('fiscalYear');
  });

  it('forecasts columns exclude forecastLines', () => {
    const safeCols = ['id', 'companyId', 'scenarioId', 'name', 'fiscalYear', 'basePeriod', 'method', 'status', 'createdBy', 'approvedBy', 'approvedAt', 'createdAt', 'updatedAt'];
    const csv = toCsv([{ id: '1', companyId: '1', scenarioId: '1', name: 'F1', fiscalYear: '2026', basePeriod: '2026-01', method: 'linear', status: 'active', createdBy: '1', approvedBy: null, approvedAt: null, createdAt: new Date(), updatedAt: new Date(), forecastLines: [] }], safeCols);
    const h = header(csv);
    expect(h).not.toContain('forecastLines');
    expect(h).toContain('id');
    expect(h).toContain('name');
    expect(h).toContain('fiscalYear');
  });

  it('audit-logs columns exclude oldValues/newValues', () => {
    const safeCols = ['id', 'tenantId', 'userId', 'entityType', 'entityId', 'action', 'ipAddress', 'userAgent', 'createdAt'];
    const csv = toCsv([{ id: '1', tenantId: '1', userId: '1', entityType: 'budget', entityId: '1', action: 'create', ipAddress: '127.0.0.1', userAgent: 'test', createdAt: new Date(), oldValues: {}, newValues: {} }], safeCols);
    const h = header(csv);
    expect(h).not.toContain('oldValues');
    expect(h).not.toContain('newValues');
    expect(h).toContain('entityType');
  });

  // ─── RFC 4180 compliance ───────────────────────────────────────

  it('quotes cells containing commas', () => {
    expect(toCsv([{ note: 'hello, world' }])).toContain('"hello, world"');
  });

  it('escapes double-quotes', () => {
    expect(toCsv([{ note: 'say "hi"' }])).toContain('"say ""hi"""');
  });

  it('uses CRLF line endings', () => {
    expect(toCsv([{ a: '1' }, { a: '2' }])).toContain('\r\n');
  });

  // ─── Large data handling (100K limit) ──────────────────────────

  it('handles 1000 rows quickly', () => {
    const rows = Array.from({ length: 1000 }, (_, i) => ({ id: String(i + 1), name: `Row ${i + 1}`, value: Math.random() * 1000 }));
    const start = Date.now();
    const csv = toCsv(rows);
    expect(Date.now() - start).toBeLessThan(1000);
    expect(csv.split('\n').length).toBeGreaterThan(1000);
  });

  it('handles 100_000 rows (export cap) within reasonable time', () => {
    const rows = Array.from({ length: 100_000 }, (_, i) => ({ id: String(i + 1), name: `Row ${i + 1}`, value: (Math.random() * 10000).toFixed(2) }));
    const start = Date.now();
    const csv = toCsv(rows, ['id', 'name', 'value']);
    const elapsed = Date.now() - start;
    expect(csv.split('\n').length).toBeGreaterThan(90_000);
    console.log(`100K rows CSV generated in ${elapsed}ms, size: ${(csv.length / 1024 / 1024).toFixed(2)}MB`);
    expect(elapsed).toBeLessThan(5000);
  });

  // ─── sendCsv ───────────────────────────────────────────────────

  it('sendCsv sets Content-Type and Content-Disposition', () => {
    const headers: Record<string, string> = {};
    const sent: Buffer[] = [];
    const mockRes = {
      setHeader(k: string, v: string) { headers[k] = v; },
      send(b: Buffer) { sent.push(b); },
    } as unknown as Response;

    sendCsv(mockRes, 'test-export.csv', [{ id: '1' }]);
    expect(headers['Content-Type']).toBe('text/csv; charset=utf-8');
    expect(headers['Content-Disposition']).toContain('test-export.csv');
    expect(sent.length).toBe(1);
    expect(sent[0].toString('utf-8').charCodeAt(0)).toBe(0xFEFF);
  });
});
