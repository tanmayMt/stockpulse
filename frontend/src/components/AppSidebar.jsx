import { NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import MsIcon from './MsIcon';
import { getUsEquitySession } from '../utils/marketSession';
import { useWatchlist } from '../context/WatchlistContext';

const nav = [
  { to: '/dashboard', label: 'Overview', icon: 'grid_view', end: true },
  { to: '/explore', label: 'Explore Stocks', icon: 'explore' },
  { to: '/watchlist', label: 'My Watchlist', icon: 'star', badge: true },
  { to: '/profile', label: 'Profile', icon: 'person' },
];

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'SP';
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function NavItems({ collapsed, onNavigate, badgeCount }) {
  return (
    <nav aria-label="Primary navigation" className="flex flex-col gap-xs p-md">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          title={item.label}
          className={({ isActive }) =>
            isActive
              ? 'flex items-center justify-between gap-md whitespace-nowrap rounded border border-light-outline-variant bg-rail-active px-md py-sm font-label text-label-lg text-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-primary'
              : 'flex items-center justify-between gap-md whitespace-nowrap rounded px-md py-sm font-label text-label-lg text-rail-muted transition-colors duration-state-change hover:bg-rail-active hover:text-on-rail dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container'
          }
        >
          {({ isActive }) => (
            <>
              <span className="flex min-w-0 items-center gap-md">
                <MsIcon name={item.icon} fill={isActive && item.icon === 'grid_view'} />
                {!collapsed ? <span className="truncate">{item.label}</span> : null}
              </span>
              {item.badge && !collapsed ? (
                <span className="inline-flex items-center justify-center rounded-full bg-light-surface-container px-sm py-xs font-mono text-mono-sm tabular-nums text-on-rail dark:bg-dark-surface-container dark:text-dark-on-surface">
                  {badgeCount}
                </span>
              ) : null}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function SessionCard({ session }) {
  return (
    <div className="mt-md px-md">
      <div className="flex flex-col gap-xs rounded border border-light-outline-variant bg-rail-active p-md dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="flex items-center justify-between gap-sm">
          <span className="font-label text-label-sm uppercase text-rail-muted dark:text-dark-on-surface-variant">
            {session.label}
          </span>
          <span
            className={`inline-flex items-center gap-xs font-mono text-mono-sm ${
              session.status === 'OPEN'
                ? 'text-on-positive-container dark:text-positive-container'
                : 'text-rail-muted dark:text-dark-on-surface-variant'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                session.status === 'OPEN'
                  ? 'bg-on-positive-container dark:bg-positive-container'
                  : 'bg-rail-muted'
              }`}
            />
            {session.status === 'PRE' ? 'PRE' : session.status}
          </span>
        </div>
        <p className="font-body text-body-sm text-on-rail dark:text-dark-on-surface">{session.detail}</p>
        {session.countdown ? (
          <p className="font-mono text-mono-sm tabular-nums text-rail-muted dark:text-dark-on-surface-variant">
            {session.countdown}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function UserFooter({ user, onLogout, collapsed }) {
  return (
    <div className="flex flex-col gap-md border-t border-light-outline-variant p-lg dark:border-dark-outline-variant">
      {!collapsed ? (
        <div className="flex min-w-0 items-center gap-md">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-secondary-container font-mono text-mono-sm text-light-on-secondary-container dark:border-dark-outline-variant">
            {initials(user?.fullName)}
          </div>
          <div className="min-w-0">
            <div className="truncate font-label text-label-lg text-on-rail dark:text-dark-on-surface">
              {user?.fullName || 'Account'}
            </div>
            <div className="truncate font-body text-body-sm text-rail-muted dark:text-dark-on-surface-variant">
              {user?.email}
            </div>
          </div>
        </div>
      ) : null}
      <button
        type="button"
        onClick={onLogout}
        className="flex items-center gap-sm rounded px-sm py-xs font-label text-label-lg text-rail-muted transition-colors duration-state-change hover:bg-rail-active hover:text-on-rail dark:text-dark-on-surface-variant"
        title="Logout"
      >
        <MsIcon name="logout" />
        {!collapsed ? <span>Logout</span> : null}
      </button>
    </div>
  );
}

function BrandHeader({ collapsed, onToggleCollapse, onClose, showClose }) {
  return (
    <div className="flex items-center justify-between border-b border-light-outline-variant px-lg py-lg dark:border-dark-outline-variant">
      <div className="flex min-w-0 items-center gap-md">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-light-primary font-headline text-title-md text-light-on-primary">
          SP
        </div>
        {!collapsed ? (
          <div className="min-w-0">
            <div className="truncate font-title text-title-md leading-tight text-on-rail dark:text-dark-on-surface">
              StockPulse
            </div>
            <div className="truncate font-body text-body-sm text-rail-muted dark:text-dark-on-surface-variant">
              Market intelligence
            </div>
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-xs">
        {onToggleCollapse ? (
          <button
            type="button"
            aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            className="inline-flex h-8 w-8 items-center justify-center rounded text-rail-muted transition-colors duration-state-change hover:bg-rail-active hover:text-on-rail dark:hover:bg-dark-surface-container"
            onClick={onToggleCollapse}
          >
            <MsIcon name="dock_to_right" />
          </button>
        ) : null}
        {showClose ? (
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-rail-muted hover:bg-rail-active"
            onClick={onClose}
            aria-label="Close menu"
          >
            <MsIcon name="close" />
          </button>
        ) : null}
      </div>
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
  const { items } = useWatchlist();
  const [session, setSession] = useState(() => getUsEquitySession());

  useEffect(() => {
    const id = setInterval(() => setSession(getUsEquitySession()), 30000);
    return () => clearInterval(id);
  }, []);

  const shell =
    'flex h-full min-h-screen flex-col justify-between border-light-outline-variant bg-rail text-on-rail dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface';

  return (
    <>
      {/* Mobile overlay drawer — never participates in desktop flex flow */}
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Close navigation overlay"
          onClick={onClose}
        />
      ) : null}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 w-[min(16rem,85vw)] border-r transition-transform duration-state-change lg:hidden',
          shell,
          open ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <div>
          <BrandHeader collapsed={false} onClose={onClose} showClose />
          <NavItems collapsed={false} onNavigate={onClose} badgeCount={items.length} />
        </div>
        <UserFooter user={user} onLogout={onLogout} collapsed={false} />
      </aside>

      {/* Desktop in-flow sidebar — reserves width, cannot overlap main */}
      <aside
        className={[
          'relative z-0 hidden shrink-0 border-r lg:flex',
          shell,
          collapsed ? 'w-[4.5rem]' : 'w-[16rem]',
        ].join(' ')}
      >
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col justify-between">
          <div>
            <BrandHeader
              collapsed={collapsed}
              onToggleCollapse={onToggleCollapse}
              showClose={false}
            />
            <NavItems collapsed={collapsed} badgeCount={items.length} />
            {!collapsed ? <SessionCard session={session} /> : null}
          </div>
          <UserFooter user={user} onLogout={onLogout} collapsed={collapsed} />
        </div>
      </aside>
    </>
  );
}
