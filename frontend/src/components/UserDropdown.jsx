import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MsIcon from './MsIcon';

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'SP';
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export default function UserDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const first = user?.fullName?.split(' ')[0] || 'Account';

  useEffect(() => {
    const onDoc = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="inline-flex items-center gap-sm rounded border border-light-outline-variant bg-light-surface-container-lowest px-md py-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-light-secondary-container font-mono text-[9px] text-light-on-secondary-container">
          {initials(user?.fullName)}
        </span>
        <span className="max-w-[110px] truncate">{first}</span>
        <MsIcon name="expand_more" className="text-base text-light-on-surface-variant" />
      </button>
      {open ? (
        <div
          className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-lowest shadow-md dark:border-dark-outline-variant dark:bg-dark-surface-container"
          role="menu"
        >
          <div className="border-b border-light-outline-variant px-md py-sm dark:border-dark-outline-variant">
            <p className="truncate font-label text-label-lg">{user?.fullName}</p>
            <p className="truncate font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {user?.email}
            </p>
          </div>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-sm px-md py-sm text-left font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
            onClick={() => {
              setOpen(false);
              navigate('/profile');
            }}
          >
            <MsIcon name="person" className="text-base" />
            Profile
          </button>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-sm px-md py-sm text-left font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
            onClick={() => {
              setOpen(false);
              onLogout?.();
            }}
          >
            <MsIcon name="logout" className="text-base" />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
