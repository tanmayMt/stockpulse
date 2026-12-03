export default function ErrorState({ message, onRetry }) {
  return (
    <div
      className="rounded-md border border-negative-container bg-light-surface-container-lowest px-xl py-xl dark:border-dark-outline-variant dark:bg-dark-surface-container"
      role="alert"
    >
      <p className="font-label text-label-lg text-on-negative-container dark:text-negative-container">
        {message || 'Unable to load data.'}
      </p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="sp-btn sp-btn-primary mt-md">
          Retry
        </button>
      ) : null}
    </div>
  );
}
