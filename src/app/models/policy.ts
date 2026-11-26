export type PolicyType = 'Motor' | 'Health' | 'Home' | 'Life' | 'Travel';
export type PolicyStatus = 'Active' | 'Pending' | 'Expired' | 'Cancelled';

export const POLICY_TYPES: PolicyType[] = ['Motor', 'Health', 'Home', 'Life', 'Travel'];
export const POLICY_STATUSES: PolicyStatus[] = ['Active', 'Pending', 'Expired', 'Cancelled'];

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
