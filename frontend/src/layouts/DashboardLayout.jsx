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
      <div className="p-8">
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
    <div className="min-h-screen lg:flex" style={{ background: 'var(--sp-bg)' }}>
      <AppSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        user={user}
        onLogout={onLogout}
      />
      <div className="min-w-0 flex-1">
        <AppHeader user={user} onLogout={onLogout} onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="px-4 py-5 md:px-6 md:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
