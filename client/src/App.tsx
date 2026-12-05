import { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Spinner } from './components/ui';
import AppLayout from './layouts/AppLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/fisher/Dashboard';
import NewApplication from './pages/fisher/NewApplication';
import MyApplications from './pages/fisher/MyApplications';
import Profile from './pages/fisher/Profile';
import ApplicationDetails from './pages/ApplicationDetails';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminApplications from './pages/admin/AdminApplications';
import AdminFishers from './pages/admin/AdminFishers';
import AdminBmus from './pages/admin/AdminBmus';
import type { Role } from './types';
import { homeFor } from './services/routes';


function Require({ role, children }: { role: Role; children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner label="Checking your session" />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/app" element={<Require role="FISHER"><AppLayout /></Require>}>
        <Route index element={<Dashboard />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="applications/new" element={<NewApplication />} />
        <Route path="applications/:id" element={<ApplicationDetails />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/admin" element={<Require role="ADMIN"><AppLayout /></Require>}>
        <Route index element={<AdminDashboard />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="applications/:id" element={<ApplicationDetails admin />} />
        <Route path="fishers" element={<AdminFishers />} />
        <Route path="bmus" element={<AdminBmus />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
