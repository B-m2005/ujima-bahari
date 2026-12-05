import { ReactNode, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useApi } from '../services/useApi';
import { CATEGORY_LABEL, date, dateTime, kes } from '../services/format';
import { ErrorNote, Spinner } from '../components/ui';
import StatusBadge from '../components/StatusBadge';
import StatusTracker from '../components/StatusTracker';
import type { Application, Guarantor } from '../types';

const isOpen = (a: Application) => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[170px_1fr]">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

export default function ApplicationDetails({ admin = false }: { admin?: boolean }) {
  const { id } = useParams();
  const base = admin ? '/admin/applications' : '/applications';
  const { data: app, error, loading, reload } = useApi(() => api.get<Application>(`${base}/${id}`), [id]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [remarks, setRemarks] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setActionError('');
    try { await fn(); setRemarks(''); setNotes(''); setConfirmWithdraw(false); reload(); }
    catch (e) { setActionError((e as Error).message); }
    finally { setBusy(false); }
  };

  if (loading && !app) return <Spinner />;
  if (error || !app) return <ErrorNote message={error ?? 'Application not found.'} onRetry={reload} />;

  const guarantor = app.guarantor && 'fullName' in app.guarantor ? (app.guarantor as Guarantor) : null;
  const backTo = admin ? '/admin/applications' : '/app/applications';
  const canVerify = admin && isOpen(app) && guarantor?.verificationStatus === 'PENDING';

  return (
    <>
      <Link to={backTo} className="text-sm font-semibold text-tide-dark underline">Back to applications</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{app.equipmentName}</h1>
          <p className="mt-1 text-ink-soft">{app.referenceNumber} · Submitted {date(app.submittedAt)}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>
      {actionError && <div className="mb-4"><ErrorNote message={actionError} /></div>}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {app.decisionRemarks && (
            <section className={`rounded-xl border p-5 ${app.status === 'APPROVED' ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'}`}>
              <h2 className="font-bold">{app.status === 'APPROVED' ? 'Approval note' : 'Reason for the decision'}</h2>
              <p className="mt-1">{app.decisionRemarks}</p>
              {app.reviewer && <p className="mt-2 text-sm text-ink-soft">{app.reviewer.fullName} · {date(app.reviewedAt)}</p>}
            </section>
          )}

          <section className="panel p-5">
            <h2 className="text-lg font-bold">Request</h2>
            <dl className="mt-2 divide-y divide-mist">
              <Row label="Equipment type">{CATEGORY_LABEL[app.equipmentCategory]}</Row>
              <Row label="Amount requested">{kes(app.requestedAmountKes)}</Row>
              <Row label="BMU">{app.bmu.name}, {app.bmu.county}</Row>
              <Row label="Purpose"><span className="font-normal">{app.purpose}</span></Row>
              {app.equipmentDescription && <Row label="Details"><span className="font-normal">{app.equipmentDescription}</span></Row>}
            </dl>
          </section>

          <section className="panel p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">BMU guarantor</h2>
              {guarantor && <StatusBadge status={guarantor.verificationStatus} />}
            </div>
            {guarantor ? (
              <>
                <dl className="mt-2 divide-y divide-mist">
                  <Row label="Name">{guarantor.fullName}</Row>
                  <Row label="Phone">{guarantor.phoneNumber}</Row>
                  <Row label="Relationship">{guarantor.relationship}</Row>
                  <Row label="Consent recorded">{date(guarantor.consentGivenAt)}</Row>
                  {guarantor.verificationNotes && <Row label="Verification note"><span className="font-normal">{guarantor.verificationNotes}</span></Row>}
                </dl>
                {canVerify && (
                  <div className="mt-4 space-y-3 rounded-lg bg-foam p-4">
                    <p className="text-sm">Call the guarantor and confirm they agreed to stand behind this request.</p>
                    <input className="input" placeholder="Verification note (required if not verified)" value={notes} onChange={(e) => setNotes(e.target.value)} />
                    <div className="flex gap-2">
                      <button className="btn btn-accent" disabled={busy} onClick={() => run(() => api.patch(`/admin/guarantors/${guarantor.id}/verify`, { status: 'VERIFIED', notes: notes || undefined }))}>Mark verified</button>
                      <button className="btn btn-ghost" disabled={busy || !notes.trim()} onClick={() => run(() => api.patch(`/admin/guarantors/${guarantor.id}/verify`, { status: 'REJECTED', notes }))}>Cannot verify</button>
                    </div>
                  </div>
                )}
              </>
            ) : <p className="mt-2 text-ink-soft">Guarantor details are not available.</p>}
          </section>

          {admin && isOpen(app) && (
            <section className="panel p-5">
              <h2 className="text-lg font-bold">Decision</h2>
              {app.status === 'SUBMITTED' && (
                <button className="btn btn-ghost mt-3" disabled={busy} onClick={() => run(() => api.patch(`/admin/applications/${app.id}/review`, {}))}>Start review</button>
              )}
              <textarea className="input mt-3" rows={3} maxLength={1000} placeholder="Remarks for the fisher. Required when rejecting." value={remarks} onChange={(e) => setRemarks(e.target.value)} />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button className="btn btn-accent" disabled={busy || guarantor?.verificationStatus !== 'VERIFIED'} onClick={() => run(() => api.patch(`/admin/applications/${app.id}/decision`, { decision: 'APPROVED', remarks: remarks || undefined }))}>Approve</button>
                <button className="btn btn-danger" disabled={busy || !remarks.trim()} onClick={() => run(() => api.patch(`/admin/applications/${app.id}/decision`, { decision: 'REJECTED', remarks }))}>Reject</button>
              </div>
              {guarantor?.verificationStatus !== 'VERIFIED' && <p className="mt-2 text-sm text-ink-soft">Verify the guarantor to enable approval.</p>}
            </section>
          )}

          <section className="panel p-5">
            <h2 className="text-lg font-bold">History</h2>
            <ul className="mt-3 space-y-3">
              {app.statusHistory?.map((h) => (
                <li key={h.id} className="text-sm">
                  <span className="font-semibold">{h.toStatus === 'SUBMITTED' ? 'Submitted' : h.toStatus.replace('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())}</span>
                  <span className="text-ink-soft"> · {h.changedBy.fullName} · {dateTime(h.createdAt)}</span>
                  {h.remarks && <p className="text-ink-soft">{h.remarks}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section className="panel p-5">
            <h2 className="mb-4 text-lg font-bold">Progress</h2>
            <StatusTracker app={app} />
          </section>
          {admin && app.applicant && (
            <section className="panel p-5">
              <h2 className="text-lg font-bold">Applicant</h2>
              <p className="mt-2 font-semibold">{app.applicant.fullName}</p>
              <p className="text-sm text-ink-soft">{app.applicant.phoneNumber}</p>
              <p className="text-sm text-ink-soft">{app.applicant.email}</p>
            </section>
          )}
          {!admin && isOpen(app) && (
            <section className="panel p-5">
              <h2 className="text-lg font-bold">Change of plans?</h2>
              {confirmWithdraw ? (
                <div className="mt-3 space-y-3">
                  <p className="text-sm">Withdrawing cannot be undone. You can submit a new application later.</p>
                  <div className="flex gap-2">
                    <button className="btn btn-danger" disabled={busy} onClick={() => run(() => api.post(`/applications/${app.id}/withdraw`))}>Withdraw</button>
                    <button className="btn btn-ghost" onClick={() => setConfirmWithdraw(false)}>Keep it</button>
                  </div>
                </div>
              ) : (
                <button className="btn btn-ghost mt-3" onClick={() => setConfirmWithdraw(true)}>Withdraw application</button>
              )}
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
