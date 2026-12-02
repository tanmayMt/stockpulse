import { Star } from 'lucide-react';
import { useState } from 'react';
import { useWatchlist } from '../context/WatchlistContext';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function WatchlistButton({ symbol, compact = false }) {
  const { isInWatchlist, toggle } = useWatchlist();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const active = isInWatchlist(symbol);

  const onClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setBusy(true);
    try {
      await toggle(symbol);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Watchlist update failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? `Remove ${symbol} from watchlist` : `Add ${symbol} to watchlist`}
      className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium disabled:opacity-60"
      style={{
        borderColor: active ? 'var(--sp-accent)' : 'var(--sp-border)',
        background: active ? 'var(--sp-accent-soft)' : 'transparent',
        color: active ? 'var(--sp-accent)' : 'var(--sp-text)',
      }}
    >
      <Star size={14} fill={active ? 'currentColor' : 'none'} />
      {!compact ? (active ? 'Watching' : 'Watch') : null}
    </button>
  );
}
