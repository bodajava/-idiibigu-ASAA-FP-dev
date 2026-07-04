'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Root page: client-side redirect to the dashboard (works with static export;
// the auth guard in the dashboard layout sends unauthenticated users to /login)
export default function RootPage() {
  const router = useRouter();
  useEffect(() => { router.replace('/dashboard'); }, [router]);
  return null;
}
