import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';

export function ProtectedRoute({ requireProfile = true }) {
  const { user, profile, authLoading, profileLoading } = useAuth();

  if (authLoading || (user && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner label="Checking your session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (requireProfile && !profile) {
    return <Navigate to="/onboarding" replace />;
  }

  if (!requireProfile && profile) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
