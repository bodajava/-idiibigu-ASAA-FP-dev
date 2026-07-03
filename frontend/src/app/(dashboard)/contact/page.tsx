'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Globe, Mail, MessageCircle, Clock, HelpCircle, Send, ChevronDown, ChevronUp,
  CheckCircle2, Copy, ExternalLink, AlertCircle, Monitor, Phone, User,
  Paperclip, X, Upload, Wifi, Cpu, Bug, Shield, Headphones,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useI18n } from '@/lib/i18n/i18n-context';
import { useToast } from '@/components/ui/toast';
import api from '@/lib/api';
import type { TranslationKey } from '@/lib/i18n/translations';

/* ─── Constants ─────────────────────────────────────────────────────── */

const SUPPORT_EMAIL = 'support@idiibi.com';
const WHATSAPP_NUMBER = '+201018719010';
const WHATSAPP_RAW = '201018719010';
const MAX_FILE_MB = 15;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

/* ─── Device Info Collector ─────────────────────────────────────────── */

function collectDeviceInfo(): Record<string, string> {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; downlink?: number };
  };
  return {
    'Browser': nav.userAgent,
    'Platform': nav.platform,
    'Language': nav.language,
    'Screen Resolution': `${screen.width} × ${screen.height}`,
    'Viewport Size': `${window.innerWidth} × ${window.innerHeight}`,
    'Color Depth': `${screen.colorDepth}-bit`,
    'Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,
    'Online': nav.onLine ? 'Yes' : 'No',
    'Cookies Enabled': nav.cookieEnabled ? 'Yes' : 'No',
    'RAM': nav.deviceMemory ? `${nav.deviceMemory} GB` : 'Unknown',
    'CPU Cores': String(nav.hardwareConcurrency || 'Unknown'),
    'Network': nav.connection?.effectiveType ?? 'Unknown',
    'Connection Speed': nav.connection?.downlink ? `${nav.connection.downlink} Mbps` : 'Unknown',
    'App URL': window.location.href,
    'Reported At': new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo' }) + ' (Cairo)',
  };
}

/* ─── App Error Collector ───────────────────────────────────────────── */

const capturedErrors: string[] = [];
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    capturedErrors.push(`[ERROR] ${e.message} @ ${e.filename}:${e.lineno}:${e.colno}`);
    if (capturedErrors.length > 20) capturedErrors.shift();
  });
  window.addEventListener('unhandledrejection', (e) => {
    capturedErrors.push(`[UNHANDLED] ${String(e.reason)}`);
    if (capturedErrors.length > 20) capturedErrors.shift();
  });
}

/* ─── FAQ Item ──────────────────────────────────────────────────────── */

function FaqItem({ questionKey, answerKey, t }: {
  questionKey: TranslationKey;
  answerKey: TranslationKey;
  t: (k: TranslationKey) => string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 text-start text-sm font-medium text-card-foreground hover:bg-secondary/50 transition-colors cursor-pointer"
        aria-expanded={open}
      >
        <span>{t(questionKey)}</span>
        {open ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">{t(answerKey)}</div>
      )}
    </div>
  );
}

/* ─── Copy Button ───────────────────────────────────────────────────── */

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handle = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <Button size="sm" variant="ghost" onClick={handle}>
      {copied ? <><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> {label ?? 'Copy'}</>}
    </Button>
  );
}

/* ─── Section Header ────────────────────────────────────────────────── */

function SectionHeader({ icon, label, color = 'primary' }: { icon: React.ReactNode; label: string; color?: string }) {
  return (
    <h2 className="text-base font-semibold text-card-foreground mb-4 flex items-center gap-2">
      <span className={`flex h-7 w-7 items-center justify-center rounded-lg bg-${color}/10 text-${color}`}>
        {icon}
      </span>
      {label}
    </h2>
  );
}

/* ─── File Attachment ───────────────────────────────────────────────── */

interface AttachmentInfo {
  name: string;
  mime: string;
  size: number;
  base64: string;
  preview?: string;
}

function FileAttachmentZone({ value, onChange }: {
  value: AttachmentInfo | null;
  onChange: (v: AttachmentInfo | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { error: toastError } = useToast();

  const processFile = useCallback((file: File) => {
    if (file.size > MAX_FILE_BYTES) {
      toastError(`File too large. Maximum size is ${MAX_FILE_MB} MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const base64 = dataUrl.split(',')[1];
      const preview = file.type.startsWith('image/') ? dataUrl : undefined;
      onChange({ name: file.name, mime: file.type, size: file.size, base64, preview });
    };
    reader.readAsDataURL(file);
  }, [onChange, toastError]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const formatSize = (bytes: number) =>
    bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  if (value) {
    return (
      <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20">
        {value.preview
          ? <img src={value.preview} alt="preview" className="h-20 w-20 rounded-lg object-cover shrink-0 border border-emerald-200" />
          : <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30 shrink-0"><Paperclip className="h-8 w-8 text-emerald-600" /></div>
        }
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-card-foreground truncate">{value.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{formatSize(value.size)} • {value.mime}</p>
          <Button size="sm" variant="ghost" className="mt-2 text-red-500 hover:text-red-600 h-7 px-2 gap-1" onClick={() => onChange(null)}>
            <X className="h-3.5 w-3.5" /> Remove
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors ${dragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-secondary/30'}`}
    >
      <Upload className="h-8 w-8 text-muted-foreground" />
      <p className="text-sm font-medium text-card-foreground">Drop screenshot or video here</p>
      <p className="text-xs text-muted-foreground">or click to browse • Max {MAX_FILE_MB} MB</p>
      <p className="text-xs text-muted-foreground">Supports: PNG, JPG, GIF, MP4, MOV, WEBM</p>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/*,video/*"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); }}
      />
    </div>
  );
}

/* ─── Device Info Panel ─────────────────────────────────────────────── */

function DeviceInfoPanel({ info }: { info: Record<string, string> | null }) {
  const [open, setOpen] = useState(false);
  if (!info) return null;
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3 bg-secondary/50 hover:bg-secondary/80 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-card-foreground">
          <Monitor className="h-4 w-4 text-primary" />
          Device & Browser Report <span className="text-xs text-muted-foreground font-normal">(auto-collected)</span>
        </span>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>
      {open && (
        <div className="grid grid-cols-1 divide-y divide-border">
          {Object.entries(info).map(([k, v]) => (
            <div key={k} className="flex gap-3 px-4 py-2.5">
              <span className="text-xs font-semibold text-muted-foreground w-36 shrink-0">{k}</span>
              <span className="text-xs text-card-foreground break-all">{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────── */

export default function ContactPage() {
  const { t } = useI18n();
  const { success: toastSuccess, error: toastError } = useToast();

  const [deviceInfo, setDeviceInfo] = useState<Record<string, string> | null>(null);
  const [appErrors, setAppErrors] = useState<string>('');
  const [attachment, setAttachment] = useState<AttachmentInfo | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [isSending, setIsSending] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    inquiryType: 'general',
    priority: 'normal',
    subject: '',
    message: '',
    anyDeskId: '',
  });

  useEffect(() => {
    const info = collectDeviceInfo();
    setDeviceInfo(info);
    const errors = capturedErrors.length
      ? capturedErrors.join('\n')
      : 'No errors captured in this session.';
    setAppErrors(errors);
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: form.name,
        email: form.email,
        phone: form.phone || undefined,
        inquiryType: form.inquiryType,
        priority: form.priority,
        subject: form.subject,
        message: form.message,
        anyDeskId: form.anyDeskId || undefined,
        sourcePage: window.location.pathname,
        deviceInfo: deviceInfo ? JSON.stringify(deviceInfo) : undefined,
        appErrors: appErrors || undefined,
      };
      if (attachment) {
        payload.attachmentBase64 = attachment.base64;
        payload.attachmentName = attachment.name;
        payload.attachmentMime = attachment.mime;
      }

      const res = await api.post<{ whatsappUrl?: string }>('/support/contact', payload);
      toastSuccess('Support request sent successfully!');
      setSubmitted(true);
      if (res.data?.whatsappUrl) setWhatsappUrl(res.data.whatsappUrl);
    } catch {
      toastError('Failed to send request. Please try again.');
    } finally {
      setIsSending(false);
    }
  }, [form, deviceInfo, appErrors, attachment, toastSuccess, toastError]);

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', inquiryType: 'general', priority: 'normal', subject: '', message: '', anyDeskId: '' });
    setAttachment(null);
    setSubmitted(false);
    setWhatsappUrl('');
  };

  /* ─── Success Screen ─────────────────────────────────────────── */
  if (submitted) {
    return (
      <div className="space-y-8">
        <PageHeader title={t('page.contactUs.title')} description={t('page.contactUs.description')} />
        <Card className="p-10 text-center space-y-6">
          <div className="flex justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-card-foreground">Request Sent!</h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
              Your support request has been submitted. Our team will respond to <strong>{form.email}</strong> as soon as possible.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {whatsappUrl && (
              <Button
                onClick={() => window.open(whatsappUrl, '_blank', 'noopener,noreferrer')}
                className="bg-green-600 hover:bg-green-700"
              >
                <MessageCircle className="h-4 w-4" />
                Also Send on WhatsApp
              </Button>
            )}
            <Button variant="outline" onClick={resetForm}>
              Submit Another Request
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  /* ─── Main Page ──────────────────────────────────────────────── */
  return (
    <div className="space-y-8">
      <PageHeader title={t('page.contactUs.title')} description={t('page.contactUs.description')} />

      {/* Notice */}
      <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30 p-4">
        <div className="flex items-start gap-3">
          <Headphones className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="text-sm text-blue-800 dark:text-blue-200">
            Fill in the form below with as much detail as possible. We'll respond within 24 hours. For urgent issues, use WhatsApp.
          </p>
        </div>
      </Card>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">WhatsApp</p>
              <p className="text-sm font-medium text-card-foreground">{WHATSAPP_NUMBER}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => window.open(`https://wa.me/${WHATSAPP_RAW}`, '_blank', 'noopener,noreferrer')}>
              <ExternalLink className="h-3.5 w-3.5" /> Chat Now
            </Button>
            <CopyButton text={WHATSAPP_NUMBER} />
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Email</p>
              <p className="text-sm font-medium text-card-foreground">{SUPPORT_EMAIL}</p>
            </div>
          </div>
          <CopyButton text={SUPPORT_EMAIL} label="Copy Email" />
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Response Time</p>
              <p className="text-sm font-medium text-card-foreground">Within 24 hours</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Sun – Thu  •  9:00 AM – 6:00 PM Cairo</p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">

        {/* Left: FAQ + Hours */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-xl border border-border bg-card p-6">
            <SectionHeader icon={<Clock className="h-4 w-4" />} label={t('page.contactUs.businessHours')} />
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg bg-secondary/50 px-4 py-3">
                <span className="text-sm text-card-foreground">{t('page.contactUs.businessHoursWeekdays')}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-secondary/50 px-4 py-3">
                <span className="text-sm text-card-foreground">{t('page.contactUs.businessHoursWeekend')}</span>
              </div>
            </div>
          </section>

          <section>
            <SectionHeader icon={<HelpCircle className="h-4 w-4" />} label={t('page.contactUs.faq')} />
            <div className="space-y-3">
              {(['1','2','3','4','5','6'] as const).map(n => (
                <FaqItem
                  key={n}
                  questionKey={`page.contactUs.faqQuestion${n}` as TranslationKey}
                  answerKey={`page.contactUs.faqAnswer${n}` as TranslationKey}
                  t={t}
                />
              ))}
            </div>
          </section>
        </div>

        {/* Right: Support Form */}
        <section className="lg:col-span-3 rounded-xl border border-border bg-card p-6">
          <SectionHeader icon={<Send className="h-4 w-4" />} label="Submit Support Request" />

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* ── Personal Info ── */}
            <fieldset className="space-y-4">
              <legend className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                <User className="h-3.5 w-3.5" /> Your Information
              </legend>

              <Input
                id="c-name"
                type="text"
                label="Full Name *"
                placeholder="Ahmed Mohamed"
                required
                value={form.name}
                onChange={set('name')}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="c-email"
                  type="email"
                  label="Email Address *"
                  placeholder="you@company.com"
                  required
                  value={form.email}
                  onChange={set('email')}
                />
                <Input
                  id="c-phone"
                  type="tel"
                  label="Phone Number"
                  placeholder="+20 1xx xxx xxxx"
                  value={form.phone}
                  onChange={set('phone')}
                />
              </div>
            </fieldset>

            {/* ── Issue Details ── */}
            <fieldset className="space-y-4">
              <legend className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                <Bug className="h-3.5 w-3.5" /> Issue Details
              </legend>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-card-foreground">Issue Type *</label>
                  <select
                    value={form.inquiryType}
                    onChange={set('inquiryType')}
                    className="h-10 w-full rounded-lg border border-input bg-muted px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="general">General Question</option>
                    <option value="login">Login / Access Issue</option>
                    <option value="excel_upload">Excel / Data Import</option>
                    <option value="dashboard_numbers">Dashboard / Numbers</option>
                    <option value="missing_master_data">Missing Master Data</option>
                    <option value="scenario_forecast">Scenario / Forecast</option>
                    <option value="exchange_rate">Exchange Rates</option>
                    <option value="performance">Slow Performance</option>
                    <option value="bug">Bug / Error</option>
                    <option value="feature_request">Feature Request</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-card-foreground">Priority *</label>
                  <select
                    value={form.priority}
                    onChange={set('priority')}
                    className="h-10 w-full rounded-lg border border-input bg-muted px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="low">🟢 Low – General question</option>
                    <option value="normal">🔵 Normal – Need help</option>
                    <option value="high">🟠 High – Blocking work</option>
                    <option value="urgent">🔴 Urgent – System down</option>
                  </select>
                </div>
              </div>

              <Input
                id="c-subject"
                type="text"
                label="Problem Title *"
                placeholder="e.g. Cannot upload Excel file for budget import"
                required
                value={form.subject}
                onChange={set('subject')}
              />

              <div>
                <label htmlFor="c-message" className="mb-1.5 block text-xs font-medium text-card-foreground">
                  Problem Details * <span className="text-muted-foreground font-normal">(steps to reproduce, what you expected vs what happened)</span>
                </label>
                <textarea
                  id="c-message"
                  rows={5}
                  required
                  placeholder={"1. I went to Budget → Import\n2. Uploaded the file\n3. Got error: \"Account not found\"\n\nExpected: file to import successfully."}
                  value={form.message}
                  onChange={set('message')}
                  className="w-full rounded-lg border border-input bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>
            </fieldset>

            {/* ── Screenshot / Video ── */}
            <fieldset className="space-y-3">
              <legend className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <Paperclip className="h-3.5 w-3.5" /> Screenshot or Video (optional)
              </legend>
              <FileAttachmentZone value={attachment} onChange={setAttachment} />
            </fieldset>

            {/* ── Remote Support ── */}
            <fieldset className="space-y-3">
              <legend className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <Shield className="h-3.5 w-3.5" /> Remote Support (optional)
              </legend>
              <div className="rounded-xl border border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/20 p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-purple-800 dark:text-purple-200">
                    If you'd like us to connect remotely to help you, provide your <strong>AnyDesk ID</strong> below.
                    You will need to accept the connection request when our technician connects.
                  </p>
                </div>
                <Input
                  id="c-anydesk"
                  type="text"
                  label="AnyDesk ID"
                  placeholder="e.g. 123 456 789"
                  value={form.anyDeskId}
                  onChange={set('anyDeskId')}
                />
              </div>
            </fieldset>

            {/* ── Auto-Collected Info ── */}
            <fieldset className="space-y-3">
              <legend className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <Cpu className="h-3.5 w-3.5" /> Technical Reports (auto-collected)
              </legend>

              <DeviceInfoPanel info={deviceInfo} />

              {appErrors && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 bg-secondary/50">
                    <Bug className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium text-card-foreground">Application Error Log</span>
                    <span className="text-xs text-muted-foreground">(auto-collected)</span>
                  </div>
                  <pre className="px-4 py-3 text-xs text-muted-foreground bg-muted/30 whitespace-pre-wrap max-h-32 overflow-y-auto">
                    {appErrors}
                  </pre>
                </div>
              )}
            </fieldset>

            {/* ── Submit ── */}
            <Button type="submit" className="w-full" isLoading={isSending}>
              <Send className="h-4 w-4" />
              {isSending ? 'Sending request…' : 'Send Support Request'}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              After submitting you can also <strong>send via WhatsApp</strong> for faster response.
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
