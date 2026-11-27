import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { POLICY_TYPES, Policy } from '../../models/policy';
import { PolicyService } from '../../services/policy.service';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  template: `
    <header class="page-header">
      <div>
        <p class="eyebrow">Portfolio overview</p>
        <h1>Good morning, Admin</h1>
        <p class="lead">{{ expiring().length }} active {{ expiring().length === 1 ? 'policy needs' : 'policies need' }} attention in the next 60 days.</p>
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
        <strong>{{ activePremium() | currency: 'INR' : 'symbol' : '1.0-0' }}</strong>
        <span class="kpi-note premium-note">Active policies</span>
      </article>
      <article class="kpi">
        <span class="kpi-label">Pending approval</span>
        <strong>{{ pendingCount() }}</strong>
        <span class="kpi-note pending-note">{{ pendingCount() === 1 ? 'Review required' : 'Reviews required' }}</span>
      </article>
      <article class="kpi">
        <span class="kpi-label">Expiring soon</span>
        <strong>{{ expiring().length }}</strong>
        <span class="kpi-note expiring-note">Within 60 days</span>
      </article>
    </section>

    <div class="dashboard-grid">
      <section class="panel renewals-panel">
        <div class="section-heading">
          <div><p class="eyebrow">Action required</p><h2>Upcoming renewals</h2></div>
          <a class="text-link" routerLink="/policies">View all policies <span>→</span></a>
        </div>
        @if (expiring().length === 0) {
          <div class="empty-state">Nothing ends in the next 60 days.</div>
        } @else {
          <div class="renewal-table">
            @for (p of expiring(); track p.id) {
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

      <section class="panel distribution-panel">
        <div class="section-heading"><div><p class="eyebrow">Book mix</p><h2>Premium by policy</h2></div></div>
        <div class="distribution">
          @for (row of byType(); track row.type) {
            <div class="distribution-row">
              <div><span>{{ row.type }}</span><strong>{{ row.total | currency: 'INR' : 'symbol' : '1.0-0' }}</strong></div>
              <span class="track"><span class="fill" [style.width.%]="row.pct" [style.background-color]="row.color"></span></span>
            </div>
          }
        </div>
      </section>
    </div>
  `,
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
    .pending-note { color:#d97706; }.expiring-note { color:#6879c8; }
    .dashboard-grid { display:grid; grid-template-columns:minmax(0,1.7fr) minmax(260px,.8fr); gap:.75rem; }
    .renewals-panel, .distribution-panel { padding:1.1rem; }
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
    .distribution { display:grid; gap:.85rem; padding-top:.25rem; }
    .distribution-row { display:grid; gap:.4rem; }.distribution-row div { display:flex; justify-content:space-between; gap:.5rem; font-size:.78rem; }
    .distribution-row div span { color:var(--muted); }.distribution-row div strong { font-size:.76rem; }
    .track { background:var(--wash); border-radius:99px; height:7px; overflow:hidden; }
    .fill { display:block; height:100%; border-radius:99px; }
    .muted { color: var(--muted); }
    @media (max-width: 1000px) { .kpis { grid-template-columns:repeat(2,minmax(0,1fr)); }.dashboard-grid { grid-template-columns:1fr; } }
    @media (max-width: 560px) { .page-header { align-items:end; }.page-header .btn { width:42px; height:42px; padding:0; font-size:1.2rem; flex:none; }.btn-label { display:none; }.kpis { gap:.5rem; }.kpi { padding:.85rem; }.kpi strong { font-size:1.1rem; }.renewal-row { grid-template-columns:38px minmax(0,1fr) 16px; }.end-date { display:none; } }
  `,
})
export class DashboardComponent {
  private service = inject(PolicyService);
  private policies = toSignal(this.service.policies$, { initialValue: [] as Policy[] });
  expiring = toSignal(this.service.expiringSoon(60), { initialValue: [] as Policy[] });

  private active = computed(() => this.policies().filter((p) => p.status === 'Active'));
  activeCount = computed(() => this.active().length);
  pendingCount = computed(() => this.policies().filter((p) => p.status === 'Pending').length);
  activePremium = computed(() => this.active().reduce((sum, p) => sum + p.premium, 0));
  initials = (name: string) => name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  byType = computed(() => {
    const colors = ['#2463eb', '#8b5cf6', '#0e9f8a', '#f59e0b', '#e45a85'];
    const rows = POLICY_TYPES.map((type) => ({
      type,
      total: this.active().filter((p) => p.type === type).reduce((s, p) => s + p.premium, 0),
      pct: 0,
      color: colors[POLICY_TYPES.indexOf(type) % colors.length],
    }));
    const max = Math.max(1, ...rows.map((r) => r.total));
    return rows.map((r) => ({ ...r, pct: (r.total / max) * 100 }));
  });
}
