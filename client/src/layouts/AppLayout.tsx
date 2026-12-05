import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/ui';
import NotificationBell from '../components/NotificationBell';

const FISHER_NAV = [
  { to: '/app', label: 'Dashboard', end: true },
  { to: '/app/applications', label: 'My applications', end: false },
  { to: '/app/profile', label: 'Profile', end: false },
];
const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/applications', label: 'Applications', end: false },
  { to: '/admin/fishers', label: 'Fishers', end: false },
  { to: '/admin/bmus', label: 'BMUs', end: false },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = user?.role === 'ADMIN' ? ADMIN_NAV : FISHER_NAV;

  return (
    <div className="min-h-screen">
      <header className="border-b border-mist bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            {user?.role === 'FISHER' && <NotificationBell />}
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-4">{user?.fullName}</p>
              <p className="text-xs text-ink-soft">{user?.role === 'ADMIN' ? 'Administrator' : user?.bmu?.name ?? 'Fisher'}</p>
            </div>
            <button className="btn btn-ghost" onClick={async () => { await logout(); navigate('/'); }}>Sign out</button>
          </div>
        </div>
        <nav aria-label="Main" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold ${isActive ? 'border-tide text-ink' : 'border-transparent text-ink-soft hover:text-ink'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8"><Outlet /></main>
    </div>
  );
}
