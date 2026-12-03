/**
 * Authenticated app shell.
 * Viewport-locked (`h-dvh`): sidebar stays fixed; only `<main>` scrolls.
 */
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AppSidebar from '../components/AppSidebar';
import AppHeader from '../components/AppHeader';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function DashboardLayout() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  if (loading) {
    return (
      <div className="bg-light-background p-lg dark:bg-dark-background sm:p-xl">
        <LoadingSkeleton rows={8} />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-light-background text-light-on-background dark:bg-dark-background dark:text-dark-on-background">
      <AppSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        user={user}
        onLogout={onLogout}
      />
      <div className="relative z-0 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader user={user} onLogout={onLogout} onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="relative z-0 flex w-full min-w-0 flex-1 flex-col gap-lg overflow-y-auto overscroll-contain px-md py-lg sm:gap-xl sm:px-lg sm:py-xl lg:px-xl xl:px-[2rem]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
