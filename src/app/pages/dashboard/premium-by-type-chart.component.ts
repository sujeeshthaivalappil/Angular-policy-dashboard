import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { PolicyStore } from '../../services/policy.store';
import { mapPremiumByType } from './chart-data';

@Component({
  selector: 'app-premium-by-type-chart',
  standalone: true,
  imports: [BaseChartDirective],
  template: `
    <section class="panel chart-panel">
      <div class="section-heading"><div><p class="eyebrow">Book mix</p><h2>Premium by policy type</h2></div></div>
      @if (hasData()) {
        <div class="chart-wrap">
          <canvas baseChart type="doughnut" [data]="chartData()" [options]="options"
            [attr.aria-label]="summary()" role="img"></canvas>
        </div>
      } @else {
        <p class="empty-state">No active premium to chart yet.</p>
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
export class PremiumByTypeChartComponent {
  private readonly store = inject(PolicyStore);

  readonly mappedData = computed(() => mapPremiumByType(this.store.premiumByPolicyType()));
  readonly hasData = computed(() => this.mappedData().values.some((value) => value > 0));
  readonly chartData = computed<ChartData<'doughnut', number[], string>>(() => ({
    labels: this.mappedData().labels,
    datasets: [{
      data: this.mappedData().values,
      backgroundColor: this.mappedData().colors,
      borderWidth: 2,
    }],
  }));
  readonly summary = computed(() =>
    `Active annual premium by policy type: ${this.mappedData().labels
      .map((label, index) => `${label} ${this.mappedData().values[index]}`)
      .join(', ')}`);
  readonly options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' },
      tooltip: { enabled: true },
    },
  };
}
