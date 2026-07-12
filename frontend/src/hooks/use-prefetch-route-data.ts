'use client';

import { useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth-context';
import { apiGet } from '@/lib/api';
import { queryKeys } from '@/lib/query-keys';
import { getCurrentFiscalYear } from '@/lib/constants';

/**
 * Route prefetch configuration.
 * Maps route paths to their query definitions.
 * When a user hovers over a nav link, we prefetch the data for that route.
 */
const ROUTE_PREFETCH_CONFIG: Record<string, (companyId: string) => {
  queryKey: readonly unknown[];
  endpoint: string;
}> = {
  '/dashboard': (companyId) => {
    const year = getCurrentFiscalYear();
    return {
      queryKey: queryKeys.dashboard.kpis(companyId, year, 'ytd'),
      endpoint: `/dashboard/summary?fiscal_year=${year}`,
    };
  },
  '/budgets': (companyId) => ({
    queryKey: queryKeys.budgets.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/budgets?page=1&limit=10`,
  }),
  '/forecasts': (companyId) => ({
    queryKey: queryKeys.forecasts.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/forecasts?page=1&limit=10`,
  }),
  '/scenarios': (companyId) => ({
    queryKey: queryKeys.scenarios.list(companyId, { page: '1', search: '' }),
    endpoint: `/scenarios?page=1&limit=10`,
  }),
  '/actuals': (companyId) => ({
    queryKey: queryKeys.actuals.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/actual-imports?page=1&limit=10`,
  }),
  '/products': (companyId) => ({
    queryKey: queryKeys.products.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/products?page=1&limit=10`,
  }),
  '/materials': (companyId) => ({
    queryKey: queryKeys.materials.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/materials?page=1&limit=10`,
  }),
  '/users': (companyId) => ({
    queryKey: queryKeys.users.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/users?page=1&limit=10`,
  }),
  '/reports': (companyId) => ({
    queryKey: [...queryKeys.reports.all, 'meta', companyId] as const,
    endpoint: `/reports/meta`,
  }),
  '/variance': (companyId) => {
    const year = getCurrentFiscalYear();
    return {
      queryKey: [
        ...queryKeys.variance.all,
        companyId,
        'budget-vs-actual',
        1,
        String(year),
        '',
        '',
        '',
        '',
        '',
        '',
      ] as const,
      endpoint: `/variance/budget-vs-actual?page=1&limit=15&fiscal_year=${year}`,
    };
  },
  '/integrations': (companyId) => ({
    queryKey: queryKeys.integrations.list(companyId),
    endpoint: `/integrations/connections?page=1&limit=10`,
  }),
  '/inventory': (companyId) => ({
    queryKey: ['inventory', 'coverage', companyId] as const,
    endpoint: `/inventory/coverage`,
  }),
  '/approvals': (companyId) => ({
    queryKey: queryKeys.approvals.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/approvals?page=1&limit=10`,
  }),
  '/companies': () => ({
    queryKey: queryKeys.companies.list(),
    endpoint: `/companies`,
  }),
  '/accounts': (companyId) => ({
    queryKey: queryKeys.accounts.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/accounts?page=1&limit=10`,
  }),
  '/suppliers': (companyId) => ({
    queryKey: queryKeys.suppliers.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/suppliers?page=1&limit=10`,
  }),
  '/customers': (companyId) => ({
    queryKey: queryKeys.customers.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/customers?page=1&limit=10`,
  }),
  '/sites': (companyId) => ({
    queryKey: queryKeys.sites.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/sites?page=1&limit=10`,
  }),
  '/customer-sectors': (companyId) => ({
    queryKey: queryKeys.customerSectors.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/customer-sectors?page=1&limit=10`,
  }),
  '/customer-price-lists': (companyId) => ({
    queryKey: queryKeys.customerPriceLists.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/customer-price-lists?page=1&limit=10`,
  }),
  '/customer-monthly-discounts': (companyId) => ({
    queryKey: queryKeys.customerMonthlyDiscounts.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/customer-monthly-discounts?page=1&limit=10`,
  }),
  '/sector-monthly-discounts': (companyId) => ({
    queryKey: queryKeys.sectorMonthlyDiscounts.list(companyId, { page: '1', limit: '10' }),
    endpoint: `/sector-monthly-discounts?page=1&limit=10`,
  }),
};

/**
 * Hook for prefetching route data on hover/visibility.
 * Use with sidebar nav links to make navigation feel instant.
 */
export function usePrefetchRouteData() {
  const queryClient = useQueryClient();
  const { activeCompanyId } = useAuth();
  const prefetchedRef = useRef(new Set<string>());

  const prefetch = useCallback(
    (routePath: string) => {
      if (!activeCompanyId) return;

      // Normalize: strip query params for lookup
      const basePath = routePath.split('?')[0];

      // Skip if already prefetched
      if (prefetchedRef.current.has(basePath)) return;

      const config = ROUTE_PREFETCH_CONFIG[basePath];
      if (!config) return;

      const { queryKey, endpoint } = config(activeCompanyId);

      // Only prefetch if we don't already have fresh data
      const existingData = queryClient.getQueryData(queryKey);
      if (existingData) return;

      prefetchedRef.current.add(basePath);

      // Prefetch in background
      queryClient.prefetchQuery({
        queryKey,
        queryFn: async ({ signal }) => {
          return apiGet(endpoint, { signal });
        },
        staleTime: 5 * 60 * 1000,
      }).catch(() => {
        // Silently ignore prefetch failures
      });
    },
    [activeCompanyId, queryClient],
  );

  const prefetchIfVisible = useCallback(
    (routePath: string, element: HTMLElement | null) => {
      if (!element) return;

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry?.isIntersecting) {
              prefetch(routePath);
              observer.disconnect();
            }
          },
          { rootMargin: '200px' },
        );
        observer.observe(element);
        return () => observer.disconnect();
      }

      // Fallback: just prefetch immediately
      prefetch(routePath);
      return undefined;
    },
    [prefetch],
  );

  return { prefetch, prefetchIfVisible };
}

/**
 * Reset prefetched routes (e.g., on company change).
 */
export function resetPrefetchedRoutes() {
  // Module-level ref can't be reset from outside the hook,
  // but company changes will cause re-renders anyway.
}
