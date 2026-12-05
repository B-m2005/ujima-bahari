import { useState } from 'react';
import { api, qs } from '../../services/api';
import { useApi } from '../../services/useApi';
import { date } from '../../services/format';
import { EmptyState, ErrorNote, PageHeader, Pagination, Spinner } from '../../components/ui';
import type { Page } from '../../types';

interface Fisher {
  id: string; fullName: string; email: string; phoneNumber: string; status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string; lastLoginAt: string | null; bmu: { name: string; county: string } | null; _count: { applications: number };
}

export default function AdminFishers() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');
  const { data, error, loading, reload } = useApi(() => api.get<Page<Fisher>>(`/admin/users${qs({ search, page, limit: 15 })}`), [search, page]);

  const toggle = async (f: Fisher) => {
    setActionError('');
    try { await api.patch(`/admin/users/${f.id}/status`, { status: f.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }); reload(); }
    catch (e) { setActionError((e as Error).message); }
  };

  return (
    <>
      <PageHeader title="Fishers" subtitle="Registered fishers and their account status." />
      <input className="input mb-4 max-w-xs" placeholder="Search name, email or phone" aria-label="Search fishers" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {actionError && <div className="mb-4"><ErrorNote message={actionError} /></div>}
      <div className="panel overflow-x-auto">
        {loading && <Spinner />}
        {error && <div className="p-4"><ErrorNote message={error} onRetry={reload} /></div>}
        {data && data.items.length === 0 && <EmptyState title="No fishers found" body="Nobody matches this search." />}
        {data && data.items.length > 0 && (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-mist text-ink-soft"><tr><th className="px-5 py-3 font-semibold">Fisher</th><th className="px-3 py-3 font-semibold">BMU</th><th className="px-3 py-3 font-semibold">Applications</th><th className="px-3 py-3 font-semibold">Joined</th><th className="px-3 py-3 font-semibold">Account</th></tr></thead>
            <tbody className="divide-y divide-mist">
              {data.items.map((f) => (
                <tr key={f.id}>
                  <td className="px-5 py-3"><p className="font-semibold">{f.fullName}</p><p className="text-xs text-ink-soft">{f.email} · {f.phoneNumber}</p></td>
                  <td className="px-3 py-3">{f.bmu ? `${f.bmu.name}, ${f.bmu.county}` : 'Not selected'}</td>
                  <td className="px-3 py-3">{f._count.applications}</td>
                  <td className="px-3 py-3">{date(f.createdAt)}</td>
                  <td className="px-3 py-3">
                    <button className="btn btn-ghost !py-1.5" onClick={() => toggle(f)}>{f.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}</button>
                  </td>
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
