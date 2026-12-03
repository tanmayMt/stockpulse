import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import MsIcon from '../components/MsIcon';
import { formatDateTime } from '../utils/format';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  const avatar =
    String(user?.fullName || 'SP')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'SP';

  return (
    <div className="relative z-0 flex w-full max-w-[42rem] flex-col gap-xl">
      <header className="min-w-0">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Profile &amp; Settings
        </h1>
        <p className="mt-xs font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Account details and workspace preferences
        </p>
      </header>

      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg sm:p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="mb-lg flex min-w-0 items-center gap-md">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-secondary-container font-mono text-mono-md text-light-on-secondary-container dark:border-dark-outline-variant">
            {avatar}
          </div>
          <div className="min-w-0">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Account</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Signed-in identity
            </p>
          </div>
        </div>
        <dl className="grid gap-lg">
          <div className="min-w-0">
            <dt className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Full name
            </dt>
            <dd className="mt-xs break-words font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              {user?.fullName}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Email
            </dt>
            <dd className="mt-xs break-all font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              {user?.email}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Member since
            </dt>
            <dd className="mt-xs font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
              {formatDateTime(user?.createdAt)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg sm:p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <div className="min-w-0">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Appearance
            </h2>
            <p className="mt-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Current theme: {theme}
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>

      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg sm:p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Session</h2>
        <p className="mt-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Sign out of StockPulse on this device.
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-lg inline-flex items-center gap-sm rounded border border-light-outline-variant px-lg py-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low dark:border-dark-outline-variant dark:text-dark-on-surface"
        >
          <MsIcon name="logout" className="text-base" />
          Logout
        </button>
      </section>
    </div>
  );
}
