export interface ChartMapping {
  labels: string[];
  values: number[];
  colors?: string[];
}

export function mapPremiumByType(
  rows: readonly { type: string; total: number; color: string }[],
): ChartMapping {
  return {
    labels: rows.map((row) => row.type),
    values: rows.map((row) => row.total),
    colors: rows.map((row) => row.color),
  };
}

export function mapRenewalsPerMonth(
  rows: readonly { month: string; count: number }[],
): ChartMapping {
  return {
    labels: rows.map((row) => row.month),
    values: rows.map((row) => row.count),
  };
}
