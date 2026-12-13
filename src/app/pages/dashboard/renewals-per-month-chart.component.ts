import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { PolicyStore } from '../../services/policy.store';
import { mapRenewalsPerMonth } from './chart-data';

@Component({
  selector: 'app-renewals-per-month-chart',
  standalone: true,
  imports: [BaseChartDirective],
  template: `
    <section class="panel chart-panel">
      <div class="section-heading"><div><p class="eyebrow">Renewal forecast</p><h2>Renewals per month</h2></div></div>
      @if (hasData()) {
        <div class="chart-wrap">
          <canvas baseChart type="bar" [data]="chartData()" [options]="options"
            [attr.aria-label]="summary()" role="img"></canvas>
        </div>
      } @else {
        <p class="empty-state">No renewals expected in the next six months.</p>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .chart-panel { min-width:0; padding:1.1rem; }
    .section-heading { padding-bottom:.8rem; }
    .section-heading h2 { margin:0; }
    .eyebrow { margin:0 0 .25rem; color:#98a2b3; font-size:.68rem; font-weight:800; text-transform:uppercase; letter-spacing:.08em; }
    .chart-wrap { height:260px; position:relative; }
    .empty-state { color:var(--muted); padding:2rem 0; margin:0; }
  `,
})
export class RenewalsPerMonthChartComponent {
  private readonly store = inject(PolicyStore);

  readonly mappedData = computed(() => mapRenewalsPerMonth(this.store.renewalsNextSixMonths()));
  readonly hasData = computed(() => this.mappedData().values.some((value) => value > 0));
  readonly chartData = computed<ChartData<'bar', number[], string>>(() => ({
    labels: this.mappedData().labels,
    datasets: [{
      label: 'Renewals',
      data: this.mappedData().values,
      backgroundColor: '#2463eb',
      borderRadius: 5,
    }],
  }));
  readonly summary = computed(() =>
    `Renewals in the next six months: ${this.mappedData().labels
      .map((label, index) => `${label} ${this.mappedData().values[index]}`)
      .join(', ')}`);
  readonly options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' },
      tooltip: { enabled: true },
    },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  };
}
