/**
 * Login/register shell — redirects authenticated users to the dashboard.
 * Split layout: marketing rail (AuthMarketPanel) + form column.
 */
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ThemeToggle from '../components/ThemeToggle';
import AuthMarketPanel from '../components/AuthMarketPanel';

export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-[28rem] bg-light-background p-8 dark:bg-dark-background">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-light-background text-light-on-background dark:bg-dark-background dark:text-dark-on-background lg:grid-cols-2">
      <AuthMarketPanel />

      <main className="flex min-h-0 flex-col justify-between bg-light-surface-container-lowest p-xl dark:bg-dark-background lg:min-h-screen lg:p-2xl">
        <div className="flex items-center justify-end">
          <ThemeToggle />
        </div>

        <div className="mx-auto my-auto w-full max-w-[28rem] py-xl">
          <Outlet />
        </div>

        <div className="hidden h-9 lg:block" aria-hidden="true" />
      </main>
    </div>
  );
}
