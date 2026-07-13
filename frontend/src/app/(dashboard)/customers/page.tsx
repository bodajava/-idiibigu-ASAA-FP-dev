'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { CrudPage } from '@/components/crud-page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiGet } from '@/lib/api';
import { useI18n } from '@/lib/i18n/i18n-context';
import type { Column } from '@/components/ui/table-wrapper';
import type { Customer, CustomerSector } from '@/types/api';

interface FormProps { item: Customer | null; onClose: () => void; onSubmit: (p: Record<string, unknown>) => Promise<void>; isLoading: boolean; }

function CustomerForm({ item, onClose, onSubmit, isLoading }: FormProps) {
  const { t } = useI18n();
  const [sectors, setSectors] = useState<CustomerSector[]>([]);
  const [code, setCode] = useState(item?.code ?? '');
  const [name, setName] = useState(item?.name ?? '');
  const [email, setEmail] = useState(item?.email ?? '');
  const [phone, setPhone] = useState(item?.phone ?? '');
  const [customerNumber, setCustomerNumber] = useState(item?.customerNumber ?? '');
  const [customerType, setCustomerType] = useState(item?.customerType ?? 'retail');
  const [region, setRegion] = useState(item?.region ?? '');
  const [creditLimit, setCreditLimit] = useState(item?.creditLimit ? String(item.creditLimit) : '0');
  const [paymentTerms, setPaymentTerms] = useState(item?.paymentTerms ? String(item.paymentTerms) : '30');
  const [sectorId, setSectorId] = useState(item?.sectorId ?? '');
  const [isActive, setIsActive] = useState(item?.isActive ?? true);

  useEffect(() => {
    apiGet<{ data: CustomerSector[] }>('/customer-sectors?limit=1000')
      .then((res) => setSectors(res.data))
      .catch(() => setSectors([]));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      code,
      name,
      email: email || undefined,
      phone: phone || undefined,
      customerNumber: customerNumber || undefined,
      customerType,
      region: region || undefined,
      creditLimit: parseFloat(creditLimit) || 0,
      paymentTerms: parseInt(paymentTerms, 10) || 30,
      sectorId: sectorId || undefined,
      isActive,
      ...(item ? { version: item.version } : {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto px-1">
      <div className="grid grid-cols-2 gap-4">
        <Input id="cust-code" label={t('page.customers.customerCode')} required value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. CUST-001" />
        <Input id="cust-number" label="Customer Number" value={customerNumber} onChange={(e) => setCustomerNumber(e.target.value)} placeholder="e.g. EXT-100" />
      </div>
      <Input id="cust-name" label={t('page.customers.customerName')} required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Metro Supermarkets" />
      
      <div className="grid grid-cols-2 gap-4">
        <Input id="cust-email" type="email" label={t('page.customers.contactEmail')} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="buyer@customer.com" />
        <Input id="cust-phone" label={t('page.customers.contactPhone')} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+20 10 xxxx xxxx" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cust-type-select" className="text-xs font-medium text-slate-500">Customer Type</label>
          <select
            id="cust-type-select"
            value={customerType}
            onChange={(e) => setCustomerType(e.target.value as any)}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="retail">Retail</option>
            <option value="wholesale">Wholesale</option>
            <option value="distributor">Distributor</option>
            <option value="internal">Internal</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="cust-sector-select" className="text-xs font-medium text-slate-500">Sector</label>
          <select
            id="cust-sector-select"
            value={sectorId}
            onChange={(e) => setSectorId(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">No Sector</option>
            {sectors.map((s) => (
              <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Input id="cust-region" label="Region" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Cairo" />
        <Input id="cust-credit" type="number" step="0.01" label="Credit Limit" value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} />
        <Input id="cust-terms" type="number" label="Payment Terms (Days)" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="cust-active-select" className="text-xs font-medium text-slate-500">Status</label>
        <select
          id="cust-active-select"
          value={isActive ? 'true' : 'false'}
          onChange={(e) => setIsActive(e.target.value === 'true')}
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
        <Button variant="outline" size="sm" type="button" onClick={onClose}>{t('common.cancel')}</Button>
        <Button size="sm" type="submit" isLoading={isLoading}>{item ? t('common.saveChanges') : t('page.customers.createCustomer')}</Button>
      </div>
    </form>
  );
}

export default function CustomersPage() {
  const { t } = useI18n();
  const columns: Column<Customer>[] = useMemo(() => [
    { key: 'code', header: t('common.code'), className: 'font-mono text-xs' },
    { key: 'customerNumber', header: 'Cust. No.', render: (v) => String(v ?? '—') },
    { key: 'name', header: t('common.name') },
    { key: 'sector', header: 'Sector', render: (_v, row) => row.sector ? `${row.sector.code} — ${row.sector.name}` : '—' },
    { key: 'email', header: t('common.email'), render: (v) => String(v ?? '—') },
    { key: 'phone', header: t('common.phone'), render: (v) => String(v ?? '—') },
    { key: 'isActive', header: 'Status', render: (v) => v ? 'Active' : 'Inactive' },
  ], [t]);

  return (
    <CrudPage<Customer>
      title={t('page.customers.title')}
      importModule="customers"
      description={t('page.customers.description')}
      endpoint="/customers"
      columns={columns}
      emptyTitle={t('page.customers.emptyTitle')}
      emptyDescription={t('page.customers.emptyDescription')}
      renderForm={({ item, onClose, onSubmit, isLoading }) => (
        <CustomerForm item={item} onClose={onClose} onSubmit={onSubmit} isLoading={isLoading} />
      )}
    />
  );
}
