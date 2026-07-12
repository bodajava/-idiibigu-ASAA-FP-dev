'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Building2,
  ChevronDown,
  ClipboardList,
  DollarSign,
  Factory,
  FileText,
  GitMerge,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Shield,
  TrendingUp,
  Users,
  X,
  Target,
  RefreshCw,
  BellRing,
  UserCog,
  MessageCircle,
  GitBranch,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n/i18n-context';
import { usePrefetchRouteData } from '@/hooks/use-prefetch-route-data';
import type { TranslationKey } from '@/lib/i18n/translations';

interface NavItem {
  tKey: TranslationKey;
  href: string;
  icon: React.ElementType;
  children?: NavItem[];
}

interface NavGroup {
  tKey: TranslationKey;
  items: NavItem[];
}

const NAV: NavGroup[] = [
  {
    tKey: 'nav.overview',
    items: [
      { tKey: 'nav.dashboard', href: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    tKey: 'nav.planning',
    items: [
      { tKey: 'nav.budgets', href: '/budgets', icon: DollarSign },
      { tKey: 'nav.forecasts', href: '/forecasts', icon: TrendingUp },
      { tKey: 'nav.scenarios', href: '/scenarios', icon: GitMerge },
      { tKey: 'nav.productionPlanning', href: '/production-planning', icon: Factory },
      { tKey: 'nav.headcountPlans', href: '/headcount-plans', icon: Users },
    ],
  },
  {
    tKey: 'nav.reportsAnalysis',
    items: [
      { tKey: 'nav.reports', href: '/reports', icon: FileText },
      { tKey: 'nav.varianceAnalysis', href: '/variance', icon: BarChart3 },
      { tKey: 'nav.yearComparison', href: '/year-comparison', icon: BarChart3 },
    ],
  },
  {
    tKey: 'nav.operations',
    items: [
      { tKey: 'nav.inventory', href: '/inventory', icon: Package },
      { tKey: 'nav.approvals', href: '/approvals', icon: Shield },
      { tKey: 'nav.promotions', href: '/promotions', icon: TrendingUp },
      { tKey: 'nav.rawMaterialPrices', href: '/raw-material-prices', icon: DollarSign },
    ],
  },
  {
    tKey: 'nav.excelImports',
    items: [
      { tKey: 'nav.actualImports', href: '/actuals', icon: ClipboardList },
      { tKey: 'nav.exchangeRates', href: '/exchange-rates', icon: RefreshCw },
    ],
  },
  {
    tKey: 'nav.masterData',
    items: [
      { tKey: 'nav.companies', href: '/companies', icon: Building2 },
      { tKey: 'nav.sites', href: '/sites', icon: Building2 },
      { tKey: 'nav.units', href: '/units', icon: Package },
      { tKey: 'nav.accounts', href: '/accounts', icon: BookOpen },
      { tKey: 'nav.costCenters', href: '/cost-centers', icon: ClipboardList },
      { tKey: 'nav.productCategories', href: '/product-categories', icon: Package },
      { tKey: 'nav.suppliers', href: '/suppliers', icon: Users },
      {
        tKey: 'nav.customers', href: '/customers', icon: Users, children: [
          { tKey: 'nav.customers', href: '/customers', icon: Users },
          { tKey: 'nav.customerSectors', href: '/customer-sectors', icon: Users },
          { tKey: 'nav.customerPriceLists', href: '/customer-price-lists', icon: DollarSign },
          { tKey: 'nav.customerMonthlyDiscounts', href: '/customer-monthly-discounts', icon: TrendingUp },
          { tKey: 'nav.sectorMonthlyDiscounts', href: '/sector-monthly-discounts', icon: TrendingUp },
        ]
      },
      { tKey: 'nav.products', href: '/products', icon: Package },
      { tKey: 'nav.materials', href: '/materials', icon: Package },
      { tKey: 'nav.bomRecipes', href: '/bom-recipes', icon: GitMerge },
    ],
  },
  {
    tKey: 'nav.systemControl',
    items: [
      { tKey: 'nav.tenants', href: '/tenants', icon: Building2 },
      { tKey: 'nav.kpiTargets', href: '/kpi-targets', icon: Target },
      { tKey: 'nav.notificationRules', href: '/notification-rules', icon: BellRing },
      { tKey: 'nav.auditLogs', href: '/audit-logs', icon: ClipboardList },
      { tKey: 'nav.settings', href: '/settings', icon: Settings },
      { tKey: 'nav.users', href: '/users', icon: UserCog },
      { tKey: 'nav.roles', href: '/roles', icon: Shield },
    ],
  },
  {
    tKey: 'nav.supportCenter',
    items: [
      { tKey: 'nav.contactUs', href: '/contact', icon: MessageCircle },
      { tKey: 'nav.releases', href: '/releases', icon: GitBranch },
    ],
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout, availableCompanies, activeCompanyId, setActiveCompany } =
    useAuth();
  const { t } = useI18n();
  const { prefetch } = usePrefetchRouteData();

  const activeCompany = availableCompanies.find((c) => c.id === activeCompanyId);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    NAV.forEach((section) =>
      section.items.forEach((item) => {
        if (item.children && item.children.some((c) => pathname.startsWith(c.href))) {
          initial.add(item.href);
        }
      }),
    );
    return initial;
  });

  useEffect(() => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      NAV.forEach((section) =>
        section.items.forEach((item) => {
          if (
            item.children &&
            item.children.some((c) => pathname.startsWith(c.href))
          ) {
            next.add(item.href);
          }
        }),
      );
      return next;
    });
  }, [pathname]);

  function toggleExpand(href: string) {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(href)) next.delete(href);
      else next.add(href);
      return next;
    });
  }

  function isActive(href: string): boolean {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  }

  return (
    <>
      {open && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 rtl:left-auto rtl:right-0 z-30 flex w-64 flex-col border-r border-border bg-card rtl:border-l rtl:border-r-0',
          'transition-transform duration-300 ease-in-out',
          open ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full',
          'lg:relative lg:translate-x-0 lg:rtl:translate-x-0',
        )}
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white shadow-sm">
              i
            </span>
            <span className="text-sm font-semibold text-card-foreground">
              idiibi FPA pro
            </span>
          </Link>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Company switcher */}
        {availableCompanies.length > 0 && (
          <div className="border-b border-border px-4 py-3">
            <label
              htmlFor="sidebar-company-select"
              className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground"
            >
              {t('common.selectCompany')}
            </label>
            <div className="relative">
              <select
                id="sidebar-company-select"
                value={activeCompanyId ?? ''}
                onChange={(e) => setActiveCompany(e.target.value)}
                className="w-full appearance-none rounded-lg border border-input bg-muted py-1.5 pl-3 pr-8 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {!activeCompanyId && (
                  <option value="" disabled>
                    {t('common.selectCompany')}
                  </option>
                )}
                {availableCompanies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Sidebar navigation">
          {NAV.map((section) => (
            <div key={section.tKey} className="mb-5">
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {t(section.tKey)}
              </p>
              <ul className="space-y-0.5" role="list">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  const isExpanded = expandedItems.has(item.href);
                  const hasChildren = !!item.children?.length;
                  if (!hasChildren) {
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          onMouseEnter={() => prefetch(item.href)}
                          className={cn(
                            'flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-100',
                            active
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : 'text-secondary-foreground hover:bg-secondary hover:text-foreground',
                          )}
                          aria-current={active ? 'page' : undefined}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon
                              className={cn(
                                'h-4 w-4 shrink-0',
                                active ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground',
                              )}
                              aria-hidden="true"
                            />
                            {t(item.tKey)}
                          </span>
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={item.href}>
                      <button
                        onClick={() => toggleExpand(item.href)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-100',
                          active
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'text-secondary-foreground hover:bg-secondary hover:text-foreground',
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground',
                            )}
                            aria-hidden="true"
                          />
                          {t(item.tKey)}
                        </span>
                        <ChevronDown
                          className={cn(
                            'h-3.5 w-3.5 transition-transform duration-200',
                            isExpanded && 'rotate-180',
                          )}
                        />
                      </button>
                      {isExpanded && (
                        <ul className="mt-0.5 space-y-0.5 pl-6" role="list">
                          {item.children!.map((child) => {
                            const ChildIcon = child.icon;
                            const childActive = isActive(child.href);
                            return (
                              <li key={child.href}>
                                <Link
                                  href={child.href}
                                  onClick={onClose}
                                  onMouseEnter={() => prefetch(child.href)}
                                  className={cn(
                                    'flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-100',
                                    childActive
                                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                      : 'text-secondary-foreground hover:bg-secondary hover:text-foreground',
                                  )}
                                  aria-current={childActive ? 'page' : undefined}
                                >
                                  <span className="flex items-center gap-2.5">
                                    <ChildIcon
                                      className={cn(
                                        'h-3.5 w-3.5 shrink-0',
                                        childActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground',
                                      )}
                                      aria-hidden="true"
                                    />
                                    {t(child.tKey)}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Version footer */}
        <div className="px-4 pb-1 pt-2 text-center">
          <p className="text-[9px] text-muted-foreground/60 leading-relaxed">
            v{process.env.NEXT_PUBLIC_APP_VERSION ?? '2.3.0'} &bull; idiibi team &bull; 2026
          </p>
        </div>

        {/* User footer */}
        <div className="border-t border-border p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700">
              {user?.firstName?.[0]?.toUpperCase() ?? 'U'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-card-foreground">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="truncate text-[10px] text-muted-foreground">
                {activeCompany?.name ?? user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {t('common.signOut')}
          </button>
        </div>
      </aside>
    </>
  );
}
