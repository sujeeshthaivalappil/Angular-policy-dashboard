import { mapPremiumByType, mapRenewalsPerMonth } from './chart-data';

describe('dashboard chart data mapping', () => {
  it('maps premium types into doughnut labels, values and colors', () => {
    expect(mapPremiumByType([
      { type: 'Motor', total: 1200, color: '#2463eb' },
      { type: 'Health', total: 800, color: '#8b5cf6' },
    ])).toEqual({
      labels: ['Motor', 'Health'],
      values: [1200, 800],
      colors: ['#2463eb', '#8b5cf6'],
    });
  });

  it('maps monthly renewal counts into bar chart labels and values', () => {
    expect(mapRenewalsPerMonth([
      { month: 'Dec 2026', count: 2 },
      { month: 'Jan 2027', count: 1 },
    ])).toEqual({
      labels: ['Dec 2026', 'Jan 2027'],
      values: [2, 1],
    });
  });
});
