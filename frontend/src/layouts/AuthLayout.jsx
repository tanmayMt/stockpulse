import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ThemeToggle from '../components/ThemeToggle';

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
    <div className="relative min-h-screen lg:grid lg:grid-cols-2" style={{ background: 'var(--sp-bg)' }}>
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>

      <section
        className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10"
        style={{ background: '#0B1120', color: '#F1F5F9' }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(37,99,235,0.35), transparent 40%), radial-gradient(circle at 80% 70%, rgba(96,165,250,0.18), transparent 35%)',
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2563EB] text-sm font-bold text-white">
              SP
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">StockPulse</p>
              <p className="text-sm text-slate-400">Institutional-grade market overview</p>
            </div>
          </div>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-3xl font-semibold tracking-tight">Clarity for every session.</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Track Indian and US equities with delayed Yahoo Finance quotes, persistent watchlists, and a
            workspace designed for focus.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="text-xs text-slate-400">Coverage</p>
              <p className="mt-1 font-medium">NSE + US majors</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="text-xs text-slate-400">Data</p>
              <p className="mt-1 font-medium">Yahoo Finance</p>
            </div>
          </div>
        </div>
        <p className="relative text-xs text-slate-500">Prices may be delayed. Not investment advice.</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <p className="text-xl font-semibold" style={{ color: 'var(--sp-accent)' }}>
              StockPulse
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
              Sign in to your market workspace
            </p>
          </div>
          <Outlet />
        </div>
      </section>
    </div>
  );
}
