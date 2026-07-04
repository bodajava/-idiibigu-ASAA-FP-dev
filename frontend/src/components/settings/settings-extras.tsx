'use client';

/**
 * Extended settings sections:
 *  - AccountSection:    self-service profile + password change
 *  - CompanyTaxSection: legal/tax registration + business location
 *  - EInvoiceSection:   e-invoicing config (Egyptian ETA & others) with an
 *                       invoice-types manager
 *
 * Mounted from app/(dashboard)/settings/page.tsx.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  User,
  Lock,
  Save,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  FileText,
  MapPin,
  ReceiptText,
  Plus,
  Trash2,
  HelpCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { apiGet, apiPatch, apiPost, apiPut } from '@/lib/api';
import { useI18n } from '@/lib/i18n/i18n-context';
import { resetOnboarding } from '@/components/onboarding/onboarding-wizard';

// ─────────────────────────────────────────────────────────────────────────────
// Shared bits
// ─────────────────────────────────────────────────────────────────────────────

function SectionCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-slate-100 px-6 py-4">
        <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
          {icon}
        </span>
        <div>
          <h2 className="text-sm font-bold text-slate-800">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{description}</p>
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  'h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500';

function Msg({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold ${
        ok
          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
          : 'bg-red-50 border-red-200 text-red-700'
      }`}
    >
      {ok ? (
        <CheckCircle className="h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0" />
      )}
      {text}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. My Account
// ─────────────────────────────────────────────────────────────────────────────

export function AccountSection() {
  const { t } = useI18n();
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newPass2, setNewPass2] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(`${user.firstName ?? ''} ${user.lastName ?? ''}`.trim());
    setEmail(user.email ?? '');
  }, [user]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      await apiPatch('/auth/profile', {
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      setProfileMsg({ ok: true, text: t('page.settings.savedSuccess') });
    } catch (err) {
      setProfileMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPass.length < 6) {
      setPassMsg({ ok: false, text: t('settings.passwordTooShort') });
      return;
    }
    if (newPass !== newPass2) {
      setPassMsg({ ok: false, text: t('settings.passwordMismatch') });
      return;
    }
    setSavingPass(true);
    try {
      await apiPost('/auth/change-password', {
        currentPassword: curPass,
        newPassword: newPass,
      });
      setPassMsg({ ok: true, text: t('settings.passwordChanged') });
      setCurPass('');
      setNewPass('');
      setNewPass2('');
    } catch (err) {
      setPassMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed',
      });
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <SectionCard
      icon={<User className="h-4 w-4" />}
      title={t('settings.myAccount')}
      description={t('settings.myAccountDesc')}
    >
      {/* Profile */}
      <form onSubmit={(e) => void saveProfile(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={t('page.settings.fullName')}>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={160} />
          </Field>
          <Field label={t('page.settings.emailAddress')}>
            <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={190} dir="ltr" />
          </Field>
          <Field label={t('settings.phone')}>
            <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={40} dir="ltr" />
          </Field>
        </div>
        {profileMsg && <Msg {...profileMsg} />}
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={savingProfile} className="flex items-center gap-1.5">
            {savingProfile ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {t('settings.saveProfile')}
          </Button>
        </div>
      </form>

      {/* Password */}
      <form onSubmit={(e) => void changePassword(e)} className="mt-6 space-y-4 border-t border-slate-100 pt-5">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Lock className="h-3.5 w-3.5" /> {t('settings.changePassword')}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={t('settings.currentPassword')}>
            <input className={inputCls} type={showPass ? 'text' : 'password'} value={curPass} onChange={(e) => setCurPass(e.target.value)} required dir="ltr" />
          </Field>
          <Field label={t('settings.newPassword')}>
            <input className={inputCls} type={showPass ? 'text' : 'password'} value={newPass} onChange={(e) => setNewPass(e.target.value)} required minLength={6} dir="ltr" />
          </Field>
          <Field label={t('settings.confirmPassword')}>
            <input className={inputCls} type={showPass ? 'text' : 'password'} value={newPass2} onChange={(e) => setNewPass2(e.target.value)} required dir="ltr" />
          </Field>
        </div>
        {passMsg && <Msg {...passMsg} />}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowPass((s) => !s)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPass ? t('settings.hidePasswords') : t('settings.showPasswords')}
          </button>
          <Button type="submit" size="sm" disabled={savingPass} className="flex items-center gap-1.5">
            {savingPass ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
            {t('settings.changePassword')}
          </Button>
        </div>
      </form>

      {/* Onboarding replay */}
      <div className="mt-6 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={resetOnboarding}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          {t('settings.showTour')}
        </button>
      </div>
    </SectionCard>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Company & Tax (legal + location)
// ─────────────────────────────────────────────────────────────────────────────

interface OrgSettings {
  location: Record<string, string>;
  tax: Record<string, string>;
  einvoice: EInvoiceConfig;
}

interface InvoiceType {
  code: string;
  name: string;
  country: string;
  enabled: boolean;
}

interface EInvoiceConfig {
  enabled: boolean;
  country: string;
  environment: string;
  etaClientId: string;
  etaClientSecret: string;
  activityCode: string;
  branchCode: string;
  invoiceTypes: InvoiceType[];
}

const COUNTRIES: [string, string][] = [
  ['EG', 'Egypt — مصر'],
  ['SA', 'Saudi Arabia — السعودية'],
  ['AE', 'UAE — الإمارات'],
  ['KW', 'Kuwait — الكويت'],
  ['QA', 'Qatar — قطر'],
  ['JO', 'Jordan — الأردن'],
  ['MA', 'Morocco — المغرب'],
  ['OTHER', 'Other — أخرى'],
];

export function CompanyTaxSection() {
  const { t } = useI18n();
  const { activeCompanyId } = useAuth();

  const [legalName, setLegalName] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [country, setCountry] = useState('EG');
  const [city, setCity] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [commercialReg, setCommercialReg] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!activeCompanyId) return;
    setLoading(true);
    try {
      const [companyRes, orgRes] = await Promise.all([
        apiGet<{ legalName?: string; taxNumber?: string }>(`/companies/${activeCompanyId}`),
        apiGet<OrgSettings>('/org-settings'),
      ]);
      setLegalName(companyRes.legalName ?? '');
      setTaxNumber(companyRes.taxNumber ?? '');
      const loc = orgRes.location ?? {};
      setCountry(loc.country ?? 'EG');
      setCity(loc.city ?? '');
      setGovernorate(loc.governorate ?? '');
      setAddress(loc.address ?? '');
      setPostalCode(loc.postalCode ?? '');
      setCommercialReg((orgRes.tax ?? {}).commercialRegistration ?? '');
    } catch {
      /* first run — empty */
    } finally {
      setLoading(false);
    }
  }, [activeCompanyId]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCompanyId) return;
    setMsg(null);
    setSaving(true);
    try {
      await Promise.all([
        apiPatch(`/companies/${activeCompanyId}`, {
          legalName: legalName.trim() || undefined,
          taxNumber: taxNumber.trim() || undefined,
        }),
        apiPut('/org-settings', {
          location: { country, city, governorate, address, postalCode },
          tax: { commercialRegistration: commercialReg, taxNumber },
        }),
      ]);
      setMsg({ ok: true, text: t('page.settings.savedSuccess') });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Failed' });
    } finally {
      setSaving(false);
    }
  };

  if (!activeCompanyId) return null;

  return (
    <SectionCard
      icon={<FileText className="h-4 w-4" />}
      title={t('settings.companyTax')}
      description={t('settings.companyTaxDesc')}
    >
      {loading ? (
        <div className="py-6 text-center text-sm text-slate-400">{t('common.loading')}</div>
      ) : (
        <form onSubmit={(e) => void save(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('settings.legalName')}>
              <input className={inputCls} value={legalName} onChange={(e) => setLegalName(e.target.value)} maxLength={220} />
            </Field>
            <Field label={t('settings.taxNumber')}>
              <input className={inputCls} value={taxNumber} onChange={(e) => setTaxNumber(e.target.value)} maxLength={80} dir="ltr" />
            </Field>
            <Field label={t('settings.commercialReg')}>
              <input className={inputCls} value={commercialReg} onChange={(e) => setCommercialReg(e.target.value)} maxLength={80} dir="ltr" />
            </Field>
            <Field label={t('settings.country')}>
              <select className={inputCls} value={country} onChange={(e) => setCountry(e.target.value)}>
                {COUNTRIES.map(([code, label]) => (
                  <option key={code} value={code}>{label}</option>
                ))}
              </select>
            </Field>
            <Field label={t('settings.governorate')}>
              <input className={inputCls} value={governorate} onChange={(e) => setGovernorate(e.target.value)} maxLength={120} />
            </Field>
            <Field label={t('settings.city')}>
              <input className={inputCls} value={city} onChange={(e) => setCity(e.target.value)} maxLength={120} />
            </Field>
            <Field label={t('settings.postalCode')}>
              <input className={inputCls} value={postalCode} onChange={(e) => setPostalCode(e.target.value)} maxLength={20} dir="ltr" />
            </Field>
          </div>
          <Field label={t('settings.address')}>
            <textarea
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              maxLength={500}
            />
          </Field>
          {msg && <Msg {...msg} />}
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={saving} className="flex items-center gap-1.5">
              {saving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <MapPin className="h-3.5 w-3.5" />}
              {t('page.settings.saveChanges')}
            </Button>
          </div>
        </form>
      )}
    </SectionCard>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. E-Invoicing
// ─────────────────────────────────────────────────────────────────────────────

export function EInvoiceSection() {
  const { t } = useI18n();
  const { activeCompanyId } = useAuth();

  const [cfg, setCfg] = useState<EInvoiceConfig | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [newType, setNewType] = useState({ code: '', name: '', country: 'EG' });

  const load = useCallback(async () => {
    if (!activeCompanyId) return;
    try {
      const res = await apiGet<OrgSettings>('/org-settings');
      setCfg(res.einvoice);
    } catch {
      /* ignore */
    }
  }, [activeCompanyId]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!cfg) return;
    setMsg(null);
    setSaving(true);
    try {
      await apiPut('/org-settings', { einvoice: cfg });
      setMsg({ ok: true, text: t('page.settings.savedSuccess') });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Failed' });
    } finally {
      setSaving(false);
    }
  };

  const addType = () => {
    if (!cfg || !newType.code.trim() || !newType.name.trim()) return;
    setCfg({
      ...cfg,
      invoiceTypes: [
        ...cfg.invoiceTypes,
        { ...newType, code: newType.code.trim().toUpperCase(), name: newType.name.trim(), enabled: true },
      ],
    });
    setNewType({ code: '', name: '', country: cfg.country });
  };

  if (!activeCompanyId || !cfg) return null;

  return (
    <SectionCard
      icon={<ReceiptText className="h-4 w-4" />}
      title={t('settings.einvoice')}
      description={t('settings.einvoiceDesc')}
    >
      <div className="space-y-5">
        {/* Enable + country + environment */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={t('settings.einvoiceEnabled')}>
            <select
              className={inputCls}
              value={cfg.enabled ? '1' : '0'}
              onChange={(e) => setCfg({ ...cfg, enabled: e.target.value === '1' })}
            >
              <option value="0">{t('common.disabled')}</option>
              <option value="1">{t('common.enabled')}</option>
            </select>
          </Field>
          <Field label={t('settings.country')}>
            <select className={inputCls} value={cfg.country} onChange={(e) => setCfg({ ...cfg, country: e.target.value })}>
              {COUNTRIES.map(([code, label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label={t('settings.einvoiceEnv')}>
            <select className={inputCls} value={cfg.environment} onChange={(e) => setCfg({ ...cfg, environment: e.target.value })}>
              <option value="sandbox">{t('settings.envSandbox')}</option>
              <option value="production">{t('settings.envProduction')}</option>
            </select>
          </Field>
        </div>

        {/* Egyptian ETA credentials */}
        {cfg.country === 'EG' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('settings.etaConfig')}
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="ETA Client ID">
                <input className={inputCls} value={cfg.etaClientId} onChange={(e) => setCfg({ ...cfg, etaClientId: e.target.value })} dir="ltr" />
              </Field>
              <Field label="ETA Client Secret">
                <input className={inputCls} type="password" value={cfg.etaClientSecret} onChange={(e) => setCfg({ ...cfg, etaClientSecret: e.target.value })} dir="ltr" />
              </Field>
              <Field label={t('settings.activityCode')}>
                <input className={inputCls} value={cfg.activityCode} onChange={(e) => setCfg({ ...cfg, activityCode: e.target.value })} dir="ltr" />
              </Field>
              <Field label={t('settings.branchCode')}>
                <input className={inputCls} value={cfg.branchCode} onChange={(e) => setCfg({ ...cfg, branchCode: e.target.value })} dir="ltr" />
              </Field>
            </div>
          </div>
        )}

        {/* Invoice types manager */}
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            {t('settings.invoiceTypes')}
          </h4>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {cfg.invoiceTypes.map((it, idx) => (
              <div
                key={`${it.code}-${idx}`}
                className="flex items-center gap-3 border-b border-slate-100 bg-white px-4 py-2.5 text-sm last:border-b-0"
              >
                <span className="w-10 rounded bg-slate-100 px-1.5 py-0.5 text-center font-mono text-xs font-bold text-slate-600">
                  {it.code}
                </span>
                <span className="flex-1 font-semibold text-slate-700">{it.name}</span>
                <span className="text-[10px] font-bold text-slate-400">{it.country}</span>
                <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <input
                    type="checkbox"
                    checked={it.enabled}
                    onChange={(e) => {
                      const next = [...cfg.invoiceTypes];
                      next[idx] = { ...it, enabled: e.target.checked };
                      setCfg({ ...cfg, invoiceTypes: next });
                    }}
                    className="h-3.5 w-3.5 accent-emerald-600"
                  />
                  {t('common.enabled')}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setCfg({ ...cfg, invoiceTypes: cfg.invoiceTypes.filter((_, i) => i !== idx) })
                  }
                  className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {/* Add new type */}
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-3">
              <input
                className="h-8 w-16 rounded-lg border border-slate-200 px-2 text-center font-mono text-xs font-bold"
                placeholder={t('settings.typeCode')}
                value={newType.code}
                onChange={(e) => setNewType({ ...newType, code: e.target.value })}
                maxLength={4}
              />
              <input
                className="h-8 flex-1 rounded-lg border border-slate-200 px-2 text-sm"
                placeholder={t('settings.typeName')}
                value={newType.name}
                onChange={(e) => setNewType({ ...newType, name: e.target.value })}
                maxLength={80}
              />
              <select
                className="h-8 rounded-lg border border-slate-200 px-1 text-xs"
                value={newType.country}
                onChange={(e) => setNewType({ ...newType, country: e.target.value })}
              >
                {COUNTRIES.map(([code]) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addType}
                className="flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" /> {t('settings.addType')}
              </button>
            </div>
          </div>
        </div>

        {msg && <Msg {...msg} />}
        <div className="flex justify-end">
          <Button size="sm" disabled={saving} onClick={() => void save()} className="flex items-center gap-1.5">
            {saving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {t('page.settings.saveChanges')}
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
