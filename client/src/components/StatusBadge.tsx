import type { ApplicationStatus, GuarantorStatus } from '../types';
import { STATUS_LABEL } from '../services/format';

const STYLE: Record<string, string> = {
  SUBMITTED: 'bg-sky-100 text-sky-900',
  UNDER_REVIEW: 'bg-amber-100 text-amber-900',
  APPROVED: 'bg-emerald-100 text-emerald-900',
  REJECTED: 'bg-rose-100 text-rose-900',
  WITHDRAWN: 'bg-slate-200 text-slate-800',
  PENDING: 'bg-amber-100 text-amber-900',
  VERIFIED: 'bg-emerald-100 text-emerald-900',
};

export default function StatusBadge({ status }: { status: ApplicationStatus | GuarantorStatus }) {
  const label = status in STATUS_LABEL ? STATUS_LABEL[status as ApplicationStatus] : status === 'PENDING' ? 'Awaiting check' : status === 'VERIFIED' ? 'Verified' : 'Not verified';
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${STYLE[status] ?? STYLE.WITHDRAWN}`}>{label}</span>;
}
