export default function ErrorState({ message, onRetry }) {
  return (
    <div
      className="rounded-xl border px-5 py-6"
      style={{ borderColor: 'var(--sp-down)', background: 'var(--sp-surface)' }}
      role="alert"
    >
      <p className="text-sm font-medium" style={{ color: 'var(--sp-down)' }}>
        {message || 'Unable to load data.'}
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-md px-3 py-1.5 text-sm font-medium text-white"
          style={{ background: 'var(--sp-accent)' }}
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}
