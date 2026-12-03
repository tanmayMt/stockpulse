export default function EmptyState({ title, description, action }) {
  return (
    <div className="sp-panel flex flex-col items-start gap-2 px-5 py-8">
      <h3 className="text-sm font-semibold">{title}</h3>
      {description ? (
        <p className="text-sm" style={{ color: 'var(--sp-muted)' }}>
          {description}
        </p>
      ) : null}
      {action}
    </div>
  );
}
