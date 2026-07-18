'use client';

import React, { useEffect, useState } from 'react';
import { GitBranch, ExternalLink, Download, Tag, Calendar, CheckCircle, Wrench, Zap } from 'lucide-react';
import { APP_VERSION, fetchAllReleases, parseReleaseBody } from '@/hooks/use-update-check';
import type { GitHubRelease } from '@/hooks/use-update-check';
import { useI18n } from '@/lib/i18n/i18n-context';

const LOCAL_RELEASES: GitHubRelease[] = [
  {
    id: 24,
    tag_name: 'v2.4.1',
    name: 'idiibi FPA pro v2.4.1 — Import reliability and complete launcher package',
    body: `## What's New\n- Ships the complete import and dashboard reliability work on top of v2.4.0.\n- Includes aligned Excel templates, chunked and retry-safe import commits, and expanded import verification coverage.\n- Publishes both the main Launcher and the authorized License Manager installers with SHA-256 checksums.\n## Bug Fixes\n- Fixes customer price-list verification semantics, discount validation, KPI pagination, budget/forecast import handling, and import-modal retry feedback.\n- Keeps the v2.4.0 launcher reliability fixes while synchronizing Backend, Frontend, and Launcher versions.`,
    published_at: '2026-07-18T00:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.4.1',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 23,
    tag_name: 'v2.4.0',
    name: 'idiibi FPA pro v2.4.0 — Reliability Milestone: schema auto-sync, customer pricing engine',
    body: `## What's New\n- Documented and consolidated the full v2.3.x reliability fix series (schema auto-sync, launcher crash fix, installer packaging fix) into this milestone release.\n- Customer domain pricing precedence engine: sector-level and customer-level monthly discounts now resolve correctly against price lists.\n- Softer soft-deletes across customer-related entities to prevent accidental permanent data loss.\n- Refreshed Excel import/export templates for customers, customer sectors, price lists, and monthly discounts.\n## Bug Fixes\n- All known causes of 500 errors on upgraded installations (suppliers, materials, products, customer sectors/pricing pages) are now resolved and covered by automated end-to-end tests.\n- Aligned frontend payload attributes with backend validation schemas across the customers module.\n- Added the missing "Customers" link to the sidebar dropdown.`,
    published_at: '2026-07-13T12:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.4.0',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 22,
    tag_name: 'v2.3.5',
    name: 'idiibi FPA pro v2.3.5 — Customer Pricing Precedence & Template Refresh',
    body: `## What's New\n- Implemented customer domain pricing precedence: customer-specific monthly discounts now correctly take priority over sector-level discounts when both apply.\n- Softer soft-deletes for customers and related pricing records, reducing risk of accidental permanent data loss.\n- Regenerated and expanded Excel import/export templates for customers, customer sectors, price lists, and monthly discounts.\n- Added enterprise-scale end-to-end test coverage for the customers module.\n## Bug Fixes\n- Aligned several frontend payload attributes with backend validation schemas to prevent request rejections.\n- Added the missing "Customers" link to the sidebar navigation dropdown.`,
    published_at: '2026-07-13T09:09:23Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.3.5',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 21,
    tag_name: 'v2.3.4',
    name: 'idiibi FPA pro v2.3.4 — Fix installer never bundling prisma.config.ts',
    body: `## Bug Fixes\n- Found the actual root cause of the recurring "Database Service: Schema sync failed" error: prisma.config.ts (required to resolve DATABASE_URL) was being copied to the staging folder locally but was never listed in the installer's bundled resources, so it silently never shipped in any built installer.\n- Added prisma.config.ts to the launcher's packaged resources and verified against the real built installer output, not a manually staged test folder.`,
    published_at: '2026-07-12T12:40:08Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.3.4',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 20,
    tag_name: 'v2.3.3',
    name: 'idiibi FPA pro v2.3.3 — Fix schema sync being skipped on already-reachable databases',
    body: `## Bug Fixes\n- Fixed a second cause of the 500-error-after-upgrade issue: schema sync was skipped entirely whenever a database was already reachable on the configured port (very common, since the embedded database often keeps running across launcher restarts) — it only ran on the "start a brand-new embedded database" code path.\n- Restructured the database startup logic so schema sync now always runs after connectivity is established, regardless of which path found the database.\n- Deduplicated three near-identical DATABASE_URL-reading implementations into a single shared helper to prevent this kind of drift from happening again.`,
    published_at: '2026-07-12T11:34:32Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.3.3',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 19,
    tag_name: 'v2.3.2',
    name: 'idiibi FPA pro v2.3.2 — Fix Database Service crash without internet access',
    body: `## Bug Fixes\n- Fixed the launcher's "Database Service" step crashing with an uncaught exception on machines without internet access (or behind a firewall) — the bundled Prisma CLI was making a background network call to check for updates, and an unhandled network failure crashed the whole schema-sync process.\n- Disabled Prisma's update-check/telemetry network call entirely for the embedded, offline-first launcher environment.`,
    published_at: '2026-07-12T10:39:57Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.3.2',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 17,
    tag_name: 'v2.3.1',
    name: 'idiibi FPA pro v2.3.1 — Fix schema upgrades on existing installations',
    body: `## Bug Fixes\n- Fixed 500 errors on suppliers, materials, products, and the newer customer pricing/discount pages after updating the launcher — existing databases were never receiving new tables/columns added by later releases, only brand-new installs were.\n- The launcher now syncs the database schema (via 'prisma db push') on every start, both for fresh installs and for upgrading an existing database, instead of only bootstrapping empty databases.\n- Formalized the ai_settings and org_settings tables in the Prisma schema so schema sync never risks dropping them.`,
    published_at: '2026-07-12T12:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.3.1',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 18,
    tag_name: 'v2.3.0',
    name: 'idiibi FPA pro v2.3.0 — Customer Pricing Modules, Optimistic Locking & Fiscal Locks',
    body: `## What's New\n- New customer pricing modules: Customer Sectors, Customer Price Lists, Customer Monthly Discounts, and Sector Monthly Discounts, each with full CRUD, CSV/Excel import, and export.\n- Optimistic locking (lock_version) added to BOM recipes to prevent concurrent-edit conflicts.\n- Fiscal period locking service to prevent edits to closed accounting periods, with an explicit override workflow.\n- Expanded pagination safety and costing isolation across services.\n## Bug Fixes\n- Hardened the "all exceptions" filter and error codes for clearer API error responses.`,
    published_at: '2026-07-12T08:16:03Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.3.0',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 16,
    tag_name: 'v2.2.7',
    name: 'idiibi FPA pro v2.2.7 — Fix Exchange Rates Sync & Inversion',
    body: `## What's New\n- Implemented a completely free, keyless fallback provider using open.er-api.com to fetch live exchange rates to EGP out-of-the-box.\n- Fixed exchange rate inversion bugs in Frankfurter and ExchangeRate-API provider integrations to correctly compute rates as foreign currency to EGP.`,
    published_at: '2026-07-06T08:48:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.2.7',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 15,
    tag_name: 'v2.2.6',
    name: 'idiibi FPA pro v2.2.6 — Dynamic Exchange Rates Base URL & Fallback Keys',
    body: `## What's New\n- Configured the FastForex provider client to use process.env.EXCHANGE_RATE_BASE_URL instead of a hardcoded API endpoint.\n- Provided robust fallback configurations for EXCHANGE_RATE_API_KEY and EXCHANGE_RATE_BASE_URL to ensure working exchange rates syncing in local and dev environments out-of-the-box.`,
    published_at: '2026-07-06T08:15:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.2.6',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 14,
    tag_name: 'v2.2.5',
    name: 'idiibi FPA pro v2.2.5 — First-Run Setup Wizard & Database Bootstrapping Fixes',
    body: `## What's New\n- Hardened database schema bootstrapping by enforcing UTF-8 encoding during schema generation.\n- Replaced firstRun flag with self-healing table checks on startup.\n- Added a new multi-step first-run setup wizard for initializing tenant, company metadata, and superadmin accounts, replacing automatic demo seeds.`,
    published_at: '2026-07-05T11:19:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.2.5',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 13,
    tag_name: 'v2.2.4',
    name: 'idiibi FPA pro v2.2.4 — Fix AI Configuration & Add Exchange Rates Provider Settings',
    body: `## What's New\n- Resolved AI integration settings save failure (400 Bad Request) by allowing optional API keys when updating status only.\n- Added EXCHANGE_RATE_* provider variables to default launcher configuration for out-of-the-box syncing on new installations.\n- Cleaned quotes from API keys to ensure correct live rates updates.`,
    published_at: '2026-07-05T02:40:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.2.4',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 12,
    tag_name: 'v2.2.3',
    name: 'idiibi FPA pro v2.2.3 — Fix Route API Prefix Validation',
    body: `## What's New\n- Standardized Axios base URL resolution to guarantee the inclusion of the required '/api' routing prefix during static builds, resolving the 'auth/login 404' error in production.`,
    published_at: '2026-07-05T02:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.2.3',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 11,
    tag_name: 'v2.2.2',
    name: 'idiibi FPA pro v2.2.2 — Portability & Environment Configuration Adjustments',
    body: `## What's New\n- Updated the default database connection parameter to reference 'idiibi_fpa' for naming consistency\n- Removed machine-specific absolute FRONTEND_PATH values from default configuration to ensure full portability across different devices`,
    published_at: '2026-07-05T01:30:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.2.2',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 10,
    tag_name: 'v2.2.1',
    name: 'idiibi FPA pro v2.2.1 — Database Bootstrapping & Version Checking Fixes',
    body: `## What's New\n- Resolved database initialization issues on new installations by dynamically compiling seeds and exporting schemas to db-init during packaging\n- Fixed GitHub releases GET 404 console error on startup by using release list endpoints with limits\n- Re-aligned frontend api endpoint configurations for production packaging`,
    published_at: '2026-07-05T00:30:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.2.1',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 9,
    tag_name: 'v2.2.0',
    name: 'idiibi FPA pro v2.2.0 — Route Prefetch Optimization & Bug Fixes',
    body: `## What's New\n- Optimized route prefetching queries in the dashboard and sidebar\n- Adjusted NestJS API endpoint mappings to prevent 404/500 errors\n- Unified release assets versioning to 2.2.0`,
    published_at: '2026-07-04T21:30:00Z',
    html_url: 'https://github.com/bodajava/ASAA-FP-A/releases/tag/v2.2.0',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 8,
    tag_name: 'v2.1.2',
    name: 'idiibi FPA pro v2.1.2 — GitHub Update Integration & Changelog Improvements',
    body: `## What's New\n- Switched updates and releases tracking to the public GitHub repository bodajava/ASAA-FP-A, resolving the 404 issue on private repos\n- Unified changelog history and local release notes inside the Web app`,
    published_at: '2026-07-04T17:15:00Z',
    html_url: 'https://github.com/bodajava/ASAA-FP-A/releases/tag/v2.1.2',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 7,
    tag_name: 'v2.1.1',
    name: 'idiibi FPA pro v2.1.1 — Path Alignment & Production Build Fixes',
    body: `## Bug Fixes\n- Corrected Next.js static files staging path in release compilation script, resolving the packaging failure in CI/CD pipeline`,
    published_at: '2026-07-04T13:50:00Z',
    html_url: 'https://github.com/bodajava/ASAA-FP-A/releases/tag/v2.1.1',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 6,
    tag_name: 'v2.1.0',
    name: 'idiibi FPA pro v2.1.0 — Installer Modernization (Electron Builder)',
    body: `## What's New\n- Removed legacy Inno Setup compilation method and C# DesktopWrapper\n- Fully migrated to electron-builder NSIS installers for both Launcher and License Manager`,
    published_at: '2026-07-04T13:40:00Z',
    html_url: 'https://github.com/bodajava/ASAA-FP-A/releases/tag/v2.1.0',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 5,
    tag_name: 'v2.0.3',
    name: 'idiibi FPA pro v2.0.3 — Licensing Updates & OS Notification Integration',
    body: `## What's New\n- Integrated native Windows/OS notifications in the web application\n- Corrected Extended Plan to Lifetime License (One-time payment) with 1-year free support\n- Improved Arabic and English translations across Launcher, Web app, and Key generator`,
    published_at: '2026-07-04T13:30:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.0.3',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 4,
    tag_name: 'v2.0.2',
    name: 'idiibi FPA pro v2.0.2 — Version Sync & Release Alignment',
    body: `## What's New\n- Version sync across all services (Launcher, Backend, Frontend) to 2.0.2\n- Updated GitHub release workflow integration`,
    published_at: '2026-07-04T13:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.0.2',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 3,
    tag_name: 'v2.0.1',
    name: 'idiibi FPA pro v2.0.1 — Auto-Update & Dashboard Fixes',
    body: `## What's New\n- In-launcher auto-update: check, download with progress, and install new versions\n- Dashboard fixed: database views now deploy automatically on every server start\n## Bug Fixes\n- Dashboard endpoints returned 500 on fresh installations\n- Web app root page now opens the interface correctly`,
    published_at: '2026-07-04T12:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.0.1',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 2,
    tag_name: 'v2.0.0',
    name: 'idiibi FPA pro v2.0.0 — Integrated Launcher Release',
    body: `## What's New\n- Fully integrated desktop launcher: activation → component checks → server start → app opens in Chrome\n- Server runs on the launcher's built-in runtime — no Node.js installation required\n- Google Chrome auto-detection with one-click installer download\n- Database service detection with MariaDB download helper\n- Redesigned launcher dashboard: Server, Database, Updates, Settings, License\n- Automatic secure secrets generated per installation\n- Start with Windows (silent tray mode)\n## Improvements\n- Web app and launcher versions unified at 2.0.0\n- Faster and more reliable server startup detection`,
    published_at: '2026-07-04T00:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v2.0.0',
    prerelease: false,
    draft: false,
    assets: [],
  },
  {
    id: 1,
    tag_name: 'v1.0.0',
    name: 'idiibi FPA pro v1.0.0 — Initial Release',
    body: `## What's New\n- Full Financial Planning & Analysis platform\n- Budget management with multi-cycle support\n- Forecast management with scenario modeling\n- Variance analysis and year-over-year comparison\n- Multi-tenant architecture with company switching\n- Production planning and headcount management\n- Excel import for actuals and exchange rates\n- Comprehensive master data management\n- Notification rules and audit logs\n- Arabic & English interface with RTL support\n- Dark mode support\n## Bug Fixes\n- Initial stable release`,
    published_at: '2026-07-02T00:00:00Z',
    html_url: 'https://github.com/idiibigu/ASAA-FP-A/releases/tag/v1.0.0',
    prerelease: false,
    draft: false,
    assets: [],
  },
];

function formatDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

function isCurrentVersion(tag: string): boolean {
  return tag.replace(/^v/, '') === APP_VERSION;
}

export default function ReleasesPage() {
  const { locale } = useI18n();
  const [releases, setReleases] = useState<GitHubRelease[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const remote = await fetchAllReleases();
      setReleases(remote.length > 0 ? remote : LOCAL_RELEASES);
      setLoading(false);
    })();
  }, []);

  const displayed = releases.filter((r) => !r.draft);

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 shadow-sm">
          <GitBranch className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Releases & Changelog</h1>
          <p className="text-sm text-muted-foreground">idiibi FPA pro — version history</p>
        </div>
      </div>

      {/* Current version chip */}
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-800 dark:bg-emerald-900/20">
        <Tag className="h-4 w-4 text-emerald-600" />
        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
          Current version: v{APP_VERSION}
        </span>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {displayed.map((release) => {
            const parsed = parseReleaseBody(release.body ?? '');
            const isCurrent = isCurrentVersion(release.tag_name);

            return (
              <article
                key={release.id}
                className={`rounded-2xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md ${
                  isCurrent ? 'border-emerald-300 dark:border-emerald-700' : 'border-border'
                }`}
              >
                {/* Release header */}
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      isCurrent
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                        : 'bg-secondary text-secondary-foreground'
                    }`}>
                      {release.tag_name}
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        CURRENT
                      </span>
                    )}
                    {release.prerelease && (
                      <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                        PRE-RELEASE
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(release.published_at, locale)}
                    </span>
                    <a
                      href={release.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <h2 className="mb-4 text-base font-semibold text-card-foreground">
                  {release.name || release.tag_name}
                </h2>

                {/* Categorised items */}
                <div className="space-y-3">
                  {parsed.features.length > 0 && (
                    <section>
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-600">
                        <Zap className="h-3.5 w-3.5" /> New Features
                      </div>
                      <ul className="space-y-1">
                        {parsed.features.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                            <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {parsed.fixes.length > 0 && (
                    <section>
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-red-500">
                        <Wrench className="h-3.5 w-3.5" /> Bug Fixes
                      </div>
                      <ul className="space-y-1">
                        {parsed.fixes.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {parsed.improvements.length > 0 && (
                    <section>
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-blue-500">
                        <Zap className="h-3.5 w-3.5" /> Improvements
                      </div>
                      <ul className="space-y-1">
                        {parsed.improvements.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                            <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {parsed.other.length > 0 && (
                    <ul className="space-y-1">
                      {parsed.other.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                          <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}

                  {release.assets.length > 0 && (
                    <section className="mt-3 border-t border-border pt-3">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Downloads</p>
                      {release.assets.map((asset) => (
                        <a
                          key={asset.name}
                          href={asset.browser_download_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-xs text-emerald-600 hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {asset.name} ({(asset.size / 1024 / 1024).toFixed(1)} MB)
                        </a>
                      ))}
                    </section>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground">
        created by idiibi team &bull; 2026
      </p>
    </div>
  );
}
