import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { daysUntilRenewal, POLICY_STATUSES, POLICY_TYPES, Policy, PolicyStatus } from '../../models/policy';
import { PolicyStore } from '../../services/policy.store';

type SortKey = 'policyNumber' | 'holderName' | 'type' | 'premium' | 'endDate' | 'status';

function isPolicyStatus(value: string): value is PolicyStatus {
  return POLICY_STATUSES.some((status) => status === value);
}

@Component({
  selector: 'app-policy-list',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  template: `
    <header class="page-header">
      <div><p class="eyebrow">Policy register</p><h1>Policies</h1><p class="lead">{{ store.filteredPolicies().length }} records in the current view</p></div>
      <a class="btn primary" routerLink="/policies/new" aria-label="New policy">
        <span aria-hidden="true">＋</span><span class="btn-label">New policy</span>
      </a>
    </header>

    <section class="panel list-panel">
      <div class="filters">
        <label class="search-label">Search
          <span class="search-box"><span>⌕</span><input type="search" placeholder="Name or policy number" [value]="store.query()" (input)="setQuery($event)" /></span>
        </label>
        <label>Type
          <select [value]="store.typeFilter()" (change)="setType($event)">
            <option value="">All types</option>
            @for (t of types; track t) { <option [value]="t">{{ t }}</option> }
          </select>
        </label>
        <label>Status
          <select [value]="store.statusFilter()" (change)="setStatus($event)">
            <option value="">All statuses</option>
            @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
          </select>
        </label>
        @if (store.renewalWindow()) {
          <div class="window-filter">
            <span>Renewal bucket: {{ renewalBucketLabel() }}</span>
            <button type="button" (click)="store.setFilter({ renewalWindow: null })">Clear</button>
          </div>
        }
      </div>

      <div class="table-wrap">
      <table>
        <thead>
          <tr>
            @for (c of columns; track c.key) {
              <th [attr.aria-sort]="ariaSort(c.key)">
                <button type="button" (click)="sortBy(c.key)">{{ c.label }} {{ arrow(c.key) }}</button>
              </th>
            }
            <th><span class="sr">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          @for (p of store.pagedPolicies(); track p.id) {
            <tr>
              <td data-label="Policy">{{ p.policyNumber }}</td>
              <td data-label="Holder">{{ p.holderName }}</td>
              <td data-label="Type">{{ p.type }}</td>
              <td class="num" data-label="Premium">{{ p.premium | currency: 'INR' : 'symbol' : '1.0-0' }}</td>
              <td data-label="Renewal">
                {{ p.endDate | date: 'd MMM y' }}
                @if (p.status !== 'Lapsed' && p.status !== 'Renewed' && renewalDays(p.endDate) <= 90) {
                  <small class="renewal-countdown">Renews in {{ renewalDays(p.endDate) }} days</small>
                }
              </td>
              <td data-label="Status"><span class="badge" [class]="'badge ' + p.status">{{ p.status }}</span></td>
              <td class="actions">
                <a [routerLink]="['/policies', p.id, 'edit']">Edit</a>
                <button type="button" class="link-danger" (click)="remove(p)">Delete</button>
                @if (confirmingRenewalId() === p.id) {
                  <div class="renew-confirm" role="group" [attr.aria-label]="'Confirm renewal for ' + p.policyNumber">
                    <span>Extend the renewal date by one year?</span>
                    <button type="button" (click)="confirmRenewal(p)">Confirm</button>
                    <button type="button" (click)="confirmingRenewalId.set(null)">Cancel</button>
                  </div>
                } @else if (p.status !== 'Renewed') {
                  <button type="button" class="link-renew" (click)="confirmingRenewalId.set(p.id)">Mark as renewed</button>
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="empty">No policies match these filters. Clear the search or choose another type.</td></tr>
          }
        </tbody>
      </table>
      </div>
    </section>

    <div class="pager">
      <span>{{ store.filteredPolicies().length }} {{ store.filteredPolicies().length === 1 ? 'policy' : 'policies' }}</span>
      <span>
        <button class="btn pager-btn" (click)="store.setPage(store.page() - 1)" [disabled]="store.page() === 1">‹</button>
        <span class="page-number">{{ store.page() }} / {{ store.pageCount() }}</span>
        <button class="btn pager-btn" (click)="store.setPage(store.page() + 1)" [disabled]="store.page() === store.pageCount()">›</button>
      </span>
    </div>
  `,
  styles: `
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; margin-bottom:1.25rem; }
    .eyebrow { margin:0 0 .25rem; color:#98a2b3; font-size:.68rem; font-weight:800; text-transform:uppercase; letter-spacing:.08em; }
    .lead { color: var(--muted); margin:.25rem 0 0; font-size:.82rem; }
    .list-panel { padding:0; overflow:hidden; }
    .filters { display:flex; align-items:flex-end; gap:.75rem; padding:1rem; border-bottom:1px solid var(--line); }
    label { display:grid; gap:.35rem; font-size:.72rem; color:var(--muted); font-weight:700; }
    input, select { font:inherit; padding:.55rem .65rem; border:1px solid #d0d5dd; border-radius:7px; background:#fff; min-width:9.5rem; color:var(--ink); }
    .search-label { flex:1; max-width:320px; }.search-box { position:relative; }.search-box > span { position:absolute; left:.65rem; top:.42rem; color:#98a2b3; }
    .search-box input { width:100%; padding-left:1.8rem; }
    .window-filter { display:flex; align-items:center; gap:.45rem; color:var(--muted); font-size:.72rem; }
    .window-filter button { border:0; background:transparent; color:#175cd3; cursor:pointer; font:inherit; font-weight:700; padding:.25rem; }
    .table-wrap { overflow-x:auto; }
    table { width: 100%; border-collapse: collapse; min-width: 760px; }
    th, td { text-align:left; padding:.72rem .9rem; border-bottom:1px solid var(--line); font-size:.82rem; }
    th { background:#fcfcfd; color:#667085; font-size:.72rem; }
    th button { all:unset; cursor:pointer; font-weight:750; color:#667085; }
    th button:focus-visible { outline: 3px solid #4aa3a0; }
    tbody tr:last-child td { border-bottom:0; } tbody tr:hover { background:#fafbfc; }
    .num { font-variant-numeric: tabular-nums; }
    .actions { white-space:nowrap; }.actions a { color:#175cd3; text-decoration:none; font-weight:700; }.actions a:hover { text-decoration:underline; }
    .link-danger { all:unset; cursor:pointer; color:var(--danger); margin-left:.8rem; font-size:.82rem; }
    .link-renew { all:unset; cursor:pointer; color:#067647; margin-left:.8rem; font-size:.82rem; font-weight:650; }
    .renewal-countdown { display:block; color:#b54708; font-size:.68rem; font-weight:650; }
    .renew-confirm { display:flex; flex-wrap:wrap; align-items:center; gap:.4rem; margin-top:.5rem; white-space:normal; }
    .renew-confirm span { flex-basis:100%; color:var(--muted); font-size:.7rem; }
    .renew-confirm button { border:0; background:transparent; color:#175cd3; cursor:pointer; font:inherit; font-size:.75rem; font-weight:700; padding:0; }
    .empty { text-align:center; color:var(--muted); padding:2.5rem; }
    .pager { display:flex; justify-content:space-between; align-items:center; margin-top:.75rem; color:var(--muted); font-size:.78rem; }
    .pager > span:last-child { display:flex; align-items:center; gap:.35rem; }.pager-btn { width:34px; height:34px; padding:0; }.page-number { min-width:48px; text-align:center; color:var(--ink); font-weight:700; }
    .sr { position: absolute; left: -9999px; }
    @media (max-width: 560px) {
      .page-header { align-items:end; }
      .page-header .btn { width:42px; height:42px; padding:0; font-size:1.2rem; flex:none; }
      .btn-label { display:none; }
      .filters { align-items:stretch; flex-wrap:wrap; }
      .search-label { flex-basis:100%; max-width:none; }
      .filters label:not(.search-label) { flex:1; }
      .filters select { width:100%; min-width:0; }
      .table-wrap { overflow:visible; }
      table { display:block; min-width:0; }
      thead { display:none; }
      tbody { display:grid; gap:.65rem; padding:.75rem; }
      tbody tr { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.65rem; padding:.85rem; border:1px solid var(--line); border-radius:8px; }
      td { display:grid; gap:.15rem; min-width:0; padding:0; border:0; overflow-wrap:anywhere; }
      td::before { content:attr(data-label); color:var(--muted); font-size:.68rem; font-weight:700; }
      .actions { grid-column:1 / -1; display:flex; gap:.85rem; padding-top:.55rem; border-top:1px solid var(--line); }
      .link-danger, .link-renew { margin-left:0; }
      .empty { grid-column:1 / -1; text-align:center; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyListComponent {
  readonly store = inject(PolicyStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly confirmingRenewalId = signal<number | null>(null);

  readonly types = POLICY_TYPES;
  readonly statuses = POLICY_STATUSES;
  readonly columns: { key: SortKey; label: string }[] = [
    { key: 'policyNumber', label: 'Policy' }, { key: 'holderName', label: 'Holder' }, { key: 'type', label: 'Type' },
    { key: 'premium', label: 'Premium' }, { key: 'endDate', label: 'Renewal' }, { key: 'status', label: 'Status' },
  ];

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const value = params.get('status') ?? '';
      const status = isPolicyStatus(value) ? value : '';
      if (this.store.statusFilter() !== status) {
        this.store.setFilter({ status, renewalWindow: null });
      }
    });
  }

  setQuery(event: Event) {
    this.store.setFilter({ query: (event.target as HTMLInputElement).value });
  }
  setType(event: Event) {
    this.store.setFilter({ type: (event.target as HTMLSelectElement).value });
  }
  setStatus(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    const status = isPolicyStatus(value) ? value : '';
    this.store.setFilter({ status, renewalWindow: null });
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { status: status || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  sortBy(key: SortKey) {
    this.store.setSort(key);
  }
  arrow(key: SortKey) { return this.store.sortKey() === key ? (this.store.sortDirection() === 'asc' ? '▲' : '▼') : ''; }
  ariaSort(key: SortKey) { return this.store.sortKey() === key ? (this.store.sortDirection() === 'asc' ? 'ascending' : 'descending') : 'none'; }

  remove(p: Policy) {
    if (confirm(`Delete policy ${p.policyNumber} for ${p.holderName}?`)) this.store.deletePolicy(p.id);
  }

  renewalDays(endDate: string): number {
    return daysUntilRenewal(endDate);
  }

  renewalBucketLabel(): string {
    const window = this.store.renewalWindow();
    return window === 30 ? '0-30 days' : window === 60 ? '31-60 days' : '61-90 days';
  }

  confirmRenewal(policy: Policy): void {
    this.store.markAsRenewed(policy.id);
    this.confirmingRenewalId.set(null);
  }
}
