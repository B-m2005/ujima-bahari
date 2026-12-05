import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useApi } from '../../services/useApi';
import { kes, date } from '../../services/format';
import { EmptyState, ErrorNote, PageHeader, Spinner } from '../../components/ui';
import StatusBadge from '../../components/StatusBadge';
import type { Application, ApplicationStatus } from '../../types';

interface Summary { total: number; counts: Record<ApplicationStatus, number>; recent: Application[] }

export default function Dashboard() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi(() => api.get<Summary>('/applications/my/summary'), []);
  const stats: [string, number | undefined][] = [
    ['Total', data?.total], ['In progress', data ? data.counts.SUBMITTED + data.counts.UNDER_REVIEW : undefined],
    ['Approved', data?.counts.APPROVED], ['Not approved', data?.counts.REJECTED],
  ];

  return (
    <>
      <PageHeader title={`Karibu, ${user?.fullName.split(' ')[0]}`} subtitle="Track your equipment financing requests and start a new one."
        action={<Link to="/app/applications/new" className="btn btn-primary">New application</Link>} />
      {!user?.bmuId && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          You have not chosen a BMU yet. <Link className="font-semibold underline" to="/app/profile">Add it in your profile</Link> so your applications are linked to it.
        </div>
      )}
      {loading && <Spinner />}
      {error && <ErrorNote message={error} onRetry={reload} />}
      {data && (
        <>
          <dl className="panel grid grid-cols-2 divide-mist sm:grid-cols-4 sm:divide-x">
            {stats.map(([label, value]) => (
              <div key={label} className="p-5">
                <dt className="text-sm text-ink-soft">{label}</dt>
                <dd className="mt-1 font-display text-3xl font-bold">{value ?? 0}</dd>
              </div>
            ))}
          </dl>
          <section className="panel mt-6">
            <h2 className="border-b border-mist px-5 py-4 text-lg font-bold">Recent activity</h2>
            {data.recent.length === 0 ? (
              <EmptyState title="No applications yet" body="Start with the equipment you need most. It takes about five minutes." action={<Link to="/app/applications/new" className="btn btn-primary">Start an application</Link>} />
            ) : (
              <ul className="divide-y divide-mist">
                {data.recent.map((a) => (
                  <li key={a.id}>
                    <Link to={`/app/applications/${a.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 hover:bg-foam">
                      <div>
                        <p className="font-semibold">{a.equipmentName}</p>
                        <p className="text-sm text-ink-soft">{a.referenceNumber} · {kes(a.requestedAmountKes)} · {date(a.submittedAt)}</p>
                      </div>
                      <StatusBadge status={a.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
