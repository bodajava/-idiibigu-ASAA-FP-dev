'use client';

/**
 * First-run Setup Wizard (معالج الإعداد الأولي)
 *
 * Shown automatically when the backend reports an uninitialized system
 * (no users). Creates the customer's own tenant, company and administrator
 * account — replacing the old automatic demo seed.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Rocket,
  Building2,
  UserCog,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Database,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/i18n-context';

type Status = {
  dbOk: boolean;
  initialized: boolean;
  message?: string;
};

const CURRENCIES = ['EGP', 'USD', 'EUR', 'SAR', 'AED', 'KWD', 'QAR', 'JOD', 'MAD'];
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
const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const inputCls =
  'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500';

export default function SetupPage() {
  const router = useRouter();
  const { locale } = useI18n();
  const isAr = locale === 'ar';
  const tr = (ar: string, en: string) => (isAr ? ar : en);

  const [status, setStatus] = useState<Status | null>(null);
  const [checking, setChecking] = useState(true);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Form state
  const [companyName, setCompanyName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [currency, setCurrency] = useState('EGP');
  const [country, setCountry] = useState('EG');
  const [fiscalMonth, setFiscalMonth] = useState(1);
  const [taxNumber, setTaxNumber] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [showPass, setShowPass] = useState(false);

  const checkStatus = useCallback(async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/setup/status', { cache: 'no-store' });
      const s = (await res.json()) as Status;
      setStatus(s);
      if (s.initialized) router.replace('/login');
    } catch {
      setStatus({ dbOk: false, initialized: false, message: 'Server unreachable' });
    } finally {
      setChecking(false);
    }
  }, [router]);

  useEffect(() => { void checkStatus(); }, [checkStatus]);

  const validStep1 = companyName.trim().length >= 2;
  const validStep2 =
    adminName.trim().length >= 2 &&
    /.+@.+\..+/.test(adminEmail) &&
    pass.length >= 6 &&
    pass === pass2;

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/setup/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: companyName.trim(),
          legalName: legalName.trim() || undefined,
          currency,
          country,
          fiscalYearStartMonth: fiscalMonth,
          taxNumber: taxNumber.trim() || undefined,
          adminName: adminName.trim(),
          adminEmail: adminEmail.trim(),
          adminPassword: pass,
        }),
      });
      const body = (await res.json()) as { success?: boolean; message?: string | string[] };
      if (!res.ok || !body.success) {
        const m = Array.isArray(body.message) ? body.message.join(' • ') : body.message;
        throw new Error(m || `HTTP ${res.status}`);
      }
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Setup failed');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Screens ────────────────────────────────────────────────────────────────

  if (checking) {
    return (
      <Shell isAr={isAr}>
        <div className="flex flex-col items-center gap-3 py-10 text-slate-500">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <p className="text-sm font-semibold">{tr('جارٍ فحص النظام…', 'Checking system…')}</p>
        </div>
      </Shell>
    );
  }

  if (status && !status.dbOk) {
    return (
      <Shell isAr={isAr}>
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <Database className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-bold text-slate-800">
            {tr('قاعدة البيانات غير جاهزة', 'Database not ready')}
          </h2>
          <p className="max-w-sm text-sm text-slate-500">
            {tr(
              'افتح برنامج idiibi FPA Launcher واذهب إلى الإعدادات ثم اضغط «Run Check» لإعادة تهيئة قاعدة البيانات، ثم أعد المحاولة هنا.',
              'Open the idiibi FPA Launcher, go to Settings and press “Run Check” to re-initialize the database, then retry here.',
            )}
          </p>
          <button
            onClick={() => void checkStatus()}
            className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <RefreshCw className="h-4 w-4" /> {tr('إعادة الفحص', 'Retry check')}
          </button>
        </div>
      </Shell>
    );
  }

  if (done) {
    return (
      <Shell isAr={isAr}>
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h2 className="text-xl font-bold text-slate-800">
            {tr('تم إعداد النظام بنجاح! 🎉', 'System ready! 🎉')}
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-slate-500">
            {tr(
              `تم إنشاء شركة «${companyName}» وحساب المدير الخاص بك. سجّل الدخول الآن باستخدام بريدك وكلمة المرور التي اخترتها.`,
              `“${companyName}” and your administrator account were created. Sign in now with the email and password you chose.`,
            )}
          </p>
          <div className="rounded-lg bg-slate-100 px-4 py-2 font-mono text-sm text-slate-700" dir="ltr">
            {adminEmail}
          </div>
          <button
            onClick={() => router.push('/login')}
            className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            {tr('الذهاب لتسجيل الدخول', 'Go to sign in')}
            {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
      </Shell>
    );
  }

  const steps = [
    tr('مرحباً', 'Welcome'),
    tr('بيانات الشركة', 'Company'),
    tr('حساب المدير', 'Admin account'),
    tr('مراجعة وتنفيذ', 'Review & finish'),
  ];

  return (
    <Shell isAr={isAr}>
      {/* Progress */}
      <div className="mb-6 flex items-center justify-center gap-2">
        {steps.map((label, i) => (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  i < step
                    ? 'bg-emerald-600 text-white'
                    : i === step
                      ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-600'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                {i < step ? '✓' : i + 1}
              </span>
              <span className={`text-[10px] font-semibold ${i === step ? 'text-emerald-700' : 'text-slate-400'}`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && <div className="mb-4 h-px w-8 bg-slate-200" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step content */}
      {step === 0 && (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Rocket className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-bold text-slate-800">
            {tr('مرحباً بك في idiibi FPA pro', 'Welcome to idiibi FPA pro')}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-500">
            {tr(
              'هذا هو التشغيل الأول للنظام على هذا الجهاز. خلال دقيقة واحدة سننشئ شركتك وحساب المدير الخاص بك، وبعدها يصبح النظام جاهزاً للعمل بالكامل.',
              'This is the first run on this machine. In about a minute we will create your company and your administrator account, and the system will be fully ready.',
            )}
          </p>
          <ul className="space-y-1.5 text-sm text-slate-600">
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> {tr('قاعدة البيانات جاهزة ومتصلة', 'Database is ready and connected')}</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> {tr('بياناتك تبقى على جهازك فقط', 'Your data stays on your machine only')}</li>
          </ul>
        </div>
      )}

      {step === 1 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldW label={tr('اسم الشركة *', 'Company name *')} full>
            <input className={inputCls} value={companyName} onChange={(e) => setCompanyName(e.target.value)} maxLength={180} autoFocus />
          </FieldW>
          <FieldW label={tr('الاسم القانوني (اختياري)', 'Legal name (optional)')} full>
            <input className={inputCls} value={legalName} onChange={(e) => setLegalName(e.target.value)} maxLength={220} />
          </FieldW>
          <FieldW label={tr('العملة الافتراضية', 'Default currency')}>
            <select className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </FieldW>
          <FieldW label={tr('الدولة', 'Country')}>
            <select className={inputCls} value={country} onChange={(e) => setCountry(e.target.value)}>
              {COUNTRIES.map(([code, l]) => <option key={code} value={code}>{l}</option>)}
            </select>
          </FieldW>
          <FieldW label={tr('بداية السنة المالية', 'Fiscal year starts')}>
            <select className={inputCls} value={fiscalMonth} onChange={(e) => setFiscalMonth(Number(e.target.value))}>
              {(isAr ? MONTHS_AR : MONTHS_EN).map((m, i) => (
                <option key={m} value={i + 1}>{i + 1} — {m}</option>
              ))}
            </select>
          </FieldW>
          <FieldW label={tr('رقم التسجيل الضريبي (اختياري)', 'Tax number (optional)')}>
            <input className={inputCls} value={taxNumber} onChange={(e) => setTaxNumber(e.target.value)} maxLength={80} dir="ltr" />
          </FieldW>
        </div>
      )}

      {step === 2 && (
        <div className="grid grid-cols-1 gap-4">
          <FieldW label={tr('الاسم الكامل *', 'Full name *')}>
            <input className={inputCls} value={adminName} onChange={(e) => setAdminName(e.target.value)} maxLength={160} autoFocus />
          </FieldW>
          <FieldW label={tr('البريد الإلكتروني (سيُستخدم للدخول) *', 'Email (used to sign in) *')}>
            <input className={inputCls} type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} maxLength={190} dir="ltr" />
          </FieldW>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldW label={tr('كلمة المرور (6+ أحرف) *', 'Password (6+ chars) *')}>
              <input className={inputCls} type={showPass ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} dir="ltr" />
            </FieldW>
            <FieldW label={tr('تأكيد كلمة المرور *', 'Confirm password *')}>
              <input className={inputCls} type={showPass ? 'text' : 'password'} value={pass2} onChange={(e) => setPass2(e.target.value)} dir="ltr" />
            </FieldW>
          </div>
          <button
            type="button"
            onClick={() => setShowPass((s) => !s)}
            className="flex w-fit items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPass ? tr('إخفاء', 'Hide') : tr('إظهار', 'Show')}
          </button>
          {pass && pass2 && pass !== pass2 && (
            <p className="text-xs font-semibold text-red-600">
              {tr('كلمتا المرور غير متطابقتين', 'Passwords do not match')}
            </p>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <ReviewRow icon={<Building2 className="h-4 w-4" />} k={tr('الشركة', 'Company')} v={`${companyName} · ${currency} · ${country}`} />
          <ReviewRow icon={<UserCog className="h-4 w-4" />} k={tr('المدير', 'Administrator')} v={`${adminName} — ${adminEmail}`} />
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold leading-relaxed text-amber-800">
            {tr(
              'سيتم إنشاء الحساب بكلمة المرور التي اخترتها — احتفظ بها في مكان آمن. يمكنك لاحقاً تعديل كل البيانات من صفحة الإعدادات.',
              'The account will be created with the password you chose — keep it safe. Everything can be changed later from Settings.',
            )}
          </div>
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </div>
          )}
        </div>
      )}

      {/* Nav buttons */}
      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || submitting}
          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        >
          {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          {tr('السابق', 'Back')}
        </button>

        {step < 3 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={(step === 1 && !validStep1) || (step === 2 && !validStep2)}
            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40"
          >
            {tr('التالي', 'Next')}
            {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        ) : (
          <button
            onClick={() => void submit()}
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
            {submitting ? tr('جارٍ الإعداد…', 'Setting up…') : tr('إنشاء النظام 🚀', 'Create system 🚀')}
          </button>
        )}
      </div>
    </Shell>
  );
}

// ── Layout helpers ───────────────────────────────────────────────────────────

function Shell({ isAr, children }: { isAr: boolean; children: React.ReactNode }) {
  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-md">
      <div className="mb-6 flex items-center justify-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white">i</span>
        <div className="text-center">
          <h1 className="text-base font-bold text-slate-800">idiibi FPA pro</h1>
          <p className="text-[11px] text-slate-400">
            {isAr ? 'معالج الإعداد الأولي' : 'First-run setup wizard'}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

function FieldW({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={`flex flex-col gap-1.5 ${full ? 'sm:col-span-2' : ''}`}>
      <label className="text-[11px] font-bold text-slate-500">{label}</label>
      {children}
    </div>
  );
}

function ReviewRow({ icon, k, v }: { icon: React.ReactNode; k: string; v: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600">{icon}</span>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{k}</div>
        <div className="text-sm font-semibold text-slate-700">{v}</div>
      </div>
    </div>
  );
}
