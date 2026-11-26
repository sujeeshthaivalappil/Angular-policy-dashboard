import { FormControl, FormGroup } from '@angular/forms';
import { coverAtLeastPremium, dateOrder } from './policy-form.component';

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
});
