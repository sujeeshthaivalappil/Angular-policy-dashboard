import { FormControl, FormGroup } from '@angular/forms';
import { coverAtLeastPremium, dateOrder, renewedDateInFuture } from './policy-form.component';

const group = (v: Record<string, unknown>) =>
  new FormGroup(Object.fromEntries(Object.entries(v).map(([k, val]) => [k, new FormControl(val)])));

describe('policy form validators', () => {
  it('rejects an end date on or before the start date', () => {
    expect(dateOrder(group({ startDate: '2026-05-01', endDate: '2026-05-01' }))).toEqual({ dateOrder: true });
    expect(dateOrder(group({ startDate: '2026-05-01', endDate: '2027-04-30' }))).toBeNull();
  });

  it('rejects cover lower than the premium', () => {
    expect(coverAtLeastPremium(group({ premium: 5000, sumInsured: 1000 }))).toEqual({ coverLow: true });
    expect(coverAtLeastPremium(group({ premium: 1000, sumInsured: 50000 }))).toBeNull();
  });

  it('requires a renewed policy date to be after today', () => {
    const today = new Date(2026, 11, 13);
    expect(renewedDateInFuture(group({ status: 'Renewed', endDate: '2026-12-13' }), today))
      .toEqual({ renewedDateFuture: true });
    expect(renewedDateInFuture(group({ status: 'Renewed', endDate: '2026-12-14' }), today)).toBeNull();
    expect(renewedDateInFuture(group({ status: 'Active', endDate: '2026-12-13' }), today)).toBeNull();
  });
});
