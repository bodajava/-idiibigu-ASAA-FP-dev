/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { FiscalLockService } from '../common/services/fiscal-lock.service';
import { Prisma } from '@prisma/client';
import * as XLSX from 'xlsx';
import { parse as csvParse } from 'csv-parse/sync';
import { SimpleCache } from '../common/utils/cache.util';
import {
  detectFileType,
  detectFileTypeFromBuffer,
  FileTypeMismatchError,
} from '../common/utils/file-type-detection.util';
import {
  getDefinition,
  resolveModuleKey,
  type ImportDefinition,
  type ImportColumnDef,
  type FkLookupDef,
} from './import-definitions';

type RowData = any;
type PrismaTx = Omit<
  PrismaService,
  | '$connect'
  | '$disconnect'
  | '$on'
  | '$transaction'
  | '$use'
  | '$extends'
  | 'onModuleInit'
  | 'onModuleDestroy'
>;

export interface MissingDataItem {
  type: string;
  value: string;
  row: number;
  column: string;
  howToFix: string;
}

export interface ImportErrorResponse {
  success: false;
  errorType: string;
  title: string;
  message: string;
  steps: string[];
  missingData: MissingDataItem[];
  actions: string[];
}

export interface RowPreviewResult {
  index: number;
  data: Record<string, any>;
  isValid: boolean;
  errors: string[];
}

export interface PreviewSummary {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  skippedRows: number;
  warnings: string[];
  errors: string[];
}

export interface PreviewResponse {
  summary: PreviewSummary;
  rows: RowPreviewResult[];
}

export interface ImportCommitResult {
  expectedRows: number;
  insertedRows: number;
  updatedRows: number;
  skippedRows: number;
  failedRows: number;
  dbVerified: boolean;
  beforeCount: number;
  afterCount: number;
}

const SUPPORTED_EXTENSIONS = /\.(csv|xlsx|xls)$/i;
const UNSUPPORTED_EXTENSIONS = /\.(numbers)$/i;

@Injectable()
export class ImportsService {
  private readonly logger = new Logger(ImportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly fiscalLockService: FiscalLockService,
  ) {}

  /* ─── Resolve module key with backward compat ──────────────────────── */

  private resolve(mod: string): string | undefined {
    return resolveModuleKey(mod) ?? (getDefinition(mod) ? mod : undefined);
  }

  /* ─── Date parsing (Excel serial + string) ─────────────────────────── */

  private parseDateValue(value: unknown): Date | null {
    if (value == null || value === '') return null;

    const num = Number(value);
    if (!isNaN(num) && Number.isInteger(num) && num > 40000 && num < 200000) {
      const adjusted = num >= 61 ? num - 2 : num - 1;
      const date = new Date(Date.UTC(1899, 11, 30));
      date.setUTCDate(date.getUTCDate() + adjusted);
      if (!isNaN(date.getTime())) return date;
    }

    const d = new Date(String(value));
    if (!isNaN(d.getTime())) return d;

    return null;
  }

  /* ─── Normalize row keys via definition column aliases ─────────────── */

  private normalizeKeys(row: RowData, module?: string): RowData {
    const normalized: RowData = {};
    for (const key of Object.keys(row)) {
      const cleanKey = key
        .replace(/\s+/g, '')
        .replace(/_+/g, '')
        .replace(/-+/g, '')
        .toLowerCase();
      normalized[cleanKey] = row[key];
    }

    if (module) {
      const resolved = this.resolve(module);
      if (resolved) {
        const def = getDefinition(resolved);
        if (def) {
          const aliasToField = new Map<string, string>();
          for (const col of def.columns) {
            aliasToField.set(col.field.toLowerCase(), col.field);
            aliasToField.set(col.display.toLowerCase().replace(/[\s_-]+/g, ''), col.field);
            for (const alias of col.aliases || []) {
              const clean = alias.toLowerCase().replace(/[\s_-]+/g, '');
              aliasToField.set(clean, col.field);
            }
          }

          for (const [key, value] of Object.entries(normalized)) {
            const field = aliasToField.get(key.toLowerCase());
            if (field && field !== key) {
              normalized[field] = value;
            }
          }
        }
      }
    }

    return normalized;
  }

  /* ─── Generic FK Resolution ────────────────────────────────────────── */

  private async resolveFKColumn(
    fk: FkLookupDef,
    value: string,
    companyId: bigint,
    errors: string[],
    rowNum?: number,
  ): Promise<bigint | null> {
    // Normalize value: convert to string, replace unicode spaces with standard space, and trim.
    const trimmed = String(value)
      .replace(/[\s\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+/g, ' ')
      .trim();
    if (!trimmed) return null;

    const prismaModel = (this.prisma as any)[fk.model] as any;
    if (!prismaModel?.findFirst) return null;

    // Check if the model has a deletedAt column by checking its properties/schema or using a dynamic check.
    // Since we don't have metadata easily accessible, we check if fk.model is one of the soft-deletable models,
    // or we can dynamically build conditions. To be safe, we check if 'deletedAt' is in the prisma model delegate or
    // we simply inspect if the model is customerSector, sectorMonthlyDiscount, customerMonthlyDiscount, customerPriceList, customer, product, supplier, material, unit.
    const softDeletableModels = [
      'customer', 'product', 'customerSector', 'customerMonthlyDiscount', 'sectorMonthlyDiscount', 
      'customerPriceList', 'supplier', 'material', 'unit'
    ];
    const isSoftDeletable = softDeletableModels.includes(fk.model);

    const orConditions = fk.lookupFields.map((f) => {
      const cond: any = { [f]: trimmed, companyId };
      if (isSoftDeletable) {
        cond.deletedAt = null;
      }
      if (fk.model === 'customer' || fk.model === 'product') {
        cond.isActive = true;
      }
      return cond;
    });

    const record = await prismaModel.findFirst({
      where: orConditions.length > 1 ? { OR: orConditions } : orConditions[0],
      select: { id: true },
    });

    if (record) return record.id;

    const rowInfo = rowNum ? ` (row ${rowNum})` : '';
    errors.push(
      `${fk.label} "${value}" was not found${rowInfo}. Please import ${fk.label}s first.`,
    );
    return null;
  }

  /* ─── Resolve Transaction References ───────────────────────────────── */

  private async resolveTransactionReferences(
    row: RowData,
    module: string,
    companyId: bigint,
    errors: string[],
    rowNum: number,
  ): Promise<RowData> {
    const resolved = { ...row };
    const resolvedMod = this.resolve(module);
    if (!resolvedMod) return resolved;

    const def = getDefinition(resolvedMod);
    if (!def) return resolved;

    for (const col of def.columns) {
      if (!col.fkLookup) continue;
      const raw = row[col.field];
      if (raw == null || raw === '') continue;

      const fkId = await this.resolveFKColumn(
        col.fkLookup,
        String(raw),
        companyId,
        errors,
        rowNum,
      );
      if (fkId !== null) {
        resolved[col.fkLookup.assignField] = fkId;
      }
    }

    return resolved;
  }

  /* ─── Month parsing ────────────────────────────────────────────────── */

  private parseMonthValue(value: string | number): number | null {
    if (value === null || value === undefined || value === '') return null;

    if (typeof value === 'number') {
      return value >= 1 && value <= 12 ? value : null;
    }

    const strVal = String(value).trim().toLowerCase();

    const arabicMonths: Record<string, number> = {
      يناير: 1, فبراير: 2, مارس: 3, أبريل: 4, مايو: 5, يونيو: 6,
      يوليو: 7, أغسطس: 8, سبتمبر: 9, أكتوبر: 10, نوفمبر: 11, ديسمبر: 12,
    };
    if (arabicMonths[strVal]) return arabicMonths[strVal];

    const monthMap: Record<string, number> = {
      jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
      apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
      aug: 8, august: 8, sep: 9, september: 9, oct: 10, october: 10,
      nov: 11, november: 11, dec: 12, december: 12,
    };
    if (monthMap[strVal]) return monthMap[strVal];

    if (/^Q[1-4]$/i.test(strVal)) {
      const q = parseInt(strVal[1], 10);
      return (q - 1) * 3 + 1;
    }

    const num = parseInt(strVal, 10);
    if (!isNaN(num) && num >= 1 && num <= 12) return num;

    return null;
  }

  /* ─── Preview ──────────────────────────────────────────────────────── */

  async preview(
    module: string,
    fileContent: string,
    fileName: string,
    companyId: bigint,
    tenantId: bigint,
    userRole: string = '',
  ): Promise<PreviewResponse> {
    const lowerName = fileName.toLowerCase();
    if (UNSUPPORTED_EXTENSIONS.test(lowerName)) {
      throw new BadRequestException(
        'Apple Numbers files (.numbers) are not supported. Please export your spreadsheet as CSV or Excel (.xlsx) before uploading.',
      );
    }
    if (!SUPPORTED_EXTENSIONS.test(lowerName)) {
      throw new BadRequestException(
        'This file type is not supported. Please upload a CSV (.csv) or Excel (.xlsx, .xls) file.',
      );
    }

    let rawRows: RowData[] = [];
    let detectedFileType: 'csv' | 'xlsx' | 'xls' = 'csv';

    try {
      const buffer = Buffer.from(fileContent, 'base64');

      if (buffer.length === 0) {
        throw new BadRequestException(
          'The uploaded file is empty. Please add data before importing.',
        );
      }

      const typeResult = detectFileType(buffer, fileName);
      detectedFileType = typeResult.detectedType;

      if (typeResult.mismatch) {
        throw new FileTypeMismatchError(
          lowerName.split('.').pop() || 'unknown',
          typeResult.detectedType,
        );
      }

      if (detectedFileType === 'csv') {
        rawRows = this.parseCsvSafe(buffer);
      } else {
        rawRows = this.parseExcelSafe(buffer, detectedFileType);
      }
    } catch (err: unknown) {
      if (err instanceof BadRequestException) throw err;
      if (err instanceof FileTypeMismatchError) {
        throw new BadRequestException(err.message);
      }
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('Invalid Opening Quote') || message.includes('PK')) {
        throw new BadRequestException(
          'The uploaded file format does not match its extension. ' +
            'The file appears to be an Excel workbook saved with a .csv extension. ' +
            'Please rename it with the correct .xlsx extension.',
        );
      }
      throw new BadRequestException(
        'The uploaded file could not be parsed. ' +
          'Please ensure the file is not corrupted and is in CSV or Excel format.',
      );
    }

    if (rawRows.length === 0) {
      throw new BadRequestException(
        'This template contains no data rows. Please fill it before importing. | هذا القالب لا يحتوي على أي بيانات. يرجى تعبئته قبل الاستيراد.',
      );
    }

    // Collect fiscal year-month pairs from parsed rows
    const fySet = new Set<number>();
    const fyMonthPairs = new Set<string>();
    for (const row of rawRows) {
      const fy = Number(row.fiscalYear || row.fiscalyear);
      if (!isNaN(fy) && fy > 0) fySet.add(fy);
      const pm = Number(row.periodMonth || row.periodmonth || row.period_month);
      if (!isNaN(fy) && fy > 0 && !isNaN(pm) && pm >= 1 && pm <= 12) {
        fyMonthPairs.add(`${fy}-${pm}`);
      }
    }

    // Query locks for detected fiscal years
    const lockedPairs = new Set<string>();
    if (fySet.size > 0) {
      const locks = await this.prisma.fiscalPeriodLock.findMany({
        where: { companyId, fiscalYear: { in: Array.from(fySet) }, isLocked: true },
        select: { fiscalYear: true, periodMonth: true },
      });
      for (const l of locks) {
        if (l.periodMonth != null) {
          lockedPairs.add(`${l.fiscalYear}-${l.periodMonth}`);
        } else {
          lockedPairs.add(`${l.fiscalYear}-*`);
        }
      }
    }

    const results: RowPreviewResult[] = [];
    const allWarnings: string[] = [];
    const allErrors: string[] = [];

    if (lockedPairs.size > 0) {
      allWarnings.push(`Fiscal period lock detected — some rows belong to locked periods and will be rejected.`);
    }

    const mod = this.resolve(module) ?? module;
    for (let i = 0; i < rawRows.length; i++) {
      const rawRow = rawRows[i];
      const normalized = this.normalizeKeys(rawRow, mod);
      const errors: string[] = [];

      const resolved = await this.resolveTransactionReferences(
        normalized,
        mod,
        companyId,
        errors,
        i + 1,
      );

      await this.validateRow(mod, resolved, companyId, tenantId, errors);

      // Check if row belongs to a locked fiscal period
      const rowFy = Number(resolved.fiscalYear || resolved.fiscalyear);
      const rowPm = Number(resolved.periodMonth || resolved.periodmonth || resolved.period_month);
      if (!isNaN(rowFy) && rowFy > 0) {
        const fullYearLock = lockedPairs.has(`${rowFy}-*`);
        const specificLock = !isNaN(rowPm) && rowPm >= 1 && rowPm <= 12 && lockedPairs.has(`${rowFy}-${rowPm}`);
        if (fullYearLock || specificLock) {
          errors.push(`Row belongs to a locked fiscal period (FY${rowFy}${!isNaN(rowPm) && rowPm >= 1 && rowPm <= 12 ? `/M${rowPm}` : ''}). This period is locked and cannot be modified.`);
        }
      }

      if (errors.length > 0) {
        allErrors.push(...errors.map((e) => `Row ${i + 1}: ${e}`));
      }

      results.push({
        index: i + 1,
        data: rawRow,
        isValid: errors.length === 0,
        errors,
      });
    }

    const summary: PreviewSummary = {
      totalRows: rawRows.length,
      validRows: results.filter((r) => r.isValid).length,
      invalidRows: results.filter((r) => !r.isValid).length,
      skippedRows: 0,
      warnings: allWarnings,
      errors: allErrors,
    };

    return { summary, rows: results };
  }

  /* ─── CSV / Excel Parsers ──────────────────────────────────────────── */

  private parseCsvSafe(buffer: Buffer): RowData[] {
    try {
      return csvParse(buffer.toString('utf-8'), {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('Invalid Opening Quote')) {
        throw new BadRequestException(
          'The uploaded file format does not match its extension. ' +
            'This file appears to be an Excel workbook (.xlsx) saved with a .csv extension. ' +
            'Please rename it with the correct .xlsx extension and upload again.',
        );
      }
      throw new BadRequestException(
        'The CSV file could not be parsed. Please ensure it uses proper CSV formatting with comma-separated values.',
      );
    }
  }

  private parseExcelSafe(buffer: Buffer, fileType: 'xlsx' | 'xls'): RowData[] {
    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        throw new BadRequestException(
          'The Excel workbook contains no sheets. Please ensure the file is not empty.',
        );
      }
      const sheet = workbook.Sheets[sheetName];
      return XLSX.utils.sheet_to_json(sheet);
    } catch (err: unknown) {
      if (err instanceof BadRequestException) throw err;
      throw new BadRequestException(
        `The ${fileType === 'xlsx' ? 'Excel' : 'Excel 97-2003'} file could not be parsed. ` +
          'Please ensure the file is not corrupted.',
      );
    }
  }

  parseExcelAllSheets(
    buffer: Buffer,
  ): { sheetName: string; rows: RowData[] }[] {
    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      return workbook.SheetNames.map((name) => {
        const sheet = workbook.Sheets[name];
        return {
          sheetName: name,
          rows: XLSX.utils.sheet_to_json(sheet),
        };
      });
    } catch {
      return [];
    }
  }

  /* ─── Validate Row (data-driven from definition) ───────────────────── */

  private async validateRow(
    module: string,
    row: RowData,
    companyId: bigint,
    tenantId: bigint,
    errors: string[],
  ): Promise<void> {
    const mod = this.resolve(module) ?? module;
    const def = getDefinition(mod);
    if (!def) {
      errors.push(`Unknown module: ${module}`);
      return;
    }

    for (const col of def.columns) {
      const val = row[col.field];

      if (col.required && (val === undefined || val === null || val === '')) {
        errors.push(`${col.display} is required.`);
        continue;
      }

      if (val === undefined || val === null || val === '') continue;

      if (col.type === 'number') {
        if (col.field === 'periodMonth' || col.field === 'period_month' || col.display.toLowerCase().includes('month')) {
          const parsed = this.parseMonthValue(val as string | number);
          if (parsed === null) {
            errors.push(`${col.display} must be a valid month (1–12, Jan, January, Q1–Q4, or Arabic month name).`);
          }
        } else {
          const num = Number(val);
          if (isNaN(num)) {
            errors.push(`${col.display} must be a number.`);
          }
        }
      }

      if (col.type === 'date') {
        const parsed = this.parseDateValue(val);
        if (!parsed) {
          errors.push(`${col.display} must be a valid date.`);
        }
      }

      if (col.type === 'enum' && col.allowedValues && col.allowedValues.length > 0) {
        const strVal = String(val).trim().toLowerCase();
        const allowedLower = col.allowedValues.map((a) => a.toLowerCase());
        if (!allowedLower.includes(strVal)) {
          errors.push(
            `${col.display} must be one of: ${col.allowedValues.join(', ')}.`,
          );
        }
      }

      // FK validation: resolveTransactionReferences already attempted lookup.
      // If assignField is still empty here it means resolution failed and the
      // error was already pushed there.  Do NOT call resolveFKColumn a second
      // time — that would produce duplicate error messages.
      if (col.fkLookup && !row[col.fkLookup.assignField]) {
        // Error already pushed by resolveTransactionReferences. Skip.
      }
    }

    if (mod === 'accounts') {
      if (row['code'] && companyId) {
        const exists = await this.prisma.account.findFirst({
          where: { code: String(row['code']).trim(), companyId },
        });
        if (exists) {
          errors.push(`Account Code "${row['code']}" already exists in the company.`);
        }
      }
    }


  }

  /* ─── Get Sample CSV (headers only, no data rows) ─────────────────── */

  getSampleCSV(module: string): string {
    const mod = this.resolve(module) ?? module;
    const def = getDefinition(mod);
    if (!def) return '';

    return def.columns.map((c) => c.display).join(',');
  }

  /* ─── Generate Error CSV ───────────────────────────────────────────── */

  generateErrorCsv(
    rows: Array<{
      index: number;
      data: Record<string, unknown>;
      isValid: boolean;
      errors: string[];
    }>,
    module: string,
    type: 'errors' | 'skipped',
  ): string {
    const filtered =
      type === 'errors'
        ? rows.filter((r) => !r.isValid)
        : rows.filter((r) => r.isValid);

    if (filtered.length === 0) return '';

    const allKeys = new Set<string>();
    for (const row of filtered) {
      for (const key of Object.keys(row.data)) {
        allKeys.add(key);
      }
    }
    const columns = Array.from(allKeys);

    const header = ['Row', ...columns, 'Errors'].join(',');
    const lines = filtered.map((row) => {
      const values = columns.map((col) => {
        const val = row.data[col];
        if (val == null) return '';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      });
      return [row.index, ...values, row.errors.join('; ')].join(',');
    });

    return [header, ...lines].join('\n');
  }

  /* ─── Commit ───────────────────────────────────────────────────────── */

  async commit(
    module: string,
    rows: RowData[],
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    userRole: string = '',
  ): Promise<ImportCommitResult> {
    const mod = this.resolve(module) ?? module;

    const def = getDefinition(mod);
    if (!def) {
      throw new BadRequestException(`Unknown module: ${module}`);
    }

    const validRows: RowData[] = [];
    let failCount = 0;

    for (let i = 0; i < rows.length; i++) {
      const rawRow = rows[i];
      const normalized = this.normalizeKeys(rawRow, mod);
      const errors: string[] = [];
      const resolved = await this.resolveTransactionReferences(
        normalized,
        mod,
        companyId,
        errors,
        i + 1,
      );
      await this.validateRow(mod, resolved, companyId, tenantId, errors);
      if (errors.length === 0) {
        validRows.push(resolved);
      } else {
        failCount++;
      }
    }

    const expectedRows = validRows.length;
    if (expectedRows === 0) {
      return {
        expectedRows: 0,
        insertedRows: 0,
        updatedRows: 0,
        skippedRows: 0,
        failedRows: failCount,
        dbVerified: true,
        beforeCount: 0,
        afterCount: 0,
      };
    }

    // Check fiscal period lock for the fiscal years present in import rows
    const fiscalYearsInRows = new Set<number>();
    for (const row of validRows) {
      const fy = Number(row.fiscalYear || row.fiscalyear);
      if (!isNaN(fy) && fy > 0) {
        fiscalYearsInRows.add(fy);
      }
    }
    for (const fiscalYear of fiscalYearsInRows) {
      await this.fiscalLockService.ensurePeriodOpen({
        companyId, fiscalYear, userRole, action: 'IMPORT',
      });
    }

    const isUpdateOnly = def.updateOnly;

    const {
      beforeCount,
      afterCount,
      actualInserts,
      actualUpdates,
      actualSkips,
    } = await this.prisma.$transaction(async (tx) => {
      const execCount = async (): Promise<number> => {
        if (def.countQuery) {
          return eval(`tx.${def.countQuery}`);
        }
        return (tx as any)[def.prismaModel].count({ where: { companyId } }) as Promise<number>;
      };

      const before = await execCount();

      let ins = 0;
      let upd = 0;
      let skp = 0;

      for (const row of validRows) {
        const handled = await this.commitRow(mod, row, companyId, tenantId, userId, tx);
        if (handled === 'insert') ins++;
        else if (handled === 'update') upd++;
        else skp++;
      }

      const after = await execCount();

      return { beforeCount: before, afterCount: after, actualInserts: ins, actualUpdates: upd, actualSkips: skp };
    });

    let dbVerified = true;
    const netIncrease = afterCount - beforeCount;

    if (!isUpdateOnly && def.countQuery) {
      if (netIncrease !== actualInserts) {
        dbVerified = false;
        this.logger.error({
          operation: 'import-commit-verify',
          module: mod,
          companyId: companyId.toString(),
          userId: userId.toString(),
          expectedInserts: actualInserts,
          actualNetIncrease: netIncrease,
          beforeCount,
          afterCount,
          message: `DB count mismatch: expected +${actualInserts} rows, got +${netIncrease}`,
        });
      }
    }

    if (actualInserts > 0 && netIncrease === 0 && !isUpdateOnly && def.countQuery) {
      dbVerified = false;
      this.logger.error({
        operation: 'import-commit-zero-insert',
        module: mod,
        companyId: companyId.toString(),
        userId: userId.toString(),
        error: `Expected ${actualInserts} inserts but DB count did not change (before=${beforeCount}, after=${afterCount})`,
        stack: new Error().stack,
      });
      throw new InternalServerErrorException(
        `Import verification failed: expected ${actualInserts} row(s) to be inserted but the database count did not change. No data was persisted.`,
      );
    }

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'Import',
        entityId: null,
        action: 'import',
        newValues: JSON.stringify({
          module: mod,
          expectedRows,
          insertedRows: actualInserts,
          updatedRows: actualUpdates,
          skippedRows: actualSkips,
          failedRows: failCount,
          beforeCount,
          afterCount,
          dbVerified,
        }),
      },
    });

    SimpleCache.clear();

    this.logger.log({
      operation: 'import-commit',
      module: mod,
      companyId: companyId.toString(),
      userId: userId.toString(),
      expectedRows,
      insertedRows: actualInserts,
      updatedRows: actualUpdates,
      skippedRows: actualSkips,
      failedRows: failCount,
      beforeCount,
      afterCount,
      dbVerified,
    });

    return {
      expectedRows,
      insertedRows: actualInserts,
      updatedRows: actualUpdates,
      skippedRows: actualSkips,
      failedRows: failCount,
      dbVerified,
      beforeCount,
      afterCount,
    };
  }

  /* ─── Commit Single Row (dispatched by definition strategy) ────────── */

  private async commitRow(
    mod: string,
    row: RowData,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    tx: PrismaTx,
  ): Promise<'insert' | 'update' | 'skip'> {
    const def = getDefinition(mod);
    if (!def) return 'skip';

    switch (def.strategy) {
      case 'insert-child':
        return this.commitInsertChild(mod, row, companyId, tenantId, userId, tx);

      case 'update':
        return this.commitUpdate(mod, row, companyId, tx);

      case 'upsert':
        return this.commitUpsert(mod, row, companyId, tenantId, userId, tx);

      default:
        return this.commitSimpleInsert(mod, row, companyId, tenantId, userId, tx);
    }
  }

  /* ─── Simple Insert ────────────────────────────────────────────────── */

  private coerceValue(val: unknown, col: ImportColumnDef): unknown {
    if (val === undefined || val === null || val === '') return undefined;
    if (col.type === 'number') {
      const n = Number(val);
      return isNaN(n) ? undefined : n;
    }
    if (col.type === 'date') {
      return this.parseDateValue(val) ?? undefined;
    }
    if (col.type === 'boolean') {
      if (typeof val === 'boolean') return val;
      return ['true', 'yes', '1', 'active'].includes(String(val).toLowerCase().trim());
    }
    if (col.type === 'string') {
      return String(val).trim();
    }
    return val;
  }

  private async commitSimpleInsert(
    mod: string,
    row: RowData,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    tx: PrismaTx,
  ): Promise<'insert' | 'update' | 'skip'> {
    const def = getDefinition(mod)!;
    const data: Record<string, unknown> = {};

    for (const col of def.columns) {
      const field = col.prismaField ?? col.field;

      if (col.fkLookup && row[col.fkLookup.assignField]) {
        data[col.fkLookup.assignField] = row[col.fkLookup.assignField];
        continue;
      }

      const raw = row[col.field] ?? row[field];
      const coerced = this.coerceValue(raw, col);
      if (coerced !== undefined) {
        data[field] = coerced;
      } else if (col.defaultValue !== undefined) {
        data[field] = col.defaultValue;
      }
    }

    if (def.hasCompanyId) {
      data.companyId = companyId;
    }
    if (def.prismaModel === 'company') {
      data.tenantId = companyId;
    }

    try {
      await (tx as any)[def.prismaModel].create({ data });
      return 'insert';
    } catch (err: unknown) {
      this.logger.warn({ mod, row, error: String(err) });
      return 'skip';
    }
  }

  /* ─── Insert-Child Strategy (parent find-or-create + child create) ─── */

  private async commitInsertChild(
    mod: string,
    row: RowData,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    tx: PrismaTx,
  ): Promise<'insert' | 'skip'> {
    const def = getDefinition(mod)!;

    switch (def.moduleKey) {
      case 'bom-recipes': {
        // Reuse already-resolved FK IDs (never search twice)
        let productId = row.productId || row.productSkuId;
        if (!productId) {
          const product = await (tx as any).product.findFirst({
            where: { sku: String(row.productSku || row.productsku).trim(), companyId },
          });
          if (!product) return 'skip';
          productId = product.id;
        }

        let materialId = row.materialId || row.materialCodeId;
        if (!materialId) {
          const material = await (tx as any).material.findFirst({
            where: { code: String(row.materialCode || row.materialcode).trim(), companyId },
          });
          if (!material) return 'skip';
          materialId = material.id;
        }

        const version = row.version ? String(row.version).trim() : 'v1';
        let recipe = await (tx as any).bomRecipe.findFirst({
          where: { productId, version, companyId },
        });
        if (!recipe) {
          recipe = await (tx as any).bomRecipe.create({
            data: {
              companyId,
              productId,
              version,
              outputQty: Number(row.outputQty || row.outputqty || 1),
              wastagePct: Number(row.wastagePct || row.wastagepct || 0),
              laborCost: Number(row.laborCost || row.laborcost || 0),
              overheadCost: Number(row.overheadCost || row.overheadcost || 0),
            },
          });
        }
        const periodMonth = this.parseMonthValue(row.periodMonth ?? row.periodmonth);
        await (tx as any).bomLine.create({
          data: {
            bomId: recipe.id,
            materialId,
            qtyPerOutput: Number(row.qtyPerOutput || row.qtyperoutput),
            wastagePct: Number(row.bomLineWastagePct || row.bomlinewastagepct || 0),
            ...(periodMonth ? { periodMonth } : {}),
          },
        });
        return 'insert';
      }

      case 'budget-lines': {
        const accountId = row.accountId || row.accountCodeId;
        if (!accountId) return 'skip';

        const fiscalYear = Number(row.fiscalYear || row.fiscalyear);
        const cycleName = String(row.budgetCycleName || row.budgetcyclename).trim();
        let cycle = await (tx as any).budgetCycle.findFirst({
          where: { name: cycleName, fiscalYear, companyId },
        });
        if (!cycle) {
          cycle = await (tx as any).budgetCycle.create({
            data: { companyId, name: cycleName, fiscalYear, status: 'draft', createdBy: userId },
          });
        }

        const periodMonth = this.parseMonthValue(row.periodMonth ?? row.periodmonth);
        if (!periodMonth) return 'skip';

        await (tx as any).budgetLine.create({
          data: {
            budgetCycleId: cycle.id,
            accountId,
            siteId: row.siteId ?? null,
            costCenterId: row.costCenterId ?? null,
            productId: row.productId ?? null,
            materialId: row.materialId ?? null,
            customerId: row.customerId ?? null,
            periodMonth,
            quantity: Number(row.quantity || row.qty || 0),
            unitPrice: Number(row.unitPrice || row.unitprice || 0),
            amount: Number(row.amount),
            notes: row.notes ? String(row.notes).trim() : null,
          },
        });
        return 'insert';
      }

      case 'forecast-lines': {
        const accountId = row.accountId || row.accountCodeId;
        if (!accountId) return 'skip';

        const fiscalYear = Number(row.fiscalYear || row.fiscalyear);
        const cycleName = String(row.forecastCycleName || row.forecastcyclename).trim();
        let cycle = await (tx as any).forecastCycle.findFirst({
          where: { name: cycleName, fiscalYear, companyId },
        });
        if (!cycle) {
          cycle = await (tx as any).forecastCycle.create({
            data: { companyId, name: cycleName, fiscalYear, basePeriod: new Date(fiscalYear, 0, 1), status: 'draft', createdBy: userId },
          });
        }

        const periodMonth = this.parseMonthValue(row.periodMonth ?? row.periodmonth);
        if (!periodMonth) return 'skip';

        await (tx as any).forecastLine.create({
          data: {
            forecastCycleId: cycle.id,
            accountId,
            siteId: row.siteId ?? null,
            costCenterId: row.costCenterId ?? null,
            productId: row.productId ?? null,
            materialId: row.materialId ?? null,
            customerId: row.customerId ?? null,
            periodMonth,
            quantity: Number(row.quantity || row.qty || 0),
            unitPrice: Number(row.unitPrice || row.unitprice || 0),
            amount: Number(row.amount),
            driverType: row.driverType || row.drivertype ? String(row.driverType || row.drivertype).trim() : null,
            notes: row.notes ? String(row.notes).trim() : null,
          },
        });
        return 'insert';
      }

      case 'actual-lines': {
        const accountId = row.accountId || row.accountCodeId;
        if (!accountId) return 'skip';

        const transactionDate = this.parseDateValue(row.transactionDate || row.transactiondate);
        if (!transactionDate) return 'skip';
        const fiscalYear = transactionDate.getFullYear();

        let imp = await (tx as any).actualImport.findFirst({
          where: { companyId, importType: 'gl', status: 'posted' },
        });
        if (!imp) {
          imp = await (tx as any).actualImport.create({
            data: { companyId, importType: 'gl', periodFrom: new Date(fiscalYear, 0, 1), periodTo: new Date(fiscalYear, 11, 31), status: 'posted', importedBy: userId },
          });
        }

        await (tx as any).actualLine.create({
          data: {
            actualImportId: imp.id,
            accountId,
            siteId: row.siteId ?? null,
            costCenterId: row.costCenterId ?? null,
            productId: row.productId ?? null,
            materialId: row.materialId ?? null,
            customerId: row.customerId ?? null,
            transactionDate,
            quantity: Number(row.quantity || row.qty || 0),
            unitPrice: Number(row.unitPrice || row.unitprice || 0),
            amount: Number(row.amount),
            referenceNo: row.referenceNo || row.referenceno ? String(row.referenceNo || row.referenceno).trim() : null,
          },
        });
        return 'insert';
      }

      case 'customer-price-lists': {
        const customerId = row.customerId || row.customerCodeId;
        if (!customerId) return 'skip';

        const productId = row.productId || row.productSkuId;
        if (!productId) return 'skip';

        const priceListName = String(row.name || row.priceListName || '').trim();
        const fiscalYear = Number(row.fiscalYear || row.fiscalyear);
        if (!priceListName || !fiscalYear) return 'skip';

        // Find or create CustomerPriceList header
        let priceList = await (tx as any).customerPriceList.findFirst({
          where: { companyId, customerId, fiscalYear, name: priceListName },
        });
        if (!priceList) {
          priceList = await (tx as any).customerPriceList.create({
            data: {
              companyId,
              customerId,
              name: priceListName,
              fiscalYear,
              currencyCode: String(row.currencyCode || row.currencycode || 'USD').trim(),
              status: 'draft',
              isActive: true,
              createdBy: userId || undefined,
            },
          });
        }

        // Find or create CustomerPriceListLine
        let line = await (tx as any).customerPriceListLine.findFirst({
          where: { priceListId: priceList.id, productId },
        });
        if (!line) {
          line = await (tx as any).customerPriceListLine.create({
            data: { priceListId: priceList.id, productId },
          });
        }

        // Upsert monthly prices for months 1-12
        for (let m = 1; m <= 12; m++) {
          const field = `month${m}`;
          const raw = row[field] ?? row[`month${m}price`];
          const price = raw !== undefined && raw !== null && raw !== '' ? Number(raw) : undefined;

          if (price !== undefined) {
            await (tx as any).customerMonthlyPrice.upsert({
              where: {
                priceListLineId_periodMonth: { priceListLineId: line.id, periodMonth: m },
              },
              update: { unitPrice: price },
              create: {
                priceListLineId: line.id,
                periodMonth: m,
                unitPrice: price,
              },
            });
          }
        }
        return 'insert';
      }

      default:
        return 'skip';
    }
  }

  /* ─── Update Strategy ──────────────────────────────────────────────── */

  private async commitUpdate(
    mod: string,
    row: RowData,
    companyId: bigint,
    tx: PrismaTx,
  ): Promise<'insert' | 'update' | 'skip'> {
    const def = getDefinition(mod)!;

    switch (def.moduleKey) {
      case 'yield-waste': {
        const product = await (tx as any).product.findFirst({
          where: { sku: String(row.productsku).trim(), companyId },
        });
        if (!product) return 'skip';

        const recipe = await (tx as any).bomRecipe.findFirst({
          where: { productId: product.id, companyId, isActive: true },
        });
        if (!recipe) return 'skip';

        const updateData: Record<string, unknown> = {};
        if (row.wastagepct !== undefined && row.wastagepct !== '') {
          updateData.wastagePct = Number(row.wastagepct);
        }

        if (Object.keys(updateData).length > 0) {
          await (tx as any).bomRecipe.update({
            where: { id: recipe.id },
            data: updateData,
          });
          return 'update';
        }
        return 'skip';
      }

      case 'raw-material-prices': {
        const materialId = row.materialId || row.materialCodeId;
        if (!materialId) return 'skip';

        const effectiveDate = this.parseDateValue(row.effectiveDate || row.effectivedate) ?? new Date();

        await (tx as any).material.update({
          where: { id: materialId },
          data: { purchasePrice: Number(row.price) },
        });

        await (tx as any).rawMaterialPrice.create({
          data: {
            companyId,
            materialId,
            price: Number(row.price),
            priceDate: effectiveDate,
          },
        });
        return 'insert';
      }

      default:
        return 'skip';
    }
  }

  /* ─── Upsert Strategy (Production Plans / Sales Plans) ───────────── */

  private async commitUpsert(
    mod: string,
    row: RowData,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    tx: PrismaTx,
  ): Promise<'insert' | 'update' | 'skip'> {
    const def = getDefinition(mod)!;

    switch (def.moduleKey) {
      case 'production-plans': {
        const productId = row.productId || row.productSkuId;
        const siteId = row.siteId || row.siteNameId;
        if (!productId || !siteId) return 'skip';

        const fiscalYear = Number(row.fiscalYear || row.fiscalyear);
        const periodMonth = this.parseMonthValue(row.periodMonth ?? row.periodmonth);
        if (!periodMonth || !fiscalYear) return 'skip';

        const whereUnique = { companyId_siteId_productId_fiscalYear_periodMonth: { companyId, siteId, productId, fiscalYear, periodMonth } };
        const whereFields = { companyId, siteId, productId, fiscalYear, periodMonth };
        const existing = await (tx as any).productionPlan.findFirst({ where: whereFields });

        const data: Record<string, unknown> = {
          companyId, siteId, productId, fiscalYear, periodMonth,
          plannedQty: Number(row.plannedQty || row.plannedqty || 0),
          planSource: row.planSource || row.plansource || 'manual',
        };
        if (row.actualQty !== undefined && row.actualQty !== '') data.actualQty = Number(row.actualQty || row.actualqty);
        if (row.estimatedCost !== undefined && row.estimatedCost !== '') data.estimatedCost = Number(row.estimatedCost || row.estimatedcost);
        if (row.actualCost !== undefined && row.actualCost !== '') data.actualCost = Number(row.actualCost || row.actualcost);

        try {
          if (existing) {
            await (tx as any).productionPlan.update({ where: whereUnique, data });
            return 'update';
          } else {
            await (tx as any).productionPlan.create({ data });
            return 'insert';
          }
        } catch {
          try {
            await (tx as any).productionPlan.upsert({ where: whereUnique, create: data, update: data });
            return existing ? 'update' : 'insert';
          } catch {
            return 'skip';
          }
        }
      }

      case 'sales-plans': {
        const productId = row.productId || row.productSkuId;
        const siteId = row.siteId || row.siteNameId;
        if (!productId || !siteId) return 'skip';

        const fiscalYear = Number(row.fiscalYear || row.fiscalyear);
        const periodMonth = this.parseMonthValue(row.periodMonth ?? row.periodmonth);
        if (!periodMonth || !fiscalYear) return 'skip';

        const whereUnique = { companyId_siteId_productId_fiscalYear_periodMonth: { companyId, siteId, productId, fiscalYear, periodMonth } };
        const whereFields = { companyId, siteId, productId, fiscalYear, periodMonth };
        const existing = await (tx as any).productionPlan.findFirst({ where: whereFields });

        const data: Record<string, unknown> = {
          companyId, siteId, productId, fiscalYear, periodMonth,
          planSource: 'manual',
          plannedQty: Number(row.plannedQty || row.plannedqty || 0),
        };
        if (row.actualQty !== undefined && row.actualQty !== '') data.actualQty = Number(row.actualQty || row.actualqty);

        try {
          if (existing) {
            await (tx as any).productionPlan.update({ where: whereUnique, data });
            return 'update';
          } else {
            await (tx as any).productionPlan.create({ data });
            return 'insert';
          }
        } catch {
          try {
            await (tx as any).productionPlan.upsert({ where: whereUnique, create: data, update: data });
            return existing ? 'update' : 'insert';
          } catch {
            return 'skip';
          }
        }
      }

      case 'customer-sectors': {
        const code = String(row.code || row.sectorCode || '').trim();
        if (!code) return 'skip';
        const name = String(row.name || row.sectorName || '').trim();
        if (!name) return 'skip';

        const existing = await (tx as any).customerSector.findFirst({
          where: { companyId, code },
        });

        const data: Record<string, unknown> = {
          code,
          name,
          companyId,
        };
        if (row.description !== undefined && row.description !== '') {
          data.description = String(row.description).trim();
        }
        if (row.isActive !== undefined && row.isActive !== '') {
          data.isActive = Boolean(row.isActive);
        } else if (!existing) {
          data.isActive = true;
        }

        try {
          if (existing) {
            await (tx as any).customerSector.update({
              where: { id: existing.id },
              data,
            });
            return 'update';
          } else {
            await (tx as any).customerSector.create({ data });
            return 'insert';
          }
        } catch {
          return 'skip';
        }
      }

      case 'customer-monthly-discounts': {
        const cmCustomerId = row.customerId || row.customerCodeId;
        if (!cmCustomerId) return 'skip';
        const cmFiscalYear = Number(row.fiscalYear || row.fiscalyear);
        const cmPeriodMonth = this.parseMonthValue(row.periodMonth ?? row.periodmonth);
        if (!cmFiscalYear || !cmPeriodMonth) return 'skip';

        const existingCmd = await (tx as any).customerMonthlyDiscount.findFirst({
          where: { companyId, customerId: cmCustomerId, fiscalYear: cmFiscalYear, periodMonth: cmPeriodMonth },
        });

        const dataCmd: Record<string, unknown> = {
          companyId,
          customerId: cmCustomerId,
          fiscalYear: cmFiscalYear,
          periodMonth: cmPeriodMonth,
        };
        const discountPct = row.discountPct !== undefined && row.discountPct !== '' ? Number(row.discountPct) : undefined;
        const fixedAmount = row.fixedDiscountAmount !== undefined && row.fixedDiscountAmount !== '' ? Number(row.fixedDiscountAmount) : undefined;
        if (discountPct !== undefined) dataCmd.discountPct = discountPct;
        if (fixedAmount !== undefined) dataCmd.fixedDiscountAmount = fixedAmount;
        if (row.notes !== undefined && row.notes !== '') dataCmd.notes = String(row.notes).trim();
        if (!existingCmd) dataCmd.status = 'draft';

        try {
          if (existingCmd) {
            await (tx as any).customerMonthlyDiscount.update({
              where: { id: existingCmd.id },
              data: dataCmd,
            });
            return 'update';
          } else {
            await (tx as any).customerMonthlyDiscount.create({ data: dataCmd });
            return 'insert';
          }
        } catch {
          return 'skip';
        }
      }

      case 'sector-monthly-discounts': {
        const smSectorId = row.sectorId || row.sectorCodeId;
        if (!smSectorId) return 'skip';
        const smFiscalYear = Number(row.fiscalYear || row.fiscalyear);
        const smPeriodMonth = this.parseMonthValue(row.periodMonth ?? row.periodmonth);
        if (!smFiscalYear || !smPeriodMonth) return 'skip';

        const existingSmd = await (tx as any).sectorMonthlyDiscount.findFirst({
          where: { companyId, sectorId: smSectorId, fiscalYear: smFiscalYear, periodMonth: smPeriodMonth },
        });

        const dataSmd: Record<string, unknown> = {
          companyId,
          sectorId: smSectorId,
          fiscalYear: smFiscalYear,
          periodMonth: smPeriodMonth,
        };
        const smDiscountPct = row.discountPct !== undefined && row.discountPct !== '' ? Number(row.discountPct) : undefined;
        const smFixedAmount = row.fixedDiscountAmount !== undefined && row.fixedDiscountAmount !== '' ? Number(row.fixedDiscountAmount) : undefined;
        if (smDiscountPct !== undefined) dataSmd.discountPct = smDiscountPct;
        if (smFixedAmount !== undefined) dataSmd.fixedDiscountAmount = smFixedAmount;
        if (row.notes !== undefined && row.notes !== '') dataSmd.notes = String(row.notes).trim();
        if (!existingSmd) dataSmd.status = 'draft';

        try {
          if (existingSmd) {
            await (tx as any).sectorMonthlyDiscount.update({
              where: { id: existingSmd.id },
              data: dataSmd,
            });
            return 'update';
          } else {
            await (tx as any).sectorMonthlyDiscount.create({ data: dataSmd });
            return 'insert';
          }
        } catch {
          return 'skip';
        }
      }

      default:
        return 'skip';
    }
  }
}
