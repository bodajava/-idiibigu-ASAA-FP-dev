import type { Response } from 'express';

/**
 * Shared CSV export helpers.
 *
 * Output starts with a UTF-8 BOM so Arabic (and any non-ASCII) text opens
 * correctly in Microsoft Excel, and uses CRLF line endings per RFC 4180.
 */

function escapeCell(v: unknown): string {
  if (v === null || v === undefined) return '';
  let s: string;
  if (v instanceof Date) s = v.toISOString();
  else if (typeof v === 'bigint') s = v.toString();
  else if (typeof v === 'object') s = JSON.stringify(v);
  else s = String(v);
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function toCsv(rows: Record<string, unknown>[], columns?: string[]): string {
  if (!rows.length) return '﻿';
  const headers = columns ?? Object.keys(rows[0]);
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
  ];
  return '﻿' + lines.join('\r\n');
}

export function sendCsv(
  res: Response,
  filename: string,
  rows: Record<string, unknown>[],
  columns?: string[],
): void {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(toCsv(rows, columns));
}
