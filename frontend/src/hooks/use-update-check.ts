'use client';

import { useState, useEffect } from 'react';

// Injected from package.json via next.config.ts — keep in sync with the launcher
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '2.0.0';
const GITHUB_OWNER = 'bodajava';
const GITHUB_REPO = 'ASAA-FP-A';
const CHECK_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string;
  body: string;
  published_at: string;
  html_url: string;
  prerelease: boolean;
  draft: boolean;
  assets: { name: string; browser_download_url: string; size: number }[];
}

function parseVersion(tag: string): number[] {
  return tag.replace(/^v/, '').split('.').map(Number);
}

function isNewer(latest: string, current: string): boolean {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av > bv) return true;
    if (av < bv) return false;
  }
  return false;
}

export interface UpdateInfo {
  available: boolean;
  version: string;
  releaseUrl: string;
  publishedAt: string;
  releaseNotes: string;
}

export function useUpdateCheck() {
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);

  async function check() {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=1`,
        { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' },
      );
      if (!res.ok) return;
      const releases: GitHubRelease[] = (await res.json()) as GitHubRelease[];
      if (releases.length === 0) return;
      const release = releases[0];
      if (release.draft || release.prerelease) return;
      const latestVersion = release.tag_name.replace(/^v/, '');
      if (isNewer(latestVersion, APP_VERSION)) {
        setUpdateInfo({
          available: true,
          version: latestVersion,
          releaseUrl: release.html_url,
          publishedAt: release.published_at,
          releaseNotes: release.body ?? '',
        });
      }
    } catch {
      // Network error or GitHub unavailable — silent fail
    }
  }

  useEffect(() => {
    void check();
    const interval = setInterval(() => void check(), CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  return { updateInfo, dismissed, dismiss: () => setDismissed(true) };
}

export async function fetchAllReleases(): Promise<GitHubRelease[]> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=50`,
      { headers: { Accept: 'application/vnd.github+json' }, next: { revalidate: 3600 } },
    );
    if (!res.ok) return [];
    return (await res.json()) as GitHubRelease[];
  } catch {
    return [];
  }
}

/** Parse GitHub release body markdown into features/fixes/improvements */
export function parseReleaseBody(body: string): {
  features: string[];
  fixes: string[];
  improvements: string[];
  other: string[];
} {
  const features: string[] = [];
  const fixes: string[] = [];
  const improvements: string[] = [];
  const other: string[] = [];

  let currentSection = 'other';
  for (const line of body.split('\n')) {
    const clean = line.trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    if (/^#+\s*(what'?s?\s*new|features?|added)/i.test(clean)) { currentSection = 'features'; continue; }
    if (/^#+\s*(bug\s*fix|fixes?|resolved)/i.test(clean)) { currentSection = 'fixes'; continue; }
    if (/^#+\s*(improvements?|enhanced?|changed|updated)/i.test(clean)) { currentSection = 'improvements'; continue; }
    if (/^#+/.test(clean)) { currentSection = 'other'; continue; }

    if (clean.startsWith('- ') || clean.startsWith('* ')) {
      const item = clean.replace(/^[-*]\s+/, '');
      if (currentSection === 'features' || lower.includes('add') || lower.includes('new feature')) features.push(item);
      else if (currentSection === 'fixes' || lower.includes('fix') || lower.includes('bug')) fixes.push(item);
      else if (currentSection === 'improvements') improvements.push(item);
      else other.push(item);
    }
  }

  return { features, fixes, improvements, other };
}
