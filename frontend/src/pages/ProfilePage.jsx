import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import { formatDateTime } from '../utils/format';

export default function ProfilePage() {
  const { user } = useAuth();
  const { theme } = useTheme();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Profile & settings</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
          Account details and workspace preferences
        </p>
      </div>

      <div className="sp-panel p-5">
        <h2 className="text-sm font-semibold">Account</h2>
        <dl className="mt-4 space-y-4 text-sm">
          <div>
            <dt style={{ color: 'var(--sp-muted)' }}>Full name</dt>
            <dd className="mt-1 font-medium">{user?.fullName}</dd>
          </div>
          <div>
            <dt style={{ color: 'var(--sp-muted)' }}>Email</dt>
            <dd className="mt-1 font-medium">{user?.email}</dd>
          </div>
          <div>
            <dt style={{ color: 'var(--sp-muted)' }}>Member since</dt>
            <dd className="mt-1 font-medium">{formatDateTime(user?.createdAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="sp-panel p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Appearance</h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
              Current theme: {theme}
            </p>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
