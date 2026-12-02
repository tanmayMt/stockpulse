import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-md p-8">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10"
      style={{
        background:
          'radial-gradient(circle at top left, color-mix(in srgb, var(--sp-accent) 18%, transparent), transparent 40%), var(--sp-bg)',
      }}
    >
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-2xl font-semibold tracking-tight" style={{ color: 'var(--sp-accent)' }}>
            StockPulse
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
            Professional market overview for Indian and US equities
          </p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
