'use client';

import React, { useState, useMemo } from 'react';
import { CrudPage } from '@/components/crud-page';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n/i18n-context';
import type { Column } from '@/components/ui/table-wrapper';
import type { CustomerSector } from '@/types/api';

interface FormProps { item: CustomerSector | null; onClose: () => void; onSubmit: (p: Record<string, unknown>) => Promise<void>; isLoading: boolean; }

function SectorForm({ item, onClose, onSubmit, isLoading }: FormProps) {
  const { t } = useI18n();
  const [code, setCode] = useState(item?.code ?? '');
  const [name, setName] = useState(item?.name ?? '');
  const [description, setDescription] = useState(item?.description ?? '');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      code,
      name,
      description: description || undefined,
      ...(item ? { version: item.version } : {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input id="sector-code" label={t('page.customerSectors.sectorCode')} required value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. RETAIL" />
      <Input id="sector-name" label={t('page.customerSectors.sectorName')} required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Retail" />
      <Input id="sector-desc" label={t('common.description')} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" />
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
        <Button variant="outline" size="sm" type="button" onClick={onClose}>{t('common.cancel')}</Button>
        <Button size="sm" type="submit" isLoading={isLoading}>{item ? t('common.saveChanges') : t('page.customerSectors.createSector')}</Button>
      </div>
    </form>
  );
}

import { Button } from '@/components/ui/button';

export default function CustomerSectorsPage() {
  const { t } = useI18n();
  const columns: Column<CustomerSector>[] = useMemo(() => [
    { key: 'code', header: t('page.customerSectors.sectorCode'), className: 'font-mono text-xs' },
    { key: 'name', header: t('page.customerSectors.sectorName') },
    { key: 'description', header: t('common.description'), render: (v) => String(v ?? '—') },
    { key: 'isActive', header: t('common.status'), render: (v) => v ? 'Active' : 'Inactive' },
  ], [t]);

  return (
    <CrudPage<CustomerSector>
      title={t('page.customerSectors.title')}
      importModule="customer-sectors"
      description={t('page.customerSectors.description')}
      endpoint="/customer-sectors"
      columns={columns}
      emptyTitle={t('page.customerSectors.emptyTitle')}
      emptyDescription={t('page.customerSectors.emptyDescription')}
      renderForm={({ item, onClose, onSubmit, isLoading }) => (
        <SectorForm item={item} onClose={onClose} onSubmit={onSubmit} isLoading={isLoading} />
      )}
    />
  );
}
