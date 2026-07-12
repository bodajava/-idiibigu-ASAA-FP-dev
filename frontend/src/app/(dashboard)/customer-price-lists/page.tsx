'use client';

import React, { useState, useMemo } from 'react';
import { CrudPage } from '@/components/crud-page';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n/i18n-context';
import type { Column } from '@/components/ui/table-wrapper';
import type { CustomerPriceList } from '@/types/api';

interface FormProps { item: CustomerPriceList | null; onClose: () => void; onSubmit: (p: Record<string, unknown>) => Promise<void>; isLoading: boolean; }

function PriceListForm({ item, onClose, onSubmit, isLoading }: FormProps) {
  const { t } = useI18n();
  const [name, setName] = useState(item?.name ?? '');
  const [customerId, setCustomerId] = useState(item?.customerId ?? '');
  const [fiscalYear, setFiscalYear] = useState(item?.fiscalYear ?? new Date().getFullYear());
  const [currencyCode, setCurrencyCode] = useState(item?.currencyCode ?? 'USD');
  const [notes, setNotes] = useState(item?.notes ?? '');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      name,
      customerId,
      fiscalYear,
      currencyCode,
      notes: notes || undefined,
      ...(item ? { version: item.version } : {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input id="pl-name" label={t('page.customerPriceLists.priceListName')} required value={name} onChange={(e) => setName(e.target.value)} />
      <Input id="pl-cust" label="Customer ID" required value={customerId} onChange={(e) => setCustomerId(e.target.value)} />
      <Input id="pl-fy" label="Fiscal Year" type="number" required value={String(fiscalYear)} onChange={(e) => setFiscalYear(Number(e.target.value))} />
      <Input id="pl-ccy" label="Currency" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} />
      <Input id="pl-notes" label={t('common.notes')} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
        <Button variant="outline" size="sm" type="button" onClick={onClose}>{t('common.cancel')}</Button>
        <Button size="sm" type="submit" isLoading={isLoading}>{item ? t('common.saveChanges') : t('page.customerPriceLists.createPriceList')}</Button>
      </div>
    </form>
  );
}

export default function CustomerPriceListsPage() {
  const { t } = useI18n();
  const columns: Column<CustomerPriceList>[] = useMemo(() => [
    { key: 'name', header: t('page.customerPriceLists.priceListName') },
    { key: 'customerId', header: 'Customer', render: (_v, row) => row.customer?.name ?? row.customerId },
    { key: 'fiscalYear', header: 'FY' },
    { key: 'currencyCode', header: 'Currency' },
    { key: 'version', header: 'Version' },
    { key: 'status', header: 'Status' },
  ], [t]);

  return (
    <CrudPage<CustomerPriceList>
      title={t('page.customerPriceLists.title')}
      importModule="customer-price-lists"
      description={t('page.customerPriceLists.description')}
      endpoint="/customer-price-lists"
      columns={columns}
      emptyTitle={t('page.customerPriceLists.emptyTitle')}
      emptyDescription={t('page.customerPriceLists.emptyDescription')}
      renderForm={({ item, onClose, onSubmit, isLoading }) => (
        <PriceListForm item={item} onClose={onClose} onSubmit={onSubmit} isLoading={isLoading} />
      )}
    />
  );
}
