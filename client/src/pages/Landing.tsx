import { Link } from 'react-router-dom';
import { Logo } from '../components/ui';
import StatusTracker from '../components/StatusTracker';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../services/routes';
import type { Application } from '../types';

const SAMPLE = {
  status: 'UNDER_REVIEW',
  statusHistory: [
    { id: '1', fromStatus: null, toStatus: 'SUBMITTED', createdAt: '2026-03-02T08:40:00Z', changedBy: { fullName: 'Fisher', role: 'FISHER' } },
    { id: '2', fromStatus: 'SUBMITTED', toStatus: 'UNDER_REVIEW', createdAt: '2026-03-04T11:15:00Z', changedBy: { fullName: 'Admin', role: 'ADMIN' } },
  ],
} as unknown as Application;

const STEPS = [
  ['Create your account', 'Sign up with your phone number and choose your Beach Management Unit.'],
  ['Describe the equipment', 'Say what you need, what it costs, and how it will help you fish legally and safely.'],
  ['Name your guarantor', 'A trusted member of your BMU backs your request in place of collateral. They must agree to be named.'],
  ['Follow the decision', 'See every step of the review, with the reason attached to the outcome.'],
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          {user ? (
            <Link to={homeFor(user.role)} className="btn btn-primary">Open dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Sign in</Link>
              <Link to="/register" className="btn btn-primary">Create account</Link>
            </>
          )}
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-10 md:grid-cols-[1.15fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.05] sm:text-6xl">Your BMU stands behind your next net, engine or boat.</h1>
          <p className="mt-5 max-w-lg text-lg text-ink-soft">
            Ujima Bahari lets small-scale fishers in Kenya apply for financing to replace damaged or illegal gear with legal equipment, using a guarantor from their Beach Management Unit instead of land or a title deed.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn btn-primary !px-6 !py-3 text-base">Apply for equipment financing</Link>
            <a href="#how" className="btn btn-ghost !px-6 !py-3 text-base">See how it works</a>
          </div>
        </div>

        <div className="rounded-2xl bg-ink p-6 text-white shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-white/60">UJB-2026-4F7A2C</p>
              <p className="mt-1 font-display text-xl font-bold">Gill nets, 4 inch mesh</p>
              <p className="text-white/70">KES 45,000 · Dunga Beach BMU</p>
            </div>
            <StatusBadge status="UNDER_REVIEW" />
          </div>
          <div className="mt-6 rounded-xl bg-white p-5 text-ink"><StatusTracker app={SAMPLE} /></div>
          <p className="mt-4 text-sm text-white/60">An example of the progress you can follow on every application.</p>
        </div>
      </section>

      <section id="how" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="max-w-xl text-3xl font-bold">From application to decision in four steps</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {STEPS.map(([title, body], i) => (
              <li key={title} className="border-t-2 border-tide pt-4">
                <p className="font-display text-sm font-bold text-tide">Step {i + 1}</p>
                <h3 className="mt-1 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-ink-soft">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Built for fishing communities, not for paperwork</h2>
            <p className="mt-3 text-ink-soft">Fishing income rises and falls with the season, and most fishers have no collateral a bank will accept. A BMU guarantee gives reviewers something real to verify.</p>
          </div>
          <ul className="space-y-3 text-ink-soft">
            <li><strong className="text-ink">Legal equipment only.</strong> Requests are for gear that supports responsible fishing on Kenya's lakes and coast.</li>
            <li><strong className="text-ink">Clear reasons.</strong> Every rejection carries a written explanation you can read in your account.</li>
            <li><strong className="text-ink">Your data, protected.</strong> Guarantors are named only with their consent, and access to personal details is restricted.</li>
          </ul>
        </div>
      </section>

      <footer className="border-t border-mist bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-ink-soft">
          <Logo />
          <p className="max-w-xl">Supports UN Sustainable Development Goals 1, 8 and 14. Financing decisions and lending depend on institutional partners and applicable regulation.</p>
        </div>
      </footer>
    </div>
  );
}
