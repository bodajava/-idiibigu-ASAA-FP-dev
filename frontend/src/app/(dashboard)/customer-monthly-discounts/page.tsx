'use client';

import React, { useState, useMemo } from 'react';
import { CrudPage } from '@/components/crud-page';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n/i18n-context';
import type { Column } from '@/components/ui/table-wrapper';
import type { CustomerMonthlyDiscount } from '@/types/api';

interface FormProps { item: CustomerMonthlyDiscount | null; onClose: () => void; onSubmit: (p: Record<string, unknown>) => Promise<void>; isLoading: boolean; }

function DiscountForm({ item, onClose, onSubmit, isLoading }: FormProps) {
  const { t } = useI18n();
  const [customerId, setCustomerId] = useState(item?.customerId ?? '');
  const [fiscalYear, setFiscalYear] = useState(item?.fiscalYear ?? new Date().getFullYear());
  const [periodMonth, setPeriodMonth] = useState(item?.periodMonth ?? 1);
  const [discountPct, setDiscountPct] = useState(item?.discountPct ?? 0);
  const [fixedAmount, setFixedAmount] = useState(item?.fixedDiscountAmount ?? 0);
  const [notes, setNotes] = useState(item?.notes ?? '');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      customerId,
      fiscalYear,
      periodMonth,
      discountPct: discountPct || 0,
      fixedDiscountAmount: fixedAmount || 0,
      notes: notes || undefined,
      ...(item ? { version: item.version } : {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input id="cust-id" label="Customer ID" required value={customerId} onChange={(e) => setCustomerId(e.target.value)} />
      <Input id="fy" label="Fiscal Year" type="number" required value={String(fiscalYear)} onChange={(e) => setFiscalYear(Number(e.target.value))} />
      <Input id="month" label="Period Month (1-12)" type="number" required min={1} max={12} value={String(periodMonth)} onChange={(e) => setPeriodMonth(Number(e.target.value))} />
      <Input id="pct" label="Discount %" type="number" value={String(discountPct)} onChange={(e) => setDiscountPct(Number(e.target.value))} />
      <Input id="fixed" label="Fixed Discount Amount" type="number" value={String(fixedAmount)} onChange={(e) => setFixedAmount(Number(e.target.value))} />
      <Input id="notes" label={t('common.notes')} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
        <Button variant="outline" size="sm" type="button" onClick={onClose}>{t('common.cancel')}</Button>
        <Button size="sm" type="submit" isLoading={isLoading}>{item ? t('common.saveChanges') : t('page.customerMonthlyDiscounts.createDiscount')}</Button>
      </div>
    </form>
  );
}

export default function CustomerMonthlyDiscountsPage() {
  const { t } = useI18n();
  const columns: Column<CustomerMonthlyDiscount>[] = useMemo(() => [
    { key: 'customerId', header: 'Customer', render: (_v, row) => row.customer?.name ?? row.customerId },
    { key: 'fiscalYear', header: 'FY' },
    { key: 'periodMonth', header: 'Month' },
    { key: 'discountPct', header: 'Discount %', render: (v) => `${Number(v).toFixed(1)}%` },
    { key: 'fixedDiscountAmount', header: 'Fixed Amt', render: (v) => Number(v).toFixed(2) },
  ], [t]);

  return (
    <CrudPage<CustomerMonthlyDiscount>
      title={t('page.customerMonthlyDiscounts.title')}
      importModule="customer-monthly-discounts"
      description={t('page.customerMonthlyDiscounts.description')}
      endpoint="/customer-monthly-discounts"
      columns={columns}
      emptyTitle={t('page.customerMonthlyDiscounts.emptyTitle')}
      emptyDescription={t('page.customerMonthlyDiscounts.emptyDescription')}
      renderForm={({ item, onClose, onSubmit, isLoading }) => (
        <DiscountForm item={item} onClose={onClose} onSubmit={onSubmit} isLoading={isLoading} />
      )}
    />
  );
}
