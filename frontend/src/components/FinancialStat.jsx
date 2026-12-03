export default function FinancialStat({ label, value, hint }) {
  return (
    <div className="sp-panel px-3 py-3">
      <p className="text-xs font-medium" style={{ color: 'var(--sp-muted)' }}>
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold tabular">{value}</p>
      {hint ? (
        <p className="mt-1 text-xs" style={{ color: 'var(--sp-muted)' }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
