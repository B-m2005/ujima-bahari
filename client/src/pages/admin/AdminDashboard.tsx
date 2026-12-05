import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useApi } from '../../services/useApi';
import { date, kes } from '../../services/format';
import { ErrorNote, PageHeader, Spinner } from '../../components/ui';
import StatusBadge from '../../components/StatusBadge';
import type { Application, ApplicationStatus } from '../../types';

interface Dash {
  fishers: number; totalApplications: number; counts: Record<ApplicationStatus, number>;
  amounts: Record<string, number>; pendingGuarantors: number;
  recent: (Application & { applicant: { fullName: string }; bmu: { name: string } })[];
}

export default function AdminDashboard() {
  const { data, error, loading, reload } = useApi(() => api.get<Dash>('/admin/dashboard'), []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorNote message={error ?? 'Could not load the dashboard.'} onRetry={reload} />;
  const waiting = data.counts.SUBMITTED + data.counts.UNDER_REVIEW;
  const stats: [string, string | number][] = [
    ['Registered fishers', data.fishers], ['Applications', data.totalApplications], ['Awaiting a decision', waiting],
    ['Approved', data.counts.APPROVED], ['Not approved', data.counts.REJECTED],
  ];

  return (
    <>
      <PageHeader title="Overview" subtitle="Applications, fishers and guarantor checks at a glance." />
      <dl className="panel grid grid-cols-2 divide-mist md:grid-cols-5 md:divide-x">
        {stats.map(([l, v]) => (
          <div key={l} className="p-5"><dt className="text-sm text-ink-soft">{l}</dt><dd className="mt-1 font-display text-3xl font-bold">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Link to="/admin/applications?status=SUBMITTED" className="panel block p-5 hover:bg-foam">
          <p className="font-bold">{data.counts.SUBMITTED} new applications</p>
          <p className="text-sm text-ink-soft">Submitted and not yet picked up for review.</p>
        </Link>
        <div className="panel p-5">
          <p className="font-bold">{data.pendingGuarantors} guarantors to verify</p>
          <p className="text-sm text-ink-soft">Value approved so far: {kes(data.amounts.APPROVED ?? 0)}</p>
        </div>
      </div>
      <section className="panel mt-6">
        <div className="flex items-center justify-between border-b border-mist px-5 py-4">
          <h2 className="text-lg font-bold">Latest submissions</h2>
          <Link to="/admin/applications" className="text-sm font-semibold text-tide-dark underline">All applications</Link>
        </div>
        <ul className="divide-y divide-mist">
          {data.recent.map((a) => (
            <li key={a.id}>
              <Link to={`/admin/applications/${a.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 hover:bg-foam">
                <div><p className="font-semibold">{a.equipmentName}</p><p className="text-sm text-ink-soft">{a.applicant.fullName} · {a.bmu.name} · {date(a.submittedAt)}</p></div>
                <div className="flex items-center gap-4"><span className="font-semibold">{kes(a.requestedAmountKes)}</span><StatusBadge status={a.status} /></div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
