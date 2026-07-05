'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n/i18n-context';
import { translateErrorCode } from '@/lib/i18n/error-code-map';
import axios from 'axios';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // First-run detection: if the system has no users yet, send the user to
  // the setup wizard instead of a login form that can never succeed.
  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/setup/status', { cache: 'no-store' });
        if (!res.ok) return;
        const s = (await res.json()) as { initialized: boolean; dbOk: boolean };
        if (!s.initialized) router.replace('/setup');
      } catch {
        /* backend unreachable — leave login as-is */
      }
    })();
  }, [router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      router.push('/dashboard');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        let msg: string;
        if (err.response) {
          if (err.response.status === 401) {
            const data = err.response.data as { code?: string; message?: string } | undefined;
            msg = data?.code ? translateErrorCode(data.code, t) : t('auth.invalidCredentials');
          } else if (err.response.status === 404) {
            msg = t('auth.apiNotFound');
          } else {
            const data = err.response.data as { code?: string; message?: string } | undefined;
            msg = data?.code ? translateErrorCode(data.code, t) : (data?.message ?? t('error.unexpectedError'));
          }
        } else {
          msg = t('auth.connectionFailed');
        }
        setError(msg);
      } else {
        setError(t('error.unexpectedError'));
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-8 shadow-md">
      {/* Logo area */}
      <div className="mb-8 flex flex-col items-center gap-2 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-xl font-bold text-primary-foreground shadow-sm">
          i
        </span>
        <h1 className="text-xl font-semibold text-card-foreground">
          {t('app.name')}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t('app.tagline')}
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          id="login-email"
          type="email"
          label={t('common.email')}
          placeholder={t('common.emailPlaceholder')}
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          id="login-password"
          type="password"
          label={t('common.password')}
          placeholder={t('common.passwordPlaceholder')}
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button
          id="login-submit"
          type="submit"
          size="lg"
          className="mt-2 w-full"
          isLoading={isLoading}
        >
          {isLoading ? `${t('common.signIn')}…` : t('common.signIn')}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        {t('auth.protectedBy')}
      </p>
    </div>
  );
}
