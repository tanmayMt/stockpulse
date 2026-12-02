export default function EmptyState({ title, description, action }) {
  return (
    <div
      className="flex flex-col items-start gap-2 rounded-xl border px-5 py-8"
      style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
    >
      <h3 className="text-base font-semibold">{title}</h3>
      {description ? (
        <p className="text-sm" style={{ color: 'var(--sp-muted)' }}>
          {description}
        </p>
      ) : null}
      {action}
    </div>
  );
}
