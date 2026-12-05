import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, qs } from '../../services/api';
import { useApi } from '../../services/useApi';
import { date, kes, STATUS_LABEL } from '../../services/format';
import { EmptyState, ErrorNote, PageHeader, Pagination, Spinner } from '../../components/ui';
import StatusBadge from '../../components/StatusBadge';
import type { Application, ApplicationStatus, Page } from '../../types';

export default function AdminApplications() {
  const [params, setParams] = useSearchParams();
  const status = (params.get('status') ?? '') as ApplicationStatus | '';
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(
    () => api.get<Page<Application>>(`/admin/applications${qs({ status, search, page, limit: 15 })}`), [status, search, page]);

  return (
    <>
      <PageHeader title="Applications" subtitle="Review requests, verify guarantors and record decisions." />
      <div className="mb-4 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search reference, equipment or fisher" aria-label="Search applications" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className="input max-w-[200px]" aria-label="Filter by status" value={status} onChange={(e) => { setParams(e.target.value ? { status: e.target.value } : {}); setPage(1); }}>
          <option value="">All statuses</option>
          {(Object.keys(STATUS_LABEL) as ApplicationStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>
      <div className="panel overflow-x-auto">
        {loading && <Spinner />}
        {error && <div className="p-4"><ErrorNote message={error} onRetry={reload} /></div>}
        {data && data.items.length === 0 && <EmptyState title="No applications found" body="Nothing matches these filters." />}
        {data && data.items.length > 0 && (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-mist text-ink-soft">
              <tr><th className="px-5 py-3 font-semibold">Reference</th><th className="px-3 py-3 font-semibold">Fisher</th><th className="px-3 py-3 font-semibold">Equipment</th><th className="px-3 py-3 font-semibold">Amount</th><th className="px-3 py-3 font-semibold">Guarantor</th><th className="px-3 py-3 font-semibold">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {data.items.map((a) => (
                <tr key={a.id} className="hover:bg-foam">
                  <td className="px-5 py-3"><Link className="font-semibold text-tide-dark underline" to={`/admin/applications/${a.id}`}>{a.referenceNumber}</Link><p className="text-xs text-ink-soft">{date(a.submittedAt)}</p></td>
                  <td className="px-3 py-3">{a.applicant?.fullName}<p className="text-xs text-ink-soft">{a.bmu.name}</p></td>
                  <td className="px-3 py-3">{a.equipmentName}</td>
                  <td className="px-3 py-3 font-semibold">{kes(a.requestedAmountKes)}</td>
                  <td className="px-3 py-3">{a.guarantor && <StatusBadge status={a.guarantor.verificationStatus} />}</td>
                  <td className="px-3 py-3"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </div>
    </>
  );
}
