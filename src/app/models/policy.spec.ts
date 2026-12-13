import { calculatePolicyStatus } from './policy';

describe('calculatePolicyStatus', () => {
  const today = new Date(2026, 11, 13);

  it('marks renewal dates today and exactly 30 days away as Due', () => {
    expect(calculatePolicyStatus('2026-12-13', 'Active', today)).toBe('Due');
    expect(calculatePolicyStatus('2027-01-12', 'Active', today)).toBe('Due');
  });

  it('marks past renewal dates as Lapsed and later dates as Active', () => {
    expect(calculatePolicyStatus('2026-12-12', 'Active', today)).toBe('Lapsed');
    expect(calculatePolicyStatus('2027-01-13', 'Active', today)).toBe('Active');
  });

  it('preserves the manually selected Renewed status', () => {
    expect(calculatePolicyStatus('2026-12-12', 'Renewed', today)).toBe('Renewed');
  });
});
