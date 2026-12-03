import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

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
    <form onSubmit={onSubmit} className="sp-panel p-6" noValidate>
      <h1 className="text-xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
        Access your StockPulse dashboard
      </p>

      {error ? (
        <p
          className="mt-4 rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'color-mix(in srgb, var(--sp-down) 40%, var(--sp-border))', color: 'var(--sp-down)' }}
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <label className="mt-5 block text-sm font-medium" htmlFor="login-email">
        Email address
      </label>
      <input
        id="login-email"
        type="email"
        autoComplete="email"
        required
        value={form.email}
        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        className="sp-input mt-1"
      />

      <label className="mt-4 block text-sm font-medium" htmlFor="login-password">
        Password
      </label>
      <div className="relative mt-1">
        <input
          id="login-password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          className="sp-input pr-10"
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <label className="mt-4 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.rememberMe}
          onChange={(e) => setForm((f) => ({ ...f, rememberMe: e.target.checked }))}
        />
        Remember me
      </label>

      <button type="submit" disabled={busy} className="sp-btn sp-btn-primary mt-6 w-full py-2.5">
        {busy ? 'Signing in…' : 'Sign in'}
      </button>

      <p className="mt-4 text-center text-sm" style={{ color: 'var(--sp-muted)' }}>
        New here?{' '}
        <Link to="/register" className="font-medium" style={{ color: 'var(--sp-accent)' }}>
          Create an account
        </Link>
      </p>
    </form>
  );
}
