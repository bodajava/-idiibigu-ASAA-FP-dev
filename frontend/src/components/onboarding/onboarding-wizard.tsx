'use client';

import React, { useEffect, useState } from 'react';
import {
  Rocket,
  KeyRound,
  UserCog,
  Building2,
  LayoutDashboard,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  X,
  Copy,
  CheckCircle2,
  Database,
  FileText,
  Wallet,
  TrendingUp,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/i18n-context';

export const ONBOARDING_KEY = 'idiibi-onboarding-v1';

/** Re-open the onboarding tour (used from Settings). */
export function resetOnboarding(): void {
  try {
    localStorage.removeItem(ONBOARDING_KEY);
    window.dispatchEvent(new CustomEvent('idiibi:show-onboarding'));
  } catch {
    /* ignore */
  }
}

interface StepDef {
  icon: React.ReactNode;
  titleEn: string;
  titleAr: string;
  body: (locale: string, copied: boolean, onCopy: () => void) => React.ReactNode;
}

function Row({ children }: { children: React.ReactNode }) {
  return <li className="flex items-start gap-2 leading-relaxed">{children}</li>;
}

export function OnboardingWizard() {
  const { locale } = useI18n();
  const isAr = locale === 'ar';
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(ONBOARDING_KEY)) setVisible(true);
    } catch {
      /* ignore */
    }
    const show = () => {
      setStep(0);
      setVisible(true);
    };
    window.addEventListener('idiibi:show-onboarding', show);
    return () => window.removeEventListener('idiibi:show-onboarding', show);
  }, []);

  const finish = () => {
    try {
      localStorage.setItem(ONBOARDING_KEY, new Date().toISOString());
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  const copyCreds = () => {
    void navigator.clipboard?.writeText('admin@idiibi.com / Admin@123456');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const steps: StepDef[] = [
    // ── 1. Welcome ──────────────────────────────────────────────
    {
      icon: <Rocket className="h-6 w-6" />,
      titleEn: 'Welcome to idiibi FPA pro',
      titleAr: 'مرحباً بك في idiibi FPA pro',
      body: (l) =>
        l === 'ar' ? (
          <div className="space-y-3">
            <p>
              نظام متكامل <b>للتخطيط والتحليل المالي (FP&amp;A)</b> يعمل بالكامل على
              جهازك — الموازنات، التنبؤات، تحليل الانحرافات، التقارير، وإدارة
              بيانات التصنيع والمبيعات.
            </p>
            <p>
              هذه الجولة السريعة (دقيقة واحدة) ستعرّفك على بيانات الدخول الأولى
              وكيفية تأمين حسابك وإعداد شركتك.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p>
              A complete <b>Financial Planning &amp; Analysis</b> suite running
              fully on your machine — budgets, forecasts, variance analysis,
              reports, and manufacturing &amp; sales master data.
            </p>
            <p>
              This one-minute tour covers your first login credentials, securing
              your account, and setting up your company.
            </p>
          </div>
        ),
    },
    // ── 2. Demo credentials ─────────────────────────────────────
    {
      icon: <KeyRound className="h-6 w-6" />,
      titleEn: 'First-time login (demo account)',
      titleAr: 'الدخول لأول مرة (الحساب التجريبي)',
      body: (l, copiedNow, onCopy) => (
        <div className="space-y-3">
          {l === 'ar' ? (
            <p>استخدم بيانات الحساب التجريبي التالية لتسجيل الدخول لأول مرة:</p>
          ) : (
            <p>Use the demo administrator account for your first sign-in:</p>
          )}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-mono text-sm" dir="ltr">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div>
                  <span className="text-slate-500">Email:&nbsp;&nbsp;&nbsp;</span>
                  <b>admin@idiibi.com</b>
                </div>
                <div>
                  <span className="text-slate-500">Password:</span>{' '}
                  <b>Admin@123456</b>
                </div>
              </div>
              <button
                onClick={onCopy}
                className="flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                {copiedNow ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedNow ? (l === 'ar' ? 'تم النسخ' : 'Copied') : l === 'ar' ? 'نسخ' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            {l === 'ar'
              ? 'مهم جداً: غيّر كلمة المرور هذه فور أول تسجيل دخول — الخطوة التالية توضح الطريقة.'
              : 'Important: change this password immediately after your first login — the next step shows how.'}
          </div>
        </div>
      ),
    },
    // ── 3. Change password & account ────────────────────────────
    {
      icon: <UserCog className="h-6 w-6" />,
      titleEn: 'Securing your account',
      titleAr: 'تأمين حسابك',
      body: (l) =>
        l === 'ar' ? (
          <ul className="space-y-2.5 text-sm">
            <Row>
              <span className="font-bold text-emerald-600">١.</span>
              <span>
                افتح <b>الإعدادات</b> من القائمة الجانبية ثم قسم{' '}
                <b>«حسابي»</b>.
              </span>
            </Row>
            <Row>
              <span className="font-bold text-emerald-600">٢.</span>
              <span>
                في بطاقة <b>«تغيير كلمة المرور»</b>: أدخل كلمة المرور الحالية ثم
                الجديدة واضغط حفظ.
              </span>
            </Row>
            <Row>
              <span className="font-bold text-emerald-600">٣.</span>
              <span>
                من نفس القسم يمكنك تعديل <b>الاسم والبريد الإلكتروني والهاتف</b>{' '}
                الخاصين بالحساب.
              </span>
            </Row>
            <Row>
              <span className="font-bold text-emerald-600">٤.</span>
              <span>
                لإضافة مستخدمين جدد بصلاحيات مختلفة: صفحة <b>«المستخدمون»</b> من
                القائمة الجانبية.
              </span>
            </Row>
          </ul>
        ) : (
          <ul className="space-y-2.5 text-sm">
            <Row>
              <span className="font-bold text-emerald-600">1.</span>
              <span>
                Open <b>Settings</b> from the sidebar, then the <b>My Account</b>{' '}
                section.
              </span>
            </Row>
            <Row>
              <span className="font-bold text-emerald-600">2.</span>
              <span>
                In <b>Change Password</b>: enter your current password, the new
                one, and save.
              </span>
            </Row>
            <Row>
              <span className="font-bold text-emerald-600">3.</span>
              <span>
                The same section lets you update your <b>name, email and phone</b>.
              </span>
            </Row>
            <Row>
              <span className="font-bold text-emerald-600">4.</span>
              <span>
                To add more users with different roles, use the <b>Users</b> page.
              </span>
            </Row>
          </ul>
        ),
    },
    // ── 4. Company / tax / e-invoice setup ──────────────────────
    {
      icon: <Building2 className="h-6 w-6" />,
      titleEn: 'Company, tax & e-invoicing setup',
      titleAr: 'إعداد الشركة والضرائب والفاتورة الإلكترونية',
      body: (l) =>
        l === 'ar' ? (
          <ul className="space-y-2.5 text-sm">
            <Row>
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>ملف الشركة:</b> الاسم، الاسم القانوني، العملة، بداية السنة
                المالية — من الإعدادات.
              </span>
            </Row>
            <Row>
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>البيانات الضريبية والموقع:</b> رقم التسجيل الضريبي، العنوان،
                الدولة والمحافظة — قسم «الشركة والضرائب».
              </span>
            </Row>
            <Row>
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>الفاتورة الإلكترونية:</b> إعدادات منظومة الفاتورة المصرية
                (ETA) أو غيرها، مع إدارة أنواع الفواتير (فاتورة، إشعار دائن/مدين،
                إيصال) وإضافة أنواع مخصصة لأي دولة.
              </span>
            </Row>
          </ul>
        ) : (
          <ul className="space-y-2.5 text-sm">
            <Row>
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>Company profile:</b> name, legal name, currency, fiscal-year
                start — in Settings.
              </span>
            </Row>
            <Row>
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>Tax &amp; location:</b> tax registration number, address,
                country — the “Company &amp; Tax” section.
              </span>
            </Row>
            <Row>
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>E-invoicing:</b> Egyptian ETA (or other) configuration, with a
                manager for invoice types (invoice, credit/debit note, receipt)
                plus custom types for any country.
              </span>
            </Row>
          </ul>
        ),
    },
    // ── 5. Key modules & backups ────────────────────────────────
    {
      icon: <LayoutDashboard className="h-6 w-6" />,
      titleEn: 'Where everything lives',
      titleAr: 'أين تجد كل شيء',
      body: (l) =>
        l === 'ar' ? (
          <ul className="space-y-2.5 text-sm">
            <Row>
              <LayoutDashboard className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>لوحة التحكم:</b> مؤشرات الأداء والإيرادات وأفضل المنتجات
                والعملاء لحظياً.
              </span>
            </Row>
            <Row>
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>الموازنات والتنبؤات:</b> دورات موازنة كاملة مع سيناريوهات
                وطرق تنبؤ متعددة.
              </span>
            </Row>
            <Row>
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>التحليلات والتقارير:</b> انحرافات، مقارنة سنوات، قائمة دخل،
                تدفقات نقدية، وتصدير Excel.
              </span>
            </Row>
            <Row>
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>النسخ الاحتياطي:</b> برنامج اللانشر ينسخ قاعدة البيانات
                تلقائياً عند كل تشغيل ويومياً، مع أدوات استعادة وإصلاح كاملة في
                تبويب Database.
              </span>
            </Row>
          </ul>
        ) : (
          <ul className="space-y-2.5 text-sm">
            <Row>
              <LayoutDashboard className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>Dashboard:</b> live KPIs, revenue trends, top products &amp;
                customers.
              </span>
            </Row>
            <Row>
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>Budgets &amp; Forecasts:</b> full budget cycles with scenarios
                and multiple forecasting methods.
              </span>
            </Row>
            <Row>
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>Analytics &amp; Reports:</b> variance, year-over-year, P&amp;L,
                cash-flow, Excel export.
              </span>
            </Row>
            <Row>
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <b>Backups:</b> the launcher backs up your database automatically
                on every start and daily, with full restore &amp; repair tools in
                its Database tab.
              </span>
            </Row>
          </ul>
        ),
    },
  ];

  if (!visible) return null;

  const s = steps[step];
  const last = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-l from-emerald-600 to-emerald-700 px-6 py-4 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            {s.icon}
          </span>
          <div className="flex-1">
            <h2 className="text-base font-bold">{isAr ? s.titleAr : s.titleEn}</h2>
            <p className="text-[11px] text-emerald-100">
              {isAr
                ? `الخطوة ${step + 1} من ${steps.length}`
                : `Step ${step + 1} of ${steps.length}`}
            </p>
          </div>
          <button
            onClick={finish}
            className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/10 hover:text-white"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-[220px] px-6 py-5 text-sm text-slate-700">
          {s.body(locale, copied, copyCreds)}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`h-2 rounded-full transition-all ${
                  i === step ? 'w-6 bg-emerald-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
                aria-label={`Step ${i + 1}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                {isAr ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
                {isAr ? 'السابق' : 'Back'}
              </button>
            )}
            <button
              onClick={() => (last ? finish() : setStep(step + 1))}
              className="flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              {last
                ? isAr
                  ? 'ابدأ الاستخدام 🚀'
                  : 'Get started 🚀'
                : isAr
                  ? 'التالي'
                  : 'Next'}
              {!last &&
                (isAr ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
