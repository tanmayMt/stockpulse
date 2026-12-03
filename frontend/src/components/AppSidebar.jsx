/**
 * Dual sidebar: fixed mobile drawer + desktop in-flow rail (`h-dvh`).
 * Brand/nav/session scroll in the middle; user footer stays pinned.
 */
import { NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import MsIcon from './MsIcon';
import Logo from './Logo';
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
        <Logo size="md" showWordmark={!collapsed} />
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
    'flex h-full flex-col border-light-outline-variant bg-rail text-on-rail dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface';

  const railBody = (opts) => (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
      <div className="shrink-0">
        <BrandHeader
          collapsed={opts.collapsed}
          onToggleCollapse={opts.onToggleCollapse}
          onClose={opts.onClose}
          showClose={opts.showClose}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <NavItems
          collapsed={opts.collapsed}
          onNavigate={opts.onNavigate}
          badgeCount={items.length}
        />
        {!opts.collapsed && opts.showSession ? <SessionCard session={session} /> : null}
      </div>
      <div className="shrink-0">
        <UserFooter user={user} onLogout={onLogout} collapsed={opts.collapsed} />
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay drawer — viewport-locked, independent of main scroll */}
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
          'fixed inset-y-0 left-0 z-40 h-dvh w-[min(16rem,85vw)] overflow-hidden border-r transition-transform duration-state-change lg:hidden',
          shell,
          open ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        {railBody({
          collapsed: false,
          showClose: true,
          onClose,
          onNavigate: onClose,
          showSession: false,
        })}
      </aside>

      {/* Desktop sidebar — fixed viewport height; main column scrolls alone */}
      <aside
        className={[
          'relative z-0 hidden h-dvh shrink-0 overflow-hidden border-r lg:flex',
          shell,
          collapsed ? 'w-[4.5rem]' : 'w-[16rem]',
        ].join(' ')}
      >
        {railBody({
          collapsed,
          showClose: false,
          onToggleCollapse,
          showSession: true,
        })}
      </aside>
    </>
  );
}
