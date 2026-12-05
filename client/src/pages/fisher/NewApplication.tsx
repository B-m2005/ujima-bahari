import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useApi } from '../../services/useApi';
import { CATEGORY_LABEL, kes } from '../../services/format';
import { ErrorNote, Field, PageHeader } from '../../components/ui';
import type { Application, Bmu, EquipmentCategory } from '../../types';

export default function NewApplication() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: bmus } = useApi(() => api.get<Bmu[]>('/bmus'), []);
  const [f, setF] = useState({
    equipmentCategory: 'LEGAL_NETS' as EquipmentCategory, equipmentName: '', equipmentDescription: '',
    requestedAmountKes: '', purpose: '', bmuId: user?.bmuId ?? '',
    gName: '', gPhone: '', gRelationship: '', consent: false,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!f.bmuId && user?.bmuId) setF((p) => ({ ...p, bmuId: user.bmuId! })); }, [user, f.bmuId]);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const amount = Number(f.requestedAmountKes);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const app = await api.post<Application>('/applications', {
        equipmentCategory: f.equipmentCategory, equipmentName: f.equipmentName,
        equipmentDescription: f.equipmentDescription || undefined, requestedAmountKes: amount,
        purpose: f.purpose, bmuId: f.bmuId,
        guarantor: { fullName: f.gName, phoneNumber: f.gPhone, relationship: f.gRelationship, consentGiven: f.consent },
      });
      navigate(`/app/applications/${app.id}`, { replace: true });
    } catch (err) { setError((err as Error).message); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl">
      <PageHeader title="New financing application" subtitle="Tell us what you need and who in your BMU will stand behind you." />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}

      <fieldset className="panel mb-5 space-y-4 p-6">
        <legend className="sr-only">Equipment</legend>
        <h2 className="text-lg font-bold">Equipment</h2>
        <Field label="Type of equipment">
          <select className="input" value={f.equipmentCategory} onChange={set('equipmentCategory')}>
            {(Object.keys(CATEGORY_LABEL) as EquipmentCategory[]).map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </Field>
        <Field label="What exactly do you need?"><input className="input" required minLength={3} maxLength={120} placeholder="e.g. Gill nets, 4 inch mesh" value={f.equipmentName} onChange={set('equipmentName')} /></Field>
        <Field label="Details (optional)"><textarea className="input" rows={2} maxLength={1000} placeholder="Quantity, supplier, specifications" value={f.equipmentDescription} onChange={set('equipmentDescription')} /></Field>
        <Field label="Amount requested (KES)" hint={amount >= 1000 ? kes(amount) : 'Between KES 1,000 and KES 5,000,000'}>
          <input className="input" type="number" inputMode="numeric" required min={1000} max={5000000} step={100} value={f.requestedAmountKes} onChange={set('requestedAmountKes')} />
        </Field>
        <Field label="How will this help your fishing?" hint="At least 10 characters"><textarea className="input" rows={3} required minLength={10} maxLength={1500} value={f.purpose} onChange={set('purpose')} /></Field>
      </fieldset>

      <fieldset className="panel mb-5 space-y-4 p-6">
        <legend className="sr-only">BMU guarantee</legend>
        <h2 className="text-lg font-bold">BMU guarantee</h2>
        <Field label="Your BMU">
          <select className="input" required value={f.bmuId} onChange={set('bmuId')}>
            <option value="">Choose your BMU</option>
            {bmus?.map((b) => <option key={b.id} value={b.id}>{b.name}, {b.county}</option>)}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Guarantor's full name"><input className="input" required minLength={3} value={f.gName} onChange={set('gName')} /></Field>
          <Field label="Guarantor's phone number"><input className="input" type="tel" required value={f.gPhone} onChange={set('gPhone')} /></Field>
        </div>
        <Field label="Their role or relationship to you" hint="For example BMU treasurer, chairman, fellow crew member"><input className="input" required value={f.gRelationship} onChange={set('gRelationship')} /></Field>
        <label className="flex items-start gap-3 rounded-lg bg-foam p-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4" required checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />
          <span>My guarantor has agreed to be named and to be contacted by Ujima Bahari to confirm they will stand behind this request.</span>
        </label>
      </fieldset>

      <div className="flex gap-3">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Submitting...' : 'Submit application'}</button>
        <Link to="/app/applications" className="btn btn-ghost">Cancel</Link>
      </div>
    </form>
  );
}
