import { FormEvent, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useApi } from '../../services/useApi';
import { ErrorNote, Field, PageHeader } from '../../components/ui';
import type { Bmu, User } from '../../types';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { data: bmus } = useApi(() => api.get<Bmu[]>('/bmus'), []);
  const [form, setForm] = useState({ fullName: user?.fullName ?? '', phoneNumber: user?.phoneNumber ?? '', bmuId: user?.bmuId ?? '' });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const updated = await api.patch<User>('/users/me', { fullName: form.fullName, phoneNumber: form.phoneNumber, ...(form.bmuId && { bmuId: form.bmuId }) });
      setUser(updated);
      setMsg({ ok: true, text: 'Profile saved.' });
    } catch (err) { setMsg({ ok: false, text: (err as Error).message }); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-xl">
      <PageHeader title="Profile" subtitle={user?.email} />
      <div className="panel space-y-4 p-6">
        {msg && (msg.ok ? <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{msg.text}</p> : <ErrorNote message={msg.text} />)}
        <Field label="Full name"><input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></Field>
        <Field label="Phone number"><input className="input" type="tel" required value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} /></Field>
        <Field label="Beach Management Unit">
          <select className="input" value={form.bmuId} onChange={(e) => setForm({ ...form, bmuId: e.target.value })}>
            <option value="">Not selected</option>
            {bmus?.map((b) => <option key={b.id} value={b.id}>{b.name}, {b.county}</option>)}
          </select>
        </Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
      </div>
    </form>
  );
}
