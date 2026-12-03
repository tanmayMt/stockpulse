import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function UserDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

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
        className="sp-btn sp-btn-secondary"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <UserRound size={14} />
        <span className="max-w-[110px] truncate">{user?.fullName?.split(' ')[0] || 'Account'}</span>
        <ChevronDown size={14} />
      </button>
      {open ? (
        <div
          className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border"
          style={{ background: 'var(--sp-surface)', borderColor: 'var(--sp-border)', boxShadow: 'var(--sp-shadow-md)' }}
          role="menu"
        >
          <div className="border-b px-3 py-2" style={{ borderColor: 'var(--sp-border)' }}>
            <p className="truncate text-sm font-medium">{user?.fullName}</p>
            <p className="truncate text-xs" style={{ color: 'var(--sp-muted)' }}>
              {user?.email}
            </p>
          </div>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--sp-surface-2)]"
            onClick={() => {
              setOpen(false);
              navigate('/profile');
            }}
          >
            <UserRound size={14} />
            Profile
          </button>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--sp-surface-2)]"
            onClick={() => {
              setOpen(false);
              onLogout?.();
            }}
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
