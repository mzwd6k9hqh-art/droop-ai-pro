import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAccountSession } from '@/lib/useAccountSession';

export function RequireAccount({ children }: { children: JSX.Element }) {
  const { session, loading } = useAccountSession();
  const location = useLocation();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  if (!session) {
    const onboarded = localStorage.getItem('droop_onboarding_complete') === 'true';
    sessionStorage.setItem('zyra_after_auth', location.pathname + location.search);
    return <Navigate to={onboarded ? '/signup' : '/onboarding'} replace />;
  }
  return children;
}
