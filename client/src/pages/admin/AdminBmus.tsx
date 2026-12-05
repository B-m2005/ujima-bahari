import { FormEvent, useState } from 'react';
import { api } from '../../services/api';
import { useApi } from '../../services/useApi';
import { ErrorNote, Field, PageHeader, Spinner } from '../../components/ui';
import type { Bmu } from '../../types';

export default function AdminBmus() {
  const { data, error, loading, reload } = useApi(() => api.get<Bmu[]>('/bmus'), []);
  const [form, setForm] = useState({ name: '', county: '', location: '', registrationNumber: '' });
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setFormError('');
    try {
      await api.post('/admin/bmus', { ...form, registrationNumber: form.registrationNumber || undefined });
      setForm({ name: '', county: '', location: '', registrationNumber: '' });
      reload();
    } catch (err) { setFormError((err as Error).message); }
    finally { setBusy(false); }
  };

  const toggleVerified = async (b: Bmu) => {
    try { await api.patch(`/admin/bmus/${b.id}`, { isVerified: !b.isVerified }); reload(); }
    catch (err) { setFormError((err as Error).message); }
  };

  return (
    <>
      <PageHeader title="Beach Management Units" subtitle="The BMUs fishers can choose when they register and apply." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="panel overflow-x-auto">
          {loading && <Spinner />}
          {error && <div className="p-4"><ErrorNote message={error} onRetry={reload} /></div>}
          {data && (
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-mist text-ink-soft"><tr><th className="px-5 py-3 font-semibold">BMU</th><th className="px-3 py-3 font-semibold">Members</th><th className="px-3 py-3 font-semibold">Applications</th><th className="px-3 py-3 font-semibold">Verification</th></tr></thead>
              <tbody className="divide-y divide-mist">
                {data.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3"><p className="font-semibold">{b.name}</p><p className="text-xs text-ink-soft">{b.county} · {b.location}{b.registrationNumber ? ` · ${b.registrationNumber}` : ''}</p></td>
                    <td className="px-3 py-3">{b._count?.members ?? 0}</td>
                    <td className="px-3 py-3">{b._count?.applications ?? 0}</td>
                    <td className="px-3 py-3"><button className="btn btn-ghost !py-1.5" onClick={() => toggleVerified(b)}>{b.isVerified ? 'Verified' : 'Mark verified'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <form onSubmit={create} className="panel space-y-4 p-5 lg:self-start">
          <h2 className="text-lg font-bold">Add a BMU</h2>
          {formError && <ErrorNote message={formError} />}
          <Field label="Name"><input className="input" required minLength={3} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="County"><input className="input" required value={form.county} onChange={(e) => setForm({ ...form, county: e.target.value })} /></Field>
          <Field label="Landing site or location"><input className="input" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
          <Field label="Registration number (optional)"><input className="input" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} /></Field>
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Adding...' : 'Add BMU'}</button>
        </form>
      </div>
    </>
  );
}
