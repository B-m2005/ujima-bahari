import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useApi } from '../services/useApi';
import { dateTime } from '../services/format';
import type { Notification } from '../types';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data, reload } = useApi(() => api.get<Notification[]>('/applications/notifications/mine'), []);
  const unread = data?.filter((n) => !n.readAt).length ?? 0;

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) { await api.patch('/applications/notifications/read'); reload(); }
  };

  return (
    <div className="relative">
      <button onClick={toggle} className="btn btn-ghost relative !px-3" aria-expanded={open} aria-label={`Notifications, ${unread} unread`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" /></svg>
        {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-buoy px-1 text-xs font-bold text-ink">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 max-w-[90vw] rounded-xl border border-mist bg-white shadow-lg">
          <div className="max-h-96 overflow-y-auto">
            {!data?.length && <p className="p-4 text-sm text-ink-soft">No updates yet. Decisions on your applications will show up here.</p>}
            {data?.map((n) => (
              <Link key={n.id} to={n.applicationId ? `/app/applications/${n.applicationId}` : '#'} onClick={() => setOpen(false)} className="block border-b border-mist p-3 last:border-0 hover:bg-foam">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-sm text-ink-soft">{n.message}</p>
                <p className="mt-1 text-xs text-ink/50">{dateTime(n.createdAt)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
