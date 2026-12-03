import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MsIcon from '../components/MsIcon';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

const inputClass =
  'w-full rounded border border-light-outline-variant bg-light-surface py-sm pl-2xl pr-md font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="sign-in-heading"
      className="flex flex-col gap-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container lg:p-2xl"
    >
      <header className="flex flex-col gap-xs">
        <h2
          id="sign-in-heading"
          className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Sign in
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Access your StockPulse dashboard
        </p>
      </header>

      {error ? (
        <p
          className="rounded border border-negative-container bg-negative-container px-md py-sm font-body text-body-sm text-on-negative-container"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <form className="flex flex-col gap-md" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-xs">
          <label
            htmlFor="login-email"
            className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Email address
          </label>
          <div className="relative">
            <MsIcon
              name="mail"
              className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="name@company.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-col gap-xs">
          <label
            htmlFor="login-password"
            className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Password
          </label>
          <div className="relative">
            <MsIcon
              name="lock"
              className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className={`${inputClass} pr-2xl`}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-xs top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant"
              onClick={() => setShowPassword((v) => !v)}
            >
              <MsIcon name={showPassword ? 'visibility_off' : 'visibility'} className="text-lg" />
            </button>
          </div>
        </div>

        <label className="flex items-center gap-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
          <input
            type="checkbox"
            checked={form.rememberMe}
            onChange={(e) => setForm((f) => ({ ...f, rememberMe: e.target.checked }))}
            className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
          />
          Remember me
        </label>

        <button
          type="submit"
          disabled={busy}
          className="mt-xs inline-flex w-full items-center justify-center gap-sm rounded bg-light-primary px-lg py-md font-label text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:opacity-55"
        >
          <span>{busy ? 'Signing in…' : 'Sign in'}</span>
          {!busy ? <MsIcon name="arrow_forward" className="text-base" /> : null}
        </button>
      </form>

      <div className="border-t border-light-outline-variant pt-md text-center dark:border-dark-outline-variant">
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          New here?
        </span>{' '}
        <Link
          to="/register"
          className="ml-xs font-label text-label-lg text-light-primary hover:underline dark:text-dark-primary"
        >
          Create an account
        </Link>
      </div>
    </section>
  );
}
