import { Link } from 'react-router-dom';
import logoSrc from '../assets/logo.webp';

const SIZE_CLASS = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
};

/**
 * Reusable StockPulse mark + optional wordmark.
 * Square 1:1 WebP — keeps native proportions via object-contain.
 */
export default function Logo({
  size = 'md',
  showWordmark = false,
  subtitle = 'Market intelligence',
  to,
  className = '',
  imgClassName = '',
  wordmarkClassName = '',
}) {
  const mark = (
    <img
      src={logoSrc}
      alt={showWordmark || to ? '' : 'StockPulse'}
      width={40}
      height={40}
      decoding="async"
      className={[
        'aspect-square shrink-0 object-contain',
        SIZE_CLASS[size] || SIZE_CLASS.md,
        // Slight lift on dark surfaces so navy/slate stay crisp without inverting brand colors
        'dark:brightness-110 dark:contrast-[1.05]',
        imgClassName,
      ]
        .filter(Boolean)
        .join(' ')}
    />
  );

  const wordmark = showWordmark ? (
    <div className={['min-w-0', wordmarkClassName].filter(Boolean).join(' ')}>
      <div className="truncate font-title text-title-md leading-tight text-on-rail dark:text-dark-on-surface">
        StockPulse
      </div>
      {subtitle ? (
        <div className="truncate font-body text-body-sm text-rail-muted dark:text-dark-on-surface-variant">
          {subtitle}
        </div>
      ) : null}
    </div>
  ) : null;

  const content = (
    <span className={['inline-flex min-w-0 items-center gap-md', className].filter(Boolean).join(' ')}>
      {mark}
      {wordmark}
    </span>
  );

  if (to) {
    return (
      <Link to={to} className="inline-flex min-w-0 items-center no-underline" aria-label="StockPulse home">
        {content}
      </Link>
    );
  }

  return content;
}
