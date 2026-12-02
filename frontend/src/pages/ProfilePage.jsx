import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/format';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
          Account details for your StockPulse session
        </p>
      </div>

      <div
        className="rounded-xl border p-5"
        style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
      >
        <dl className="space-y-4 text-sm">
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
    </div>
  );
}
