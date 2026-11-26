import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Policy } from '../models/policy';
import { PolicyService } from './policy.service';

const seed: Policy[] = [
  { id: 1, policyNumber: 'POL-10001', holderName: 'Anil Kumar', type: 'Motor', premium: 1000, sumInsured: 40000, startDate: '2026-01-01', endDate: '2026-12-10', status: 'Active' },
  { id: 2, policyNumber: 'POL-10002', holderName: 'Priya Nair', type: 'Health', premium: 2000, sumInsured: 50000, startDate: '2025-01-01', endDate: '2025-12-31', status: 'Expired' },
];

describe('PolicyService', () => {
  let service: PolicyService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(PolicyService);
    service.load().subscribe();
    TestBed.inject(HttpTestingController).expectOne('data/policies.json').flush(seed);
  });

  it('adds a policy with the next id', async () => {
    const created = service.add({ ...seed[0], policyNumber: 'POL-10003' });
    expect(created.id).toBe(3);
    expect((await firstValueFrom(service.policies$)).length).toBe(3);
  });

  it('removes a policy', async () => {
    service.remove(1);
    expect((await firstValueFrom(service.policies$)).map((p) => p.id)).toEqual([2]);
  });

  it('lists only active policies ending within the window', async () => {
    const list = await firstValueFrom(service.expiringSoon(30, new Date('2026-11-26')));
    expect(list.map((p) => p.id)).toEqual([1]);
  });
});
