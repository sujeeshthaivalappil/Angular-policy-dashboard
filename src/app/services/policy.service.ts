import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { Policy } from '../models/policy';

/** Loads the seed policy list once over HTTP. PolicyStore owns in-memory state. */
@Injectable({ providedIn: 'root' })
export class PolicyService {
  private readonly http = inject(HttpClient);
  private loadedPolicies?: Observable<Policy[]>;

  load(): Observable<Policy[]> {
    if (!this.loadedPolicies) {
      this.loadedPolicies = this.http.get<Policy[]>('data/policies.json').pipe(shareReplay(1));
    }
    return this.loadedPolicies;
  }
}
