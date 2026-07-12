export function toSafeInt(
  value: string | undefined | null,
  defaultValue: number,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
): number {
  if (value == null) return defaultValue;
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) return defaultValue;
  return Math.max(min, Math.min(parsed, max));
}

export function toSafeOptionalInt(
  value: string | undefined | null,
): number | undefined {
  if (value == null) return undefined;
  const parsed = parseInt(value, 10);
  if (isNaN(parsed) || parsed < 1) return undefined;
  return parsed;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function getPaginationArgs(options: PaginationOptions) {
  const page = typeof options.page === 'number' && isFinite(options.page)
    ? Math.max(1, Math.floor(options.page))
    : 1;
  const limit = typeof options.limit === 'number' && isFinite(options.limit)
    ? Math.min(Math.max(1, Math.floor(options.limit)), 1000)
    : 20;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function ensureFiniteInt(
  value: number | undefined | null,
  min: number,
  max: number,
  defaultValue: number,
): number {
  if (value == null) return defaultValue;
  if (typeof value !== 'number' || !isFinite(value)) return defaultValue;
  return Math.max(min, Math.min(Math.floor(value), max));
}

export function paginatedResult<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResult<T> {
  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}
