export default function ErrorState({ message, onRetry }) {
  return (
    <div
      className="sp-panel px-5 py-6"
      role="alert"
      style={{ borderColor: 'color-mix(in srgb, var(--sp-down) 45%, var(--sp-border))' }}
    >
      <p className="text-sm font-medium" style={{ color: 'var(--sp-down)' }}>
        {message || 'Unable to load data.'}
      </p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="sp-btn sp-btn-primary mt-3">
          Retry
        </button>
      ) : null}
    </div>
  );
}
