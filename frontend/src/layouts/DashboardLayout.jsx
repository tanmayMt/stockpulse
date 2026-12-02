import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Star,
  UserRound,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  Activity,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import StockSearch from '../components/StockSearch';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { api } from '../services/api';

const nav = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore Stocks', icon: Compass },
  { to: '/watchlist', label: 'My Watchlist', icon: Star },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export default function DashboardLayout() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [marketStatus, setMarketStatus] = useState({ status: 'checking', retrievedAt: null });

  useEffect(() => {
    let cancelled = false;
    async function ping() {
      try {
        const res = await api.get('/health');
        if (!cancelled) {
          setMarketStatus({
            status: res.data.data.status,
            retrievedAt: res.data.data.lastSuccessfulMarketFetchAt || res.data.data.timestamp,
          });
        }
      } catch {
        if (!cancelled) setMarketStatus({ status: 'unavailable', retrievedAt: null });
      }
    }
    ping();
    const id = setInterval(ping, 60000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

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
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform p-4 transition lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'var(--sp-sidebar)', color: 'var(--sp-sidebar-text)' }}
      >
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold tracking-tight">StockPulse</p>
            <p className="text-xs opacity-60">Market dashboard</p>
          </div>
          <button type="button" className="lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <nav className="space-y-1" aria-label="Main">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? 'bg-white/10 font-medium' : 'opacity-80 hover:bg-white/5'}`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={onLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm opacity-80 hover:bg-white/5"
          >
            <LogOut size={16} />
            Logout
          </button>
        </nav>
      </aside>

      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Close overlay"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className="min-w-0">
        <header
          className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b px-4 py-3"
          style={{ background: 'var(--sp-surface)', borderColor: 'var(--sp-border)' }}
        >
          <button type="button" className="lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <StockSearch className="min-w-[220px] flex-1" />
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--sp-muted)' }}>
            <Activity size={14} />
            <span>
              Market data: {marketStatus.status}
              {marketStatus.retrievedAt
                ? ` · Updated ${new Date(marketStatus.retrievedAt).toLocaleTimeString()}`
                : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-md border p-2"
            style={{ borderColor: 'var(--sp-border)' }}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="rounded-md border px-3 py-1.5 text-sm"
              style={{ borderColor: 'var(--sp-border)' }}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
            >
              {user?.fullName?.split(' ')[0] || 'Account'}
            </button>
            {profileOpen ? (
              <div
                className="absolute right-0 mt-2 w-48 rounded-lg border p-2 shadow-lg"
                style={{ background: 'var(--sp-surface)', borderColor: 'var(--sp-border)' }}
                role="menu"
              >
                <button
                  type="button"
                  className="block w-full rounded-md px-3 py-2 text-left text-sm hover:opacity-80"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/profile');
                  }}
                >
                  Profile
                </button>
                <button
                  type="button"
                  className="block w-full rounded-md px-3 py-2 text-left text-sm hover:opacity-80"
                  onClick={onLogout}
                >
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </header>
        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
