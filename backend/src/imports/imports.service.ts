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

export interface BatchResult {
  batchIndex: number;
  rowCount: number;
  inserted: number;
  updated: number;
  skipped: number;
  failed: boolean;
  error?: string;
}

export interface ImportCommitResult {
  expectedRows: number;
  insertedRows: number;
  updatedRows: number;
  skippedRows: number;
  failedRows: number;
  validationFailures: number;
  commitFailures: number;
  unprocessedRows: number;
  dbVerified: boolean;
  beforeCount: number;
  afterCount: number;
  /** Batch-level breakdown when chunked commit is active */
  batches?: BatchResult[];
  /** True if at least one batch failed after earlier batches succeeded */
  partialFailure?: boolean;
  /** Idempotency key used for this commit (echoed from request) */
  idempotencyKey?: string;
  /** Commit session status: 'completed' on full success, 'partial' on partial failure */
  status?: 'completed' | 'partial';
  /** Indexes of batches that completed successfully (for retry/resume) */
  completedBatchIndexes?: number[];
  /** Total valid rows processed across all completed batches (for batchSize-independent resume) */
  processedValidRows?: number;
}

const SUPPORTED_EXTENSIONS = /\.(csv|xlsx|xls)$/i;
const UNSUPPORTED_EXTENSIONS = /\.(numbers)$/i;

/* ─── Bounded TTL Cache for idempotent commit retry ─────────────
 *
 * DESIGN NOTES
 * ─────────────
 * This cache is in-memory (single-instance only) because the existing
 * Prisma models (ImportJob, ActualImport) lack the fields needed for
 * per-request idempotency (idempotencyKey, requestHash, partial state).
 * Adding a migration is avoided per requirements.
 *
 * Cache guarantees:
 *   - Max 1000 entries (LRU eviction when exceeded)
 *   - 30-minute TTL with periodic cleanup every 10 minutes
 *   - Keys scoped by tenantId:companyId:userId:module:idempotencyKey
 *   - Full-completed results are returned on retry without re-execution
 *   - Partial results are NOT returned as completed — they enable resume
 *   - Different payload with same key → rejected with 409 Conflict
 *
 * SINGLE-INSTANCE LIMITATION
 * This cache is process-local. In a multi-replica deployment, each
 * instance has its own cache. The idempotency guarantee holds only
 * for requests routed to the same instance. Cross-instance retries
 * with the same key will be treated as fresh commits. To make this
 * fully production-safe, replace with a persistent store (ImportJob
 * or a new ImportSession model) with a database migration.
 */

interface CacheEntry {
  result: ImportCommitResult;
  requestHash: string;
  scopedKey: string;
  createdAt: number;
  expiresAt: number;
}

const CACHE_MAX_ENTRIES = 1000;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const CACHE_CLEANUP_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

const commitCache = new Map<string, CacheEntry>();

/** Periodic cache cleanup — removes expired entries */
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of commitCache) {
    if (now > entry.expiresAt) commitCache.delete(key);
  }
  // Also evict LRU if over max
  if (commitCache.size > CACHE_MAX_ENTRIES) {
    const sorted = [...commitCache.entries()].sort((a, b) => a[1].createdAt - b[1].createdAt);
    const toRemove = sorted.slice(0, sorted.length - CACHE_MAX_ENTRIES);
    for (const [key] of toRemove) commitCache.delete(key);
  }
}, CACHE_CLEANUP_INTERVAL_MS).unref();

function makeScopedKey(tenantId: bigint, companyId: bigint, userId: bigint, module: string, idempotencyKey: string): string {
  return `${tenantId}:${companyId}:${userId}:${module}:${idempotencyKey}`;
}

function hashRequest(module: string, rows: unknown[]): string {
  let hash = 5381;
  const str = module + '||' + JSON.stringify(rows);
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString(36);
}

/** Default number of rows per commit batch when chunked processing is active */
export const DEFAULT_COMMIT_BATCH_SIZE = Number(process.env.IMPORT_COMMIT_BATCH_SIZE ?? 500);

/** Hard maximum for client-supplied batchSize (prevents unbounded single-transaction) */
export const MAX_COMMIT_BATCH_SIZE = Number(process.env.IMPORT_MAX_BATCH_SIZE ?? 10000);

/**
 * Validates and clamps the client-supplied batch size.
 * - Default: 500 (env: IMPORT_COMMIT_BATCH_SIZE)
 * - Minimum: 1
 * - Maximum: 10 000 (env: IMPORT_MAX_BATCH_SIZE)
 * - Non-integer, zero, negative → throw BadRequestException
 */
function parseBatchSize(raw: unknown): number {
  if (raw === undefined || raw === null) return DEFAULT_COMMIT_BATCH_SIZE;
  const n = Number(raw);
  if (!Number.isInteger(n)) {
    throw new BadRequestException(`batchSize must be an integer, got ${typeof raw}`);
  }
  if (n < 1) {
    throw new BadRequestException(`batchSize must be at least 1, got ${n}`);
  }
  const max = MAX_COMMIT_BATCH_SIZE;
  if (n > max) {
    throw new BadRequestException(`batchSize must be at most ${max}, got ${n}`);
  }
  return n;
}

@Injectable()
export class ImportsService {
  private readonly logger = new Logger(ImportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly fiscalLockService: FiscalLockService,
  ) { }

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

  /* ─── Bulk FK Resolution ────────────────────────────────────────────── */

  private async bulkResolveFKs(
    def: ImportDefinition,
    normalizedRows: RowData[],
    companyId: bigint,
  ): Promise<Map<string, Map<string, bigint>>> {
    // Per FK column, collect unique lookup values across all rows
    const fkValues = new Map<string, Set<string>>();
    const fkDefs = new Map<string, FkLookupDef>();
    const colFieldToFkField = new Map<string, string>();

    for (const col of def.columns) {
      if (!col.fkLookup) continue;
      const sourceField = col.field;
      const values = new Set<string>();
      for (const row of normalizedRows) {
        const raw = row[sourceField];
        if (raw == null || raw === '') continue;
        const trimmed = String(raw)
          .replace(/[\s\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+/g, ' ')
          .trim()
          .toLowerCase();
        if (trimmed) values.add(trimmed);
      }
      if (values.size > 0) {
        fkValues.set(sourceField, values);
        fkDefs.set(sourceField, col.fkLookup);
        colFieldToFkField.set(col.fkLookup.assignField, sourceField);
      }
    }

    // Bulk query per FK model
    const resultMaps = new Map<string, Map<string, bigint>>();

    for (const [sourceField, uniqueValues] of fkValues) {
      const fk = fkDefs.get(sourceField)!;
      const valueArray = Array.from(uniqueValues);

      const prismaModel = (this.prisma as any)[fk.model] as any;
      if (!prismaModel?.findMany) continue;

      const softDeletableModels = [
        'customer', 'product', 'customerSector', 'customerMonthlyDiscount', 'sectorMonthlyDiscount',
        'customerPriceList', 'supplier', 'material', 'unit',
      ];
      const isSoftDeletable = softDeletableModels.includes(fk.model);

      // Build WHERE with OR across all lookup fields
      const orConditions = fk.lookupFields.map((f) => {
        const cond: any = {
          [f]: { in: valueArray },
          companyId,
        };
        if (isSoftDeletable) cond.deletedAt = null;
        if (fk.model === 'customer' || fk.model === 'product') {
          cond.isActive = true;
        }
        return cond;
      });

      const records = await prismaModel.findMany({
        where: { OR: orConditions },
        select: { id: true, ...Object.fromEntries(fk.lookupFields.map((f) => [f, true])) },
      });

      // Build map: normalized lookup value -> id
      const lookupMap = new Map<string, bigint>();
      for (const rec of records) {
        for (const field of fk.lookupFields) {
          const val = String((rec as any)[field])
            .toLowerCase()
            .replace(/[\s\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+/g, ' ')
            .trim();
          if (val) {
            lookupMap.set(val, (rec as any).id as bigint);
          }
        }
      }

      resultMaps.set(sourceField, lookupMap);
    }

    return resultMaps;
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

    const mod = this.resolve(module) ?? module;
    const def = getDefinition(mod);

    // Phase 1: Normalize all rows
    const normalizedRows: RowData[] = rawRows.map((row) => this.normalizeKeys(row, mod));

    // Phase 2: Bulk resolve all FK values
    let fkMaps: Map<string, Map<string, bigint>> | null = null;
    if (def) {
      fkMaps = await this.bulkResolveFKs(def, normalizedRows, companyId);
    }

    // Phase 3: Process rows using pre-resolved FK maps
    const results: RowPreviewResult[] = [];
    const allWarnings: string[] = [];
    const allErrors: string[] = [];

    if (lockedPairs.size > 0) {
      allWarnings.push(`Fiscal period lock detected — some rows belong to locked periods and will be rejected.`);
    }

    for (let i = 0; i < normalizedRows.length; i++) {
      const normalized = normalizedRows[i];
      const errors: string[] = [];

      // Assign resolved FK IDs from bulk maps when available, fallback per-FK otherwise
      const hasBulkMaps = def && fkMaps && fkMaps.size > 0;
      for (const col of def?.columns || []) {
        if (!col.fkLookup) continue;
        const raw = normalized[col.field];
        if (raw == null || raw === '') continue;

        if (hasBulkMaps && fkMaps!.has(col.field)) {
          // Bulk path
          const lookupMap = fkMaps!.get(col.field)!;
          const normalizedVal = String(raw)
            .replace(/[\s\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+/g, ' ')
            .trim()
            .toLowerCase();
          const resolvedId = lookupMap.get(normalizedVal);
          if (resolvedId) {
            normalized[col.fkLookup.assignField] = resolvedId;
          } else {
            errors.push(`${col.fkLookup.label} "${raw}" was not found (row ${i + 1}). Please import ${col.fkLookup.label}s first.`);
          }
        } else {
          // Per-row fallback for this FK
          const fkId = await this.resolveFKColumn(
            col.fkLookup,
            String(raw),
            companyId,
            errors,
            i + 1,
          );
          if (fkId !== null) {
            normalized[col.fkLookup.assignField] = fkId;
          }
        }
      }

      await this.validateRow(mod, normalized, companyId, tenantId, errors);

      // Check if row belongs to a locked fiscal period
      const rowFy = Number(normalized.fiscalYear || normalized.fiscalyear);
      const rowPm = Number(normalized.periodMonth || normalized.periodmonth || normalized.period_month);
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
        data: rawRows[i],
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
        // Month fields can accept names (Jan, January, Arabic, Q1–Q4) — try parsing first
        if (col.field === 'periodMonth' || col.field === 'period_month' || col.display.toLowerCase().includes('month')) {
          const parsed = this.parseMonthValue(val as string | number);
          if (parsed === null) {
            errors.push(`${col.display} must be a valid month (1–12, Jan, January, Q1–Q4, or Arabic month name).`);
            continue;
          }
          // Use parsed numeric value for range checks below
          const monthNum = parsed;
          if (col.minValue !== undefined && monthNum < col.minValue) {
            errors.push(`${col.display} must be ${col.minValue} or more.`);
          }
          if (col.maxValue !== undefined && monthNum > col.maxValue) {
            errors.push(`${col.display} must be ${col.maxValue} or less.`);
          }
          continue;
        }

        const num = Number(val);
        if (!isFinite(num)) {
          errors.push(`${col.display} must be a valid finite number.`);
          continue;
        }

        if (col.minValue !== undefined && num < col.minValue) {
          errors.push(`${col.display} must be ${col.minValue} or more.`);
        }

        if (col.maxValue !== undefined && num > col.maxValue) {
          errors.push(`${col.display} must be ${col.maxValue} or less.`);
        }
      }

      if (col.type === 'string' && col.maxLength !== undefined && typeof val === 'string') {
        if (val.length > col.maxLength) {
          errors.push(`${col.display} must be ${col.maxLength} characters or fewer.`);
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
    options?: { batchSize?: number; idempotencyKey?: string },
  ): Promise<ImportCommitResult> {
    const mod = this.resolve(module) ?? module;

    const def = getDefinition(mod);
    if (!def) {
      throw new BadRequestException(`Unknown module: ${module}`);
    }

    // Idempotency check — scoped key + request hash verification
    if (options?.idempotencyKey) {
      const scopedKey = makeScopedKey(tenantId, companyId, userId, mod, options.idempotencyKey);
      const cached = commitCache.get(scopedKey);
      if (cached) {
        const expectedHash = hashRequest(mod, rows);
        if (cached.requestHash !== expectedHash) {
          // Hash mismatch — idempotencyKey reused with different payload. MUST reject.
          this.logger.warn({
            operation: 'import-commit-idempotent-hash-mismatch',
            module: mod,
            companyId: companyId.toString(),
            idempotencyKey: options.idempotencyKey,
          });
          throw new BadRequestException(
            `Idempotency key "${options.idempotencyKey}" was already used with a different request payload. ` +
            'Each idempotency key is unique to a specific set of rows.',
          );
        }
        // Hash matches
        if (cached.result.status === 'completed') {
          // Full-completed → return cached result without re-execution
          this.logger.log({
            operation: 'import-commit-idempotent-hit',
            module: mod,
            companyId: companyId.toString(),
            idempotencyKey: options.idempotencyKey,
          });
          return cached.result;
        }
        // status === 'partial' → resume below via completedBatchIndexes
        this.logger.log({
          operation: 'import-commit-idempotent-resume',
          module: mod,
          companyId: companyId.toString(),
          idempotencyKey: options.idempotencyKey,
          completedBatches: cached.result.completedBatchIndexes?.length,
        });
      }
    }

    // Validate rows and separate validation failures
    const validRows: RowData[] = [];
    let validationFailures = 0;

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
        validationFailures++;
      }
    }

    const expectedRows = validRows.length;
    if (expectedRows === 0) {
      const emptyResult: ImportCommitResult = {
        expectedRows: 0,
        insertedRows: 0,
        updatedRows: 0,
        skippedRows: 0,
        failedRows: validationFailures,
        validationFailures,
        commitFailures: 0,
        unprocessedRows: 0,
        dbVerified: true,
        beforeCount: 0,
        afterCount: 0,
        idempotencyKey: options?.idempotencyKey,
        status: validationFailures > 0 ? 'completed' : 'completed',
      };
      if (options?.idempotencyKey) {
        const scopedKey = makeScopedKey(tenantId, companyId, userId, mod, options.idempotencyKey);
        commitCache.set(scopedKey, {
          result: emptyResult,
          requestHash: hashRequest(mod, rows),
          scopedKey,
          createdAt: Date.now(),
          expiresAt: Date.now() + CACHE_TTL_MS,
        });
      }
      return emptyResult;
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
    const moduleDefault = def.defaultBatchSize ?? DEFAULT_COMMIT_BATCH_SIZE;
    const batchSize = options?.batchSize != null ? parseBatchSize(options?.batchSize) : moduleDefault;

    // Retry/resume: if cache entry has processedValidRows, skip already-processed rows
    // Using absolute row count (not batchIndex × batchSize) so a retry with
    // a different batchSize still resumes correctly.
    let rowOffset = 0;
    if (options?.idempotencyKey) {
      const scopedKey = makeScopedKey(tenantId, companyId, userId, mod, options.idempotencyKey);
      const prior = commitCache.get(scopedKey);
      if (prior && prior.result.processedValidRows != null && prior.result.processedValidRows > 0) {
        rowOffset = prior.result.processedValidRows;
        this.logger.log({
          operation: 'import-commit-resume',
          module: mod,
          companyId: companyId.toString(),
          idempotencyKey: options.idempotencyKey,
          skippedBatches: prior.result.completedBatchIndexes?.length,
          rowOffset,
          totalValidRows: validRows.length,
        });
      }
    }

    // If all rows were already processed by a prior attempt, return the cached result
    if (rowOffset >= validRows.length) {
      if (options?.idempotencyKey) {
        const scopedKey = makeScopedKey(tenantId, companyId, userId, mod, options.idempotencyKey);
        const prior = commitCache.get(scopedKey);
        if (prior) {
          this.logger.log({
            operation: 'import-commit-all-processed',
            module: mod,
            companyId: companyId.toString(),
            rowOffset,
            validRowsLength: validRows.length,
          });
          return prior.result;
        }
      }
      // No cache entry but offset >= length — return synthetic completed result
      return {
        expectedRows: 0,
        insertedRows: 0,
        updatedRows: 0,
        skippedRows: 0,
        failedRows: validationFailures,
        validationFailures,
        commitFailures: 0,
        unprocessedRows: 0,
        dbVerified: true,
        beforeCount: 0,
        afterCount: 0,
        batches: [],
        partialFailure: false,
        idempotencyKey: options?.idempotencyKey,
        status: 'completed' as const,
        completedBatchIndexes: [],
        processedValidRows: 0,
      };
    }

    // Initial count before any batch
    const initialCount = await this.executeCount(def, companyId, tenantId, this.prisma);

    // Process rows in batches — each batch in its own transaction
    const batches: BatchResult[] = [];
    const completedBatchIndexes: number[] = [];
    let totalIns = 0;
    let totalUpd = 0;
    let totalSkp = 0;
    let processedValidRows = 0;
    let partialFailure = false;
    let commitFailures = 0;
    let unprocessedRows = 0;

    for (let b = rowOffset; b < validRows.length; b += batchSize) {
      const chunk = validRows.slice(b, b + batchSize);
      const batchIndex = Math.floor(b / batchSize);

      try {
        const batchResult = await this.prisma.$transaction(async (tx) => {
          let ins = 0;
          let upd = 0;
          let skp = 0;

          for (const row of chunk) {
            const handled = await this.commitRow(mod, row, companyId, tenantId, userId, tx);
            if (handled === 'insert') ins++;
            else if (handled === 'update') upd++;
            else skp++;
          }

          return { inserted: ins, updated: upd, skipped: skp };
        });

        batches.push({
          batchIndex,
          rowCount: chunk.length,
          inserted: batchResult.inserted,
          updated: batchResult.updated,
          skipped: batchResult.skipped,
          failed: false,
        });
        completedBatchIndexes.push(batchIndex);
        totalIns += batchResult.inserted;
        totalUpd += batchResult.updated;
        totalSkp += batchResult.skipped;
        processedValidRows += chunk.length;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        commitFailures += chunk.length;
        batches.push({
          batchIndex,
          rowCount: chunk.length,
          inserted: 0,
          updated: 0,
          skipped: 0,
          failed: true,
          error: message,
        });
        partialFailure = true;

        // Rows in remaining batches were never attempted
        const remaining = validRows.length - (b + chunk.length);
        unprocessedRows = remaining;

        break;
      }
    }

    // Final count after all completed batches
    const finalCount = await this.executeCount(def, companyId, tenantId, this.prisma);
    const netIncrease = finalCount - initialCount;

    // DB verification
    let dbVerified = true;
    if (!isUpdateOnly && def.countQuery) {
      if (netIncrease !== totalIns) {
        dbVerified = false;
        this.logger.error({
          operation: 'import-commit-verify',
          module: mod,
          companyId: companyId.toString(),
          userId: userId.toString(),
          expectedInserts: totalIns,
          actualNetIncrease: netIncrease,
          beforeCount: initialCount,
          afterCount: finalCount,
          message: `DB count mismatch: expected +${totalIns} rows, got +${netIncrease}`,
        });
      }
    }

    if (totalIns > 0 && netIncrease === 0 && !isUpdateOnly && def.countQuery) {
      dbVerified = false;
      this.logger.error({
        operation: 'import-commit-zero-insert',
        module: mod,
        companyId: companyId.toString(),
        userId: userId.toString(),
        error: `Expected ${totalIns} inserts but DB count did not change (before=${initialCount}, after=${finalCount})`,
        stack: new Error().stack,
      });
      throw new InternalServerErrorException(
        `Import verification failed: expected ${totalIns} row(s) to be inserted but the database count did not change. No data was persisted.`,
      );
    }

    const totalFailedRows = validationFailures + commitFailures + unprocessedRows;

    // Status: 'completed' only when ALL conditions are met
    const isFullySuccessful =
      !partialFailure &&
      unprocessedRows === 0 &&
      commitFailures === 0 &&
      dbVerified === true;
    const commitStatus: 'completed' | 'partial' = isFullySuccessful ? 'completed' : 'partial';

    // Cumulative counters: when resuming, add prior successful counts only.
    // When the current attempt succeeds fully (no partial failure), cumulativeFailed
    // reflects ONLY the current validation failures — prior failures that were
    // resolved by this retry are NOT carried over.
    let cumulativeIns = totalIns;
    let cumulativeUpd = totalUpd;
    let cumulativeSkp = totalSkp;
    let cumulativeFailed = totalFailedRows;
    if (options?.idempotencyKey && rowOffset > 0 && partialFailure) {
      const prior = commitCache.get(makeScopedKey(tenantId, companyId, userId, mod, options.idempotencyKey));
      if (prior && prior.result.status === 'partial') {
        cumulativeIns += prior.result.insertedRows;
        cumulativeUpd += prior.result.updatedRows;
        cumulativeSkp += prior.result.skippedRows;
        // Only carry forward failures if this retry also failed partially
        cumulativeFailed += prior.result.validationFailures + prior.result.commitFailures + prior.result.unprocessedRows;
      }
    }

    // ─── Counter reconciliation ────────────────────────────────────────
    // expectedRows = validRows.length (rows that passed validation).
    // When resuming (rowOffset > 0), the current batch only processes
    // remaining rows, so we compare against the subset size.
    const rowsInThisRun = validRows.length - rowOffset;
    const processedCount = totalIns + totalUpd + totalSkp + commitFailures + unprocessedRows;
    if (processedCount !== rowsInThisRun) {
      this.logger.error({
        operation: 'import-commit-counter-mismatch',
        module: mod,
        expectedRows,
        rowOffset,
        rowsInThisRun,
        insertedRows: totalIns,
        updatedRows: totalUpd,
        skippedRows: totalSkp,
        commitFailures,
        unprocessedRows,
        processedCount,
        message: `Counter reconciliation failed: ${processedCount} !== ${rowsInThisRun} (expectedRows=${expectedRows}, offset=${rowOffset})`,
      });
    }

    // Also reconcile total input rows = validationFailures + expectedRows
    const totalInputRows = validationFailures + expectedRows;
    if (totalInputRows !== rows.length) {
      this.logger.error({
        operation: 'import-commit-input-mismatch',
        module: mod,
        totalRows: rows.length,
        validationFailures,
        expectedRows,
        message: `Input reconciliation failed: ${validationFailures} + ${expectedRows} !== ${rows.length}`,
      });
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
          insertedRows: totalIns,
          updatedRows: totalUpd,
          skippedRows: totalSkp,
          validationFailures,
          commitFailures,
          unprocessedRows,
          failedRows: totalFailedRows,
          status: commitStatus,
          beforeCount: initialCount,
          afterCount: finalCount,
          dbVerified,
          partialFailure,
          batchCount: batches.length,
          completedBatchIndexes,
          idempotencyKey: options?.idempotencyKey,
          resumedFromPrior: rowOffset > 0,
          cumulativeIns,
          cumulativeUpd,
          cumulativeSkp,
          cumulativeFailed,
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
      insertedRows: totalIns,
      updatedRows: totalUpd,
      skippedRows: totalSkp,
      validationFailures,
      commitFailures,
      unprocessedRows,
      failedRows: totalFailedRows,
      status: commitStatus,
      beforeCount: initialCount,
      afterCount: finalCount,
      dbVerified,
      partialFailure,
      resumedFromPrior: rowOffset > 0,
      cumulativeIns,
      cumulativeUpd,
      cumulativeSkp,
      cumulativeFailed,
    });

    // processedValidRows must be cumulative across all runs for correct resume
    const cumulativeProcessedValidRows = rowOffset + processedValidRows;
    const result: ImportCommitResult = {
      expectedRows,
      insertedRows: cumulativeIns,
      updatedRows: cumulativeUpd,
      skippedRows: cumulativeSkp,
      failedRows: cumulativeFailed,
      validationFailures,
      commitFailures,
      unprocessedRows,
      dbVerified,
      beforeCount: initialCount,
      afterCount: finalCount,
      batches,
      partialFailure,
      idempotencyKey: options?.idempotencyKey,
      status: commitStatus,
      completedBatchIndexes,
      processedValidRows: cumulativeProcessedValidRows,
    };

    if (options?.idempotencyKey) {
      const scopedKey = makeScopedKey(tenantId, companyId, userId, mod, options.idempotencyKey);
      commitCache.set(scopedKey, {
        result,
        requestHash: hashRequest(mod, rows),
        scopedKey,
        createdAt: Date.now(),
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
    }

    return result;
  }

  /** Execute the count query outside of any batch transaction */
  private async executeCount(
    def: ImportDefinition,
    companyId: bigint,
    tenantId: bigint,
    tx: PrismaTx,
  ): Promise<number> {
    if (def.countQuery) {
      return eval(`tx.${def.countQuery}`);
    }
    return (tx as any)[def.prismaModel].count({ where: { companyId } }) as Promise<number>;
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
  ): Promise<'insert' | 'update' | 'skip'> {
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
            amount: Number(row.amount || 0),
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
        const existingLine = await (tx as any).customerPriceListLine.findFirst({
          where: { priceListId: priceList.id, productId },
        });
        let isNewLine = false;
        let line;
        if (existingLine) {
          line = existingLine;
        } else {
          line = await (tx as any).customerPriceListLine.create({
            data: { priceListId: priceList.id, productId },
          });
          isNewLine = true;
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
        return isNewLine ? 'insert' : 'update';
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
        const priceValue = Number(row.price);

        // Update material's current purchase price
        await (tx as any).material.update({
          where: { id: materialId },
          data: { purchasePrice: priceValue },
        });

        // Check if a price record already exists for this material + date combo
        const existing = await (tx as any).rawMaterialPrice.findFirst({
          where: {
            companyId,
            materialId,
            priceDate: effectiveDate,
          },
        });

        if (existing) {
          // Update existing record (re-import scenario)
          await (tx as any).rawMaterialPrice.update({
            where: { id: existing.id },
            data: { price: priceValue },
          });
          return 'update';
        }

        // Create new record
        await (tx as any).rawMaterialPrice.create({
          data: {
            companyId,
            materialId,
            price: priceValue,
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
