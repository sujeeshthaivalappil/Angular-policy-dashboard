import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { calculatePolicyStatus, daysUntilRenewal, POLICY_TYPES, Policy, PolicyStatus } from '../models/policy';
import { PolicyService } from './policy.service';

type SortKey = 'policyNumber' | 'holderName' | 'type' | 'premium' | 'endDate' | 'status';
type SortDirection = 'asc' | 'desc';
type RenewalWindow = 30 | 60 | 90;

interface PolicyFilters {
  query: string;
  type: string;
  status: PolicyStatus | '';
  renewalWindow: RenewalWindow | null;
}

@Injectable({ providedIn: 'root' })
export class PolicyStore {
  private readonly service = inject(PolicyService);
  private loaded = false;

  readonly policies = signal<Policy[]>([]);
  readonly query = signal('');
  readonly typeFilter = signal('');
  readonly statusFilter = signal<PolicyStatus | ''>('');
  readonly renewalWindow = signal<RenewalWindow | null>(null);
  readonly sortKey = signal<SortKey>('endDate');
  readonly sortDirection = signal<SortDirection>('asc');
  readonly page = signal(1);
  readonly pageSize = 8;

  readonly filteredPolicies = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.policies()
      .filter((policy) => !query ||
        policy.holderName.toLowerCase().includes(query) ||
        policy.policyNumber.toLowerCase().includes(query))
      .filter((policy) => !this.typeFilter() || policy.type === this.typeFilter())
      .filter((policy) => !this.statusFilter() || policy.status === this.statusFilter())
      .filter((policy) => {
        const window = this.renewalWindow();
        if (!window) return true;
        const days = daysUntilRenewal(policy.endDate);
        const lowerBound = window === 30 ? 0 : window === 60 ? 31 : 61;
        return policy.status !== 'Lapsed' &&
          policy.status !== 'Renewed' &&
          days >= lowerBound &&
          days <= window;
      });
  });

  readonly sortedPolicies = computed(() => {
    const key = this.sortKey();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;
    return [...this.filteredPolicies()].sort((a, b) =>
      (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * direction);
  });

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.sortedPolicies().length / this.pageSize)));
  readonly pagedPolicies = computed(() => {
    const start = (Math.min(this.page(), this.pageCount()) - 1) * this.pageSize;
    return this.sortedPolicies().slice(start, start + this.pageSize);
  });

  constructor() {
    effect(() => {
      const lastPage = this.pageCount();
      if (this.page() > lastPage) this.page.set(lastPage);
    });
  }

  readonly totalActivePremium = computed(() =>
    this.policies()
      .filter((policy) => policy.status !== 'Lapsed')
      .reduce((total, policy) => total + policy.premium, 0));

  readonly premiumByPolicyType = computed(() => {
    const colors = ['#2463eb', '#8b5cf6', '#0e9f8a', '#f59e0b', '#e45a85'];
    const rows = POLICY_TYPES.map((type, index) => ({
      type,
      total: this.policies()
        .filter((policy) => policy.status !== 'Lapsed' && policy.type === type)
        .reduce((total, policy) => total + policy.premium, 0),
      pct: 0,
      color: colors[index % colors.length],
    }));
    const max = Math.max(1, ...rows.map((row) => row.total));
    return rows.map((row) => ({ ...row, pct: (row.total / max) * 100 }));
  });

  readonly upcomingRenewals = computed(() => {
    return this.policies()
      .filter((policy) => {
        const days = daysUntilRenewal(policy.endDate);
        return policy.status !== 'Lapsed' && days >= 0 && days <= 60;
      })
      .sort((a, b) => a.endDate.localeCompare(b.endDate));
  });

  readonly renewalBuckets = computed(() => {
    const counts = { due30: 0, due60: 0, due90: 0, lapsed: 0 };
    for (const policy of this.policies()) {
      if (policy.status === 'Lapsed') {
        counts.lapsed += 1;
        continue;
      }
      if (policy.status === 'Renewed') continue;
      const days = daysUntilRenewal(policy.endDate);
      if (days >= 0 && days <= 30) counts.due30 += 1;
      else if (days <= 60 && days > 30) counts.due60 += 1;
      else if (days <= 90 && days > 60) counts.due90 += 1;
    }
    return counts;
  });

  readonly renewalsNextSixMonths = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const policies = this.policies();
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(today.getFullYear(), today.getMonth() + index, 1);
      const count = policies.filter((policy) => {
        const renewalDate = new Date(`${policy.endDate}T00:00:00`);
        return policy.status !== 'Lapsed' &&
          daysUntilRenewal(policy.endDate) >= 0 &&
          renewalDate.getFullYear() === month.getFullYear() &&
          renewalDate.getMonth() === month.getMonth();
      }).length;
      return {
        month: month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        count,
      };
    });
  });

  load(): Observable<Policy[]> {
    if (this.loaded) return of(this.policies());
    return this.service.load().pipe(tap((policies) => {
      this.policies.set(policies.map((policy) => ({
        ...policy,
        status: calculatePolicyStatus(policy.endDate, policy.status),
      })));
      this.loaded = true;
    }));
  }

  getById(id: number): Policy | undefined {
    return this.policies().find((policy) => policy.id === id);
  }

  addPolicy(policy: Omit<Policy, 'id'>): Policy {
    const id = Math.max(0, ...this.policies().map((current) => current.id)) + 1;
    const created = {
      ...policy,
      id,
      status: calculatePolicyStatus(policy.endDate, policy.status),
    };
    this.policies.update((policies) => [created, ...policies]);
    return created;
  }

  updatePolicy(id: number, changes: Omit<Policy, 'id'>): void {
    this.policies.update((policies) =>
      policies.map((policy) => policy.id === id
        ? { ...changes, id, status: calculatePolicyStatus(changes.endDate, changes.status) }
        : policy));
  }

  markAsRenewed(id: number): void {
    const policy = this.getById(id);
    if (!policy) return;
    const today = new Date();
    const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const baseDate = daysUntilRenewal(policy.endDate) < 0 ? localToday : policy.endDate;
    const [year, month, day] = baseDate.split('-').map(Number);
    const nextYear = year + 1;
    const lastDay = new Date(Date.UTC(nextYear, month, 0)).getUTCDate();
    const endDate = `${nextYear}-${String(month).padStart(2, '0')}-${String(Math.min(day, lastDay)).padStart(2, '0')}`;
    this.updatePolicy(id, { ...policy, endDate, status: 'Renewed' });
  }

  deletePolicy(id: number): void {
    this.policies.update((policies) => policies.filter((policy) => policy.id !== id));
  }

  setFilter(filters: Partial<PolicyFilters>): void {
    if (filters.query !== undefined) this.query.set(filters.query);
    if (filters.type !== undefined) this.typeFilter.set(filters.type);
    if (filters.status !== undefined) this.statusFilter.set(filters.status);
    if (filters.renewalWindow !== undefined) this.renewalWindow.set(filters.renewalWindow);
    this.page.set(1);
  }

  setRenewalWindow(window: RenewalWindow): void {
    this.setFilter({ status: '', renewalWindow: window });
  }

  setSort(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDirection.update((direction) => direction === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortKey.set(key);
      this.sortDirection.set('asc');
    }
  }

  setPage(page: number): void {
    this.page.set(Math.max(1, Math.min(page, this.pageCount())));
  }
}
