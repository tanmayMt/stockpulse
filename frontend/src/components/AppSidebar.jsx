import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Star,
  UserRound,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';

const nav = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore Stocks', icon: Compass },
  { to: '/watchlist', label: 'My Watchlist', icon: Star },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

function BrandMark({ collapsed }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold text-white"
        style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
        aria-hidden="true"
      >
        SP
      </div>
      {!collapsed ? (
        <div>
          <p className="text-sm font-semibold tracking-tight text-white">StockPulse</p>
          <p className="text-[11px]" style={{ color: 'var(--sp-sidebar-muted)' }}>
            Market intelligence
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function AppSidebar({
  open,
  onClose,
  collapsed,
  onToggleCollapse,
  user,
  onLogout,
}) {
  return (
    <>
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Close navigation overlay"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-all duration-200 lg:static ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-[72px]' : 'lg:w-[240px]'} w-[240px]`}
        style={{
          background: 'var(--sp-sidebar)',
          color: 'var(--sp-sidebar-text)',
          borderColor: '#1f2937',
        }}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <BrandMark collapsed={collapsed} />
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="hidden rounded-md p-1.5 hover:bg-white/5 lg:inline-flex"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <button type="button" className="rounded-md p-1.5 hover:bg-white/5 lg:hidden" onClick={onClose} aria-label="Close menu">
              <X size={16} />
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-2" aria-label="Main">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              title={item.label}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive ? 'bg-white/10 font-medium text-white' : 'text-slate-300 hover:bg-white/5'
                }`
              }
            >
              <item.icon size={16} />
              {!collapsed ? item.label : <span className="lg:hidden">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t px-3 py-3" style={{ borderColor: '#1f2937' }}>
          {!collapsed ? (
            <div className="mb-2 px-1">
              <p className="truncate text-sm font-medium text-white">{user?.fullName}</p>
              <p className="truncate text-xs" style={{ color: 'var(--sp-sidebar-muted)' }}>
                {user?.email}
              </p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5"
            title="Logout"
          >
            <LogOut size={16} />
            {!collapsed ? 'Logout' : <span className="lg:hidden">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
