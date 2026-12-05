import type { Application, ApplicationStatus } from '../types';
import { dateTime, STATUS_LABEL } from '../services/format';

/** The tide gauge: where an application sits between submission and a final outcome. */
export default function StatusTracker({ app }: { app: Application }) {
  const history = app.statusHistory ?? [];
  const at = (s: ApplicationStatus) => history.find((h) => h.toStatus === s)?.createdAt;
  const final = (['APPROVED', 'REJECTED', 'WITHDRAWN'] as const).find((s) => s === app.status);
  const reviewed = Boolean(at('UNDER_REVIEW'));
  const reached = final ? 2 : app.status === 'UNDER_REVIEW' ? 1 : 0;

  const finalColor = final === 'APPROVED' ? 'bg-emerald-600' : final === 'REJECTED' ? 'bg-rose-600' : final === 'WITHDRAWN' ? 'bg-slate-500' : 'bg-mist';
  const steps: { label: string; when?: string; color: string; done: boolean; skipped?: boolean }[] = [
    { label: 'Submitted', when: at('SUBMITTED'), color: 'bg-tide', done: true },
    { label: 'Under review', when: at('UNDER_REVIEW'), color: 'bg-tide', done: reached >= 1 && (reviewed || !final), skipped: Boolean(final) && !reviewed },
    { label: final ? STATUS_LABEL[final] : 'Decision', when: final ? at(final) : undefined, color: finalColor, done: Boolean(final) },
  ];

  return (
    <ol aria-label="Application progress" className="relative">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-4 pb-7 last:pb-0">
          {i < steps.length - 1 && (
            <span aria-hidden className={`absolute left-[9px] top-5 h-full w-0.5 ${i < reached && !steps[i + 1].skipped ? 'bg-tide' : 'bg-mist'}`} />
          )}
          <span aria-hidden className={`relative z-10 mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 ${s.done ? `${s.color} border-transparent` : 'border-mist bg-white'}`} />
          <div>
            <p className={`font-semibold leading-5 ${s.done ? 'text-ink' : 'text-ink/45'}`}>{s.label}{s.skipped ? ' (skipped)' : ''}</p>
            <p className="text-sm text-ink-soft">{s.when ? dateTime(s.when) : s.done ? '' : 'Not yet'}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
