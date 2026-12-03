export default function FinancialStat({ label, value }) {
  return (
    <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <div className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </div>
      <div className="mt-xs font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
        {value}
      </div>
    </div>
  );
}
