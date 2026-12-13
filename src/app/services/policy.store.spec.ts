import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Policy } from '../models/policy';
import { PolicyStore } from './policy.store';

const seed: Policy[] = [
  { id: 1, policyNumber: 'POL-10001', holderName: 'Anil Kumar', type: 'Motor', premium: 1000, sumInsured: 40000, startDate: '2026-01-01', endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), status: 'Active' },
  { id: 2, policyNumber: 'POL-10002', holderName: 'Priya Nair', type: 'Health', premium: 2000, sumInsured: 50000, startDate: '2025-01-01', endDate: '2025-12-31', status: 'Lapsed' },
];

describe('PolicyStore', () => {
  let store: PolicyStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    store = TestBed.inject(PolicyStore);
    http = TestBed.inject(HttpTestingController);
    store.load().subscribe();
    http.expectOne('data/policies.json').flush(seed);
  });

  afterEach(() => http.verify());

  it('derives active premium, premium by type and upcoming renewals', () => {
    expect(store.totalActivePremium()).toBe(1000);
    expect(store.premiumByPolicyType().find((row) => row.type === 'Motor')?.total).toBe(1000);
    expect(store.upcomingRenewals().map((policy) => policy.id)).toEqual([1]);
  });

  it('counts lapsed policies and filters the selected renewal bucket', () => {
    expect(store.renewalBuckets()).toEqual({ due30: 1, due60: 0, due90: 0, lapsed: 1 });
    store.setRenewalWindow(30);
    expect(store.filteredPolicies().map((policy) => policy.id)).toEqual([1]);
  });

  it('filters, sorts and paginates through store state', () => {
    store.setFilter({ query: 'priya' });
    expect(store.filteredPolicies().map((policy) => policy.id)).toEqual([2]);
    store.setFilter({ query: '' });
    store.setSort('premium');
    expect(store.sortedPolicies().map((policy) => policy.id)).toEqual([1, 2]);
    store.setPage(2);
    expect(store.pagedPolicies().map((policy) => policy.id)).toEqual([1, 2]);
    expect(store.page()).toBe(1);
  });

  it('adds, updates and deletes policies', () => {
    const created = store.addPolicy({ ...seed[0], policyNumber: 'POL-10003' });
    expect(created.id).toBe(3);
    expect(created.status).toBe('Due');
    store.updatePolicy(created.id, { ...created, premium: 3000 });
    expect(store.getById(created.id)?.premium).toBe(3000);
    store.deletePolicy(created.id);
    expect(store.getById(created.id)).toBeUndefined();
  });

  it('extends the renewal date by one year and marks a policy Renewed', () => {
    const current = store.getById(1);
    expect(current).toBeDefined();
    if (!current) return;

    const [year, month, day] = current.endDate.split('-');
    store.markAsRenewed(current.id);

    expect(store.getById(current.id)?.endDate).toBe(`${Number(year) + 1}-${month}-${day}`);
    expect(store.getById(current.id)?.status).toBe('Renewed');
  });
});
