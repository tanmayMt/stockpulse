/**
 * Create-account form — client UX mirrors server Zod rules (length + letter + digit).
 * Strength meter is advisory only; final validation happens in auth.validator.js.
 */
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MsIcon from '../components/MsIcon';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

/** Shared auth field shell — fixed height + icon gutters so text never overlaps marks. */
const fieldShell =
  'relative flex h-[2.75rem] w-full min-w-0 items-center rounded border border-light-outline-variant bg-light-surface dark:border-dark-outline-variant dark:bg-dark-surface';

const fieldIcon =
  'pointer-events-none absolute left-[0.75rem] top-1/2 z-[1] -translate-y-1/2 text-[1.25rem] leading-none text-light-on-surface-variant dark:text-dark-on-surface-variant';

const fieldInputBase =
  'h-full w-full min-w-0 truncate rounded border-0 bg-transparent py-0 pl-[2.75rem] font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant';

const fieldInput = `${fieldInputBase} pr-[0.75rem]`;
const fieldInputWithToggle = `${fieldInputBase} pr-[2.75rem]`;

/** Heuristic 0–4 score for the strength bars (not a cryptographic strength estimate). */
function passwordScore(val) {
  let score = 0;
  if (val.length >= 8) score += 1;
  if (/[A-Za-z]/.test(val)) score += 1;
  if (/[0-9]/.test(val)) score += 1;
  if (/[^A-Za-z0-9]/.test(val)) score += 1;
  return score;
}

const STRENGTH_LABELS = ['Min. 8 chars', 'Weak', 'Fair', 'Good', 'Strong'];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const score = useMemo(() => passwordScore(form.password), [form.password]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="create-account-heading"
      className="flex w-full min-w-0 flex-col gap-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg sm:p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container lg:p-2xl"
    >
      <header className="flex flex-col gap-xs">
        <h2
          id="create-account-heading"
          className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Create account
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Register to save a personal watchlist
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

      <form className="flex w-full min-w-0 flex-col gap-md" onSubmit={onSubmit} noValidate>
        <div className="flex min-w-0 flex-col gap-xs">
          <label htmlFor="fullName" className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
            Full name
          </label>
          <div className={fieldShell}>
            <MsIcon name="person" className={fieldIcon} />
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              placeholder="Enter your full name"
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              className={fieldInput}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-xs">
          <label
            htmlFor="emailAddress"
            className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Email address
          </label>
          <div className={fieldShell}>
            <MsIcon name="mail" className={fieldIcon} />
            <input
              id="emailAddress"
              name="emailAddress"
              type="email"
              autoComplete="email"
              required
              placeholder="name@company.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className={fieldInput}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-xs">
          <div className="flex items-center justify-between gap-sm">
            <label
              htmlFor="passwordInput"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Password
            </label>
            <span className="shrink-0 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {STRENGTH_LABELS[score]}
            </span>
          </div>
          <div className={fieldShell}>
            <MsIcon name="lock" className={fieldIcon} />
            <input
              id="passwordInput"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Create a password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className={fieldInputWithToggle}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-[0.375rem] top-1/2 z-[1] inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant"
              onClick={() => setShowPassword((v) => !v)}
            >
              <MsIcon name={showPassword ? 'visibility_off' : 'visibility'} className="text-[1.25rem] leading-none" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-xs pt-xs" aria-hidden="true">
            {[0, 1, 2, 3].map((idx) => {
              const active = idx < score;
              const tone =
                score <= 1 ? 'bg-negative' : score <= 2 ? 'bg-warning' : 'bg-positive';
              return (
                <div
                  key={idx}
                  className={`h-1 rounded-full ${
                    active ? tone : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                  }`}
                />
              );
            })}
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            At least 8 characters with a letter and a number
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-xs">
          <label
            htmlFor="confirmPasswordInput"
            className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Confirm password
          </label>
          <div className={fieldShell}>
            <MsIcon name="verified" className={fieldIcon} />
            <input
              id="confirmPasswordInput"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              className={fieldInput}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-xs inline-flex h-[2.75rem] w-full items-center justify-center gap-sm rounded bg-light-primary px-lg font-label text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:opacity-55"
        >
          <span>{busy ? 'Creating account…' : 'Create account'}</span>
          {!busy ? <MsIcon name="arrow_forward" className="text-base" /> : null}
        </button>

        <p className="text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          By registering, you agree to StockPulse Terms &amp; Market Data Policy.
        </p>
      </form>

      <div className="border-t border-light-outline-variant pt-md text-center dark:border-dark-outline-variant">
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Already registered?
        </span>{' '}
        <Link
          to="/login"
          className="ml-xs font-label text-label-lg text-light-primary hover:underline dark:text-dark-primary"
        >
          Sign in
        </Link>
      </div>
    </section>
  );
}
