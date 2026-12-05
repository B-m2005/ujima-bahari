import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useApi } from '../services/useApi';
import { ErrorNote, Field, Logo } from '../components/ui';
import type { Bmu } from '../types';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { data: bmus } = useApi(() => api.get<Bmu[]>('/bmus'), []);
  const [form, setForm] = useState({ fullName: '', email: '', phoneNumber: '', password: '', bmuId: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await register({ ...form, bmuId: form.bmuId || undefined });
      navigate('/app', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally { setBusy(false); }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Logo />
      <form onSubmit={submit} className="panel mt-8 w-full max-w-md space-y-4 p-7">
        <h1 className="text-2xl font-bold">Create your account</h1>
        {error && <ErrorNote message={error} />}
        <Field label="Full name"><input className="input" required autoComplete="name" value={form.fullName} onChange={set('fullName')} /></Field>
        <Field label="Email"><input className="input" type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></Field>
        <Field label="Phone number" hint="For example 0712 345 678"><input className="input" type="tel" required autoComplete="tel" value={form.phoneNumber} onChange={set('phoneNumber')} /></Field>
        <Field label="Your Beach Management Unit">
          <select className="input" value={form.bmuId} onChange={set('bmuId')}>
            <option value="">Select your BMU (you can add it later)</option>
            {bmus?.map((b) => <option key={b.id} value={b.id}>{b.name}, {b.county}</option>)}
          </select>
        </Field>
        <Field label="Password" hint="At least 8 characters with a letter and a number"><input className="input" type="password" minLength={8} required autoComplete="new-password" value={form.password} onChange={set('password')} /></Field>
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
        <p className="text-center text-sm text-ink-soft">Already registered? <Link className="font-semibold text-tide-dark underline" to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
