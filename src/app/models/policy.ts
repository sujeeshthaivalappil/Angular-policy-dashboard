export type PolicyType = 'Motor' | 'Health' | 'Home' | 'Life' | 'Travel';
export type PolicyStatus = 'Active' | 'Due' | 'Lapsed' | 'Renewed';

export const POLICY_TYPES: PolicyType[] = ['Motor', 'Health', 'Home', 'Life', 'Travel'];
export const POLICY_STATUSES: PolicyStatus[] = ['Active', 'Due', 'Lapsed', 'Renewed'];

export function daysUntilRenewal(endDate: string, today = new Date()): number {
  const [year, month, day] = endDate.split('-').map(Number);
  const renewalDay = Date.UTC(year, month - 1, day);
  const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((renewalDay - todayDay) / 86_400_000);
}

export function calculatePolicyStatus(
  endDate: string,
  currentStatus: PolicyStatus,
  today = new Date(),
): PolicyStatus {
  if (currentStatus === 'Renewed') return 'Renewed';
  const days = daysUntilRenewal(endDate, today);
  if (days < 0) return 'Lapsed';
  return days <= 30 ? 'Due' : 'Active';
}

export interface Policy {
  id: number;
  policyNumber: string;
  holderName: string;
  type: PolicyType;
  premium: number;
  sumInsured: number;
  startDate: string; // ISO yyyy-mm-dd
  endDate: string;
  status: PolicyStatus;
}
