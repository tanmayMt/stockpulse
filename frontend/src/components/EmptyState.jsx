export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-start gap-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-xl py-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">{title}</h3>
      {description ? (
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {description}
        </p>
      ) : null}
      {action}
    </div>
  );
}
