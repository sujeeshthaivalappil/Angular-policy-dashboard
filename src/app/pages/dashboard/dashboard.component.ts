import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PolicyStore } from '../../services/policy.store';
import { PremiumByTypeChartComponent } from './premium-by-type-chart.component';
import { RenewalsPerMonthChartComponent } from './renewals-per-month-chart.component';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink, PremiumByTypeChartComponent, RenewalsPerMonthChartComponent],
  template: `
    <header class="page-header">
      <div>
        <p class="eyebrow">Portfolio overview</p>
        <h1>Good morning, Admin</h1>
        <p class="lead">{{ store.upcomingRenewals().length }} active {{ store.upcomingRenewals().length === 1 ? 'policy needs' : 'policies need' }} attention in the next 60 days.</p>
      </div>
      <a class="btn primary" routerLink="/policies/new" aria-label="New policy">
        <span aria-hidden="true">＋</span><span class="btn-label">New policy</span>
      </a>
    </header>

    <section class="kpis" aria-label="Policy summary">
      <article class="kpi">
        <span class="kpi-label">Active policies</span>
        <strong>{{ activeCount() }}</strong>
        <span class="kpi-note active-note">Portfolio in force</span>
      </article>
      <article class="kpi">
        <span class="kpi-label">Annual premium</span>
        <strong>{{ store.totalActivePremium() | currency: 'INR' : 'symbol' : '1.0-0' }}</strong>
        <span class="kpi-note premium-note">Active policies</span>
      </article>
      <article class="kpi">
        <span class="kpi-label">Due for renewal</span>
        <strong>{{ dueCount() }}</strong>
        <span class="kpi-note due-note">{{ dueCount() === 1 ? 'Renewal required' : 'Renewals required' }}</span>
      </article>
      <article class="kpi">
        <span class="kpi-label">Expiring soon</span>
        <strong>{{ store.upcomingRenewals().length }}</strong>
        <span class="kpi-note expiring-note">Within 60 days</span>
      </article>
    </section>

    <section class="renewal-kpis" aria-label="Renewal status filters">
      <button class="renewal-kpi due" type="button" (click)="showRenewals(30)" [attr.aria-pressed]="store.renewalWindow() === 30">
        <span>Due in 30 days</span><strong>{{ store.renewalBuckets().due30 }}</strong><small>0-30 day bucket</small>
      </button>
      <button class="renewal-kpi due" type="button" (click)="showRenewals(60)" [attr.aria-pressed]="store.renewalWindow() === 60">
        <span>Due in 60 days</span><strong>{{ store.renewalBuckets().due60 }}</strong><small>31-60 day bucket</small>
      </button>
      <button class="renewal-kpi due" type="button" (click)="showRenewals(90)" [attr.aria-pressed]="store.renewalWindow() === 90">
        <span>Due in 90 days</span><strong>{{ store.renewalBuckets().due90 }}</strong><small>61-90 day bucket</small>
      </button>
      <button class="renewal-kpi lapsed" type="button" (click)="showLapsed()" [attr.aria-pressed]="store.statusFilter() === 'Lapsed'">
        <span>Lapsed</span><strong>{{ store.renewalBuckets().lapsed }}</strong><small>Past renewal date</small>
      </button>
    </section>

    <div class="dashboard-grid">
      <section class="panel renewals-panel">
        <div class="section-heading">
          <div><p class="eyebrow">Action required</p><h2>Upcoming renewals</h2></div>
          <a class="text-link" routerLink="/policies">View all policies <span>→</span></a>
        </div>
        @if (store.upcomingRenewals().length === 0) {
          <div class="empty-state">Nothing ends in the next 60 days.</div>
        } @else {
          <div class="renewal-table">
            @for (p of store.upcomingRenewals(); track p.id) {
              <a class="renewal-row" [routerLink]="['/policies', p.id, 'edit']">
                <span class="holder-avatar">{{ initials(p.holderName) }}</span>
                <span class="holder"><strong>{{ p.holderName }}</strong><small>{{ p.policyNumber }} · {{ p.type }}</small></span>
                <span class="end-date"><small>Renewal date</small><strong>{{ p.endDate | date: 'd MMM y' }}</strong></span>
                <span class="row-arrow">›</span>
              </a>
            }
          </div>
        }
      </section>

    </div>

    <section class="charts-grid" aria-label="Policy charts">
      <app-premium-by-type-chart />
      <app-renewals-per-month-chart />
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; margin-bottom:1.5rem; }
    .eyebrow { margin:0 0 .25rem; color:#98a2b3; font-size:.68rem; font-weight:800; text-transform:uppercase; letter-spacing:.08em; }
    .lead { color: var(--muted); margin:.35rem 0 0; font-size:.92rem; }
    .kpis { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:.75rem; margin-bottom:.75rem; }
    .kpi { min-width:0; background:#fff; border:1px solid var(--line); border-radius:12px; padding:1rem 1.1rem; box-shadow:var(--shadow); display:grid; gap:.2rem; }
    .kpi-label { color:var(--muted); font-size:.76rem; font-weight:650; }
    .kpi strong { font-size:1.35rem; letter-spacing:-.03em; overflow:hidden; text-overflow:ellipsis; }
    .kpi-note { font-size:.72rem; font-weight:550; }
    .active-note { color:#039855; }.premium-note { color:#8090b3; }
    .due-note { color:#d97706; }.expiring-note { color:#6879c8; }
    .renewal-kpis { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:.75rem; margin:.75rem 0; }
    .renewal-kpi { display:grid; gap:.2rem; min-width:0; text-align:left; font:inherit; cursor:pointer; padding:1rem 1.1rem; border:1px solid var(--line); border-radius:12px; background:#fff; box-shadow:var(--shadow); }
    .renewal-kpi:hover, .renewal-kpi[aria-pressed="true"] { border-color:#84adff; background:#f8faff; }
    .renewal-kpi span { color:var(--muted); font-size:.76rem; font-weight:650; }
    .renewal-kpi strong { font-size:1.35rem; letter-spacing:-.03em; }
    .renewal-kpi small { color:var(--muted); font-size:.7rem; }
    .renewal-kpi.due strong { color:#b54708; }.renewal-kpi.lapsed strong { color:#b42318; }
    .dashboard-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:.75rem; }
    .renewals-panel { padding:1.1rem; }
    .charts-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.75rem; margin-top:.75rem; }
    .section-heading { display:flex; justify-content:space-between; align-items:center; padding-bottom:.8rem; }
    .section-heading h2 { margin:0; }.text-link { color:#175cd3; text-decoration:none; font-size:.78rem; font-weight:700; }
    .renewal-table { border-top:1px solid var(--line); }
    .renewal-row { display:grid; grid-template-columns:38px minmax(0,1fr) auto 16px; align-items:center; gap:.75rem;
                   min-height:68px; color:var(--ink); text-decoration:none; border-bottom:1px solid var(--line); }
    .renewal-row:hover { background:#fafbfc; }
    .holder-avatar { width:36px; height:36px; display:grid; place-items:center; border-radius:50%; background:#eff4ff; color:#175cd3; font-size:.72rem; font-weight:800; }
    .holder, .end-date { display:grid; }.holder strong { font-size:.86rem; }.holder small { color:var(--muted); font-size:.72rem; margin-top:.1rem; }
    .end-date { text-align:right; }.end-date small { color:#98a2b3; font-size:.68rem; }.end-date strong { font-size:.78rem; }
    .row-arrow { color:#98a2b3; font-size:1.25rem; text-align:right; }
    .empty-state { border-top:1px solid var(--line); padding:2rem 0; color:var(--muted); }
    .muted { color: var(--muted); }
    @media (max-width: 1000px) { .kpis, .renewal-kpis { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media (max-width: 700px) { .charts-grid { grid-template-columns:1fr; } }
    @media (max-width: 560px) { .page-header { align-items:end; }.page-header .btn { width:42px; height:42px; padding:0; font-size:1.2rem; flex:none; }.btn-label { display:none; }.kpis { gap:.5rem; }.kpi { padding:.85rem; }.kpi strong { font-size:1.1rem; }.renewal-row { grid-template-columns:38px minmax(0,1fr) 16px; }.end-date { display:none; } }
  `,
})
export class DashboardComponent {
  readonly store = inject(PolicyStore);
  private readonly router = inject(Router);

  activeCount = computed(() => this.store.policies().filter((policy) => policy.status !== 'Lapsed').length);
  dueCount = computed(() => this.store.policies().filter((policy) => policy.status === 'Due').length);
  initials = (name: string) => name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  showRenewals(window: 30 | 60 | 90): void {
    this.store.setRenewalWindow(window);
    void this.router.navigate(['/policies'], { queryParams: { status: null } });
  }

  showLapsed(): void {
    this.store.setFilter({ status: 'Lapsed', renewalWindow: null });
    void this.router.navigate(['/policies'], { queryParams: { status: 'Lapsed' } });
  }
}
