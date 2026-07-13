'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { CrudPage } from '@/components/crud-page';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n/i18n-context';
import type { Column } from '@/components/ui/table-wrapper';
import type { CustomerPriceList, Customer } from '@/types/api';
import { apiGet } from '@/lib/api';
import Link from 'next/link';

interface FormProps { item: CustomerPriceList | null; onClose: () => void; onSubmit: (p: Record<string, unknown>) => Promise<void>; isLoading: boolean; }

function PriceListForm({ item, onClose, onSubmit, isLoading }: FormProps) {
  const { t } = useI18n();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [name, setName] = useState(item?.name ?? '');
  const [customerId, setCustomerId] = useState(item?.customerId ?? '');
  const [fiscalYear, setFiscalYear] = useState(item?.fiscalYear ?? new Date().getFullYear());
  const [currencyCode, setCurrencyCode] = useState(item?.currencyCode ?? 'USD');
  const [notes, setNotes] = useState(item?.notes ?? '');

  useEffect(() => {
    apiGet<{ data: Customer[] }>('/customers?limit=1000')
      .then((res) => setCustomers(res.data.filter(c => c.isActive)))
      .catch(() => setCustomers([]));
  }, []);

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
      <div className="flex flex-col gap-1.5">
        <label htmlFor="cust-select" className="text-xs font-medium text-slate-500">Customer</label>
        <select
          id="cust-select"
          required
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">Select Customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
          ))}
        </select>
      </div>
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

/** Amber banner shown above the table explaining import order requirements. */
function DependencyNote() {
  const [customerCount, setCustomerCount] = useState<number | null>(null);
  const [productCount, setProductCount] = useState<number | null>(null);

  useEffect(() => {
    apiGet<{ total: number }>('/customers?limit=1')
      .then((res) => setCustomerCount(res.total ?? null))
      .catch(() => setCustomerCount(null));
    apiGet<{ total: number }>('/products?limit=1')
      .then((res) => setProductCount(res.total ?? null))
      .catch(() => setProductCount(null));
  }, []);

  return (
    <span>
      <strong>Customers and Products must exist before importing Customer Price Lists.</strong>
      {' '}Required import order: Customer Sectors → Customers → Customer Price Lists.
      {' · '}
      <Link href="/customers" className="underline font-medium">
        Customers{customerCount !== null ? ` (${customerCount} active)` : ''}
      </Link>
      {' · '}
      <Link href="/products" className="underline font-medium">
        Products{productCount !== null ? ` (${productCount} active)` : ''}
      </Link>
    </span>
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
      importDependencyNote={<DependencyNote />}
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
