import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, qs } from '../../services/api';
import { useApi } from '../../services/useApi';
import { kes, date, STATUS_LABEL } from '../../services/format';
import { EmptyState, ErrorNote, PageHeader, Pagination, Spinner } from '../../components/ui';
import StatusBadge from '../../components/StatusBadge';
import type { Application, ApplicationStatus, Page } from '../../types';

export default function MyApplications() {
  const [status, setStatus] = useState<ApplicationStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(
    () => api.get<Page<Application>>(`/applications/my${qs({ status, search, page, limit: 10 })}`), [status, search, page]);

  return (
    <>
      <PageHeader title="My applications" subtitle="Every request you have made, with its latest status."
        action={<Link to="/app/applications/new" className="btn btn-primary">New application</Link>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search by reference or equipment" aria-label="Search applications" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className="input max-w-[200px]" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value as ApplicationStatus | ''); setPage(1); }}>
          <option value="">All statuses</option>
          {(Object.keys(STATUS_LABEL) as ApplicationStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>
      <div className="panel">
        {loading && <Spinner />}
        {error && <div className="p-4"><ErrorNote message={error} onRetry={reload} /></div>}
        {data && data.items.length === 0 && <EmptyState title="Nothing matches" body="Try a different search or status, or start a new application." />}
        {data && data.items.length > 0 && (
          <ul className="divide-y divide-mist">
            {data.items.map((a) => (
              <li key={a.id}>
                <Link to={`/app/applications/${a.id}`} className="grid gap-1 px-5 py-4 hover:bg-foam sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <p className="font-semibold">{a.equipmentName}</p>
                    <p className="text-sm text-ink-soft">{a.referenceNumber} · {a.bmu.name} · {date(a.submittedAt)}</p>
                  </div>
                  <div className="flex items-center gap-4"><span className="font-semibold">{kes(a.requestedAmountKes)}</span><StatusBadge status={a.status} /></div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </div>
    </>
  );
}
