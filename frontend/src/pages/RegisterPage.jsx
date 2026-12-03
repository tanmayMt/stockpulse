import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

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
    <form onSubmit={onSubmit} className="sp-panel p-6" noValidate>
      <h1 className="text-xl font-semibold tracking-tight">Create account</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
        Register to save a personal watchlist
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

      {[
        { id: 'fullName', label: 'Full name', type: 'text', autoComplete: 'name' },
        { id: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
      ].map((field) => (
        <div key={field.id} className="mt-4">
          <label className="block text-sm font-medium" htmlFor={field.id}>
            {field.label}
          </label>
          <input
            id={field.id}
            type={field.type}
            autoComplete={field.autoComplete}
            required
            value={form[field.id]}
            onChange={(e) => setForm((f) => ({ ...f, [field.id]: e.target.value }))}
            className="sp-input mt-1"
          />
        </div>
      ))}

      <label className="mt-4 block text-sm font-medium" htmlFor="password">
        Password
      </label>
      <div className="relative mt-1">
        <input
          id="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={8}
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
      <p className="mt-1 text-xs" style={{ color: 'var(--sp-muted)' }}>
        At least 8 characters with a letter and a number
      </p>

      <label className="mt-4 block text-sm font-medium" htmlFor="confirmPassword">
        Confirm password
      </label>
      <input
        id="confirmPassword"
        type={showPassword ? 'text' : 'password'}
        autoComplete="new-password"
        required
        value={form.confirmPassword}
        onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
        className="sp-input mt-1"
      />

      <button type="submit" disabled={busy} className="sp-btn sp-btn-primary mt-6 w-full py-2.5">
        {busy ? 'Creating account…' : 'Create account'}
      </button>

      <p className="mt-4 text-center text-sm" style={{ color: 'var(--sp-muted)' }}>
        Already registered?{' '}
        <Link to="/login" className="font-medium" style={{ color: 'var(--sp-accent)' }}>
          Sign in
        </Link>
      </p>
    </form>
  );
}
