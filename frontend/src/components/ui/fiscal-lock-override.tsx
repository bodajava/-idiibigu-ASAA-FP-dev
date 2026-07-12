'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n/i18n-context';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

export interface FiscalLockOverrideProps {
  overrideEnabled: boolean;
  overrideReason: string;
  onOverrideChange: (enabled: boolean) => void;
  onReasonChange: (reason: string) => void;
  /** Show lock indicator message even when override is not enabled */
  lockedMessage?: string | null;
}

export function FiscalLockOverride({
  overrideEnabled,
  overrideReason,
  onOverrideChange,
  onReasonChange,
  lockedMessage,
}: FiscalLockOverrideProps) {
  const { user } = useAuth();
  const { t, locale } = useI18n();

  const isAdmin = user?.role?.toLowerCase().includes('admin') ?? false;
  if (!isAdmin) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20 p-4 space-y-3">
      {lockedMessage && (
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-400">
            {lockedMessage}
          </p>
        </div>
      )}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={overrideEnabled}
          onChange={(e) => onOverrideChange(e.target.checked)}
          className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
        />
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
          <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
            {t('fiscalLock.overrideAndContinue')}
          </span>
        </div>
      </label>
      {overrideEnabled && (
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            {t('fiscalLock.overrideReasonRequired')} <span className="text-red-500">*</span>
          </label>
          <textarea
            value={overrideReason}
            onChange={(e) => onReasonChange(e.target.value)}
            rows={2}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
            className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-amber-800 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
            placeholder={locale === 'ar' ? 'أدخل سبب تجاوز القفل...' : 'Enter override reason...'}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Determines if an axios error is a fiscal period lock (423) error.
 */
export function isFiscalLockError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const axiosErr = err as { response?: { status?: number; data?: { code?: string } } };
  return axiosErr.response?.status === 423 && axiosErr.response?.data?.code === 'FISCAL_PERIOD_LOCKED';
}

/**
 * Extracts the lock message from an axios error.
 */
export function getFiscalLockMessage(err: unknown): string | null {
  if (typeof err !== 'object' || err === null) return null;
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr.response?.data?.message ?? null;
}
