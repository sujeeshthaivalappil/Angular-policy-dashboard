import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { Policy } from '../models/policy';

/** Loads seed data once over HTTP, then keeps all changes in memory (acts as a mock API). */
@Injectable({ providedIn: 'root' })
export class PolicyService {
  private http = inject(HttpClient);
  private store$ = new BehaviorSubject<Policy[]>([]);
  private loaded = false;

  readonly policies$: Observable<Policy[]> = this.store$.asObservable();

  load(): Observable<Policy[]> {
    if (this.loaded) return this.policies$;
    return this.http.get<Policy[]>('data/policies.json').pipe(
      tap((list) => {
        this.loaded = true;
        this.store$.next(list);
      }),
    );
  }

  getById(id: number): Policy | undefined {
    return this.store$.value.find((p) => p.id === id);
  }

  add(policy: Omit<Policy, 'id'>): Policy {
    const id = Math.max(0, ...this.store$.value.map((p) => p.id)) + 1;
    const created = { ...policy, id };
    this.store$.next([created, ...this.store$.value]);
    return created;
  }

  update(id: number, changes: Omit<Policy, 'id'>): void {
    this.store$.next(this.store$.value.map((p) => (p.id === id ? { ...changes, id } : p)));
  }

  remove(id: number): void {
    this.store$.next(this.store$.value.filter((p) => p.id !== id));
  }

  /** Active policies ending within `days` days of `today`. */
  expiringSoon(days: number, today = new Date()): Observable<Policy[]> {
    const limit = new Date(today);
    limit.setDate(limit.getDate() + days);
    return this.policies$.pipe(
      map((list) =>
        list
          .filter((p) => p.status === 'Active')
          .filter((p) => new Date(p.endDate) >= today && new Date(p.endDate) <= limit)
          .sort((a, b) => a.endDate.localeCompare(b.endDate)),
      ),
    );
  }
}
