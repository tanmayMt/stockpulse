export default function LoadingSkeleton({ rows = 4, className = '' }) {
  return (
    <div
      className={`flex flex-col gap-md ${className}`}
      aria-busy="true"
      aria-label="Loading"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="skeleton h-10 w-full rounded border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
        />
      ))}
    </div>
  );
}
