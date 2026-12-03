import { useState } from 'react';
import MsIcon from './MsIcon';
import { useWatchlist } from '../context/WatchlistContext';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function WatchlistButton({ symbol, compact = false, className = '' }) {
  const { isInWatchlist, toggle } = useWatchlist();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const inList = isInWatchlist(symbol);

  const onClick = async (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (!symbol || busy) return;
    setBusy(true);
    try {
      await toggle(symbol);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Watchlist update failed'));
    } finally {
      setBusy(false);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        aria-label={inList ? 'Remove from watchlist' : 'Add to watchlist'}
        className={`inline-flex h-8 w-8 items-center justify-center rounded border border-light-outline-variant text-light-primary transition-colors duration-state-change hover:bg-light-secondary-container dark:border-dark-outline-variant dark:text-dark-primary ${className}`}
      >
        <MsIcon name="star" fill={inList} className="text-base" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={`inline-flex items-center gap-xs rounded px-md py-xs font-label text-label-lg transition-colors duration-state-change ${
        inList
          ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
          : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low dark:border-dark-outline-variant dark:text-dark-on-surface'
      } ${className}`}
    >
      <MsIcon name="star" fill={inList} className="text-base" />
      <span>{inList ? 'In Watchlist' : 'Add to Watchlist'}</span>
    </button>
  );
}
