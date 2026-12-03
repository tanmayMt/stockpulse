import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { stockService } from '../services/stockService';
import { getErrorMessage } from '../services/api';
import MsIcon from './MsIcon';

export default function StockSearch({ className = '', autoFocus = false }) {
  const [q, setQ] = useState('');
  const debounced = useDebounce(q, 400);
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!debounced.trim()) {
        setResults([]);
        return;
      }
      try {
        const res = await stockService.search(debounced.trim());
        if (!cancelled) {
          setResults(res.data.results || []);
          setError('');
          setOpen(true);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Search failed'));
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  return (
    <div className={`relative ${className}`}>
      <label className="sr-only" htmlFor="global-stock-search">
        Search stocks
      </label>
      <div className="relative flex-1">
        <MsIcon
          name="search"
          className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
        />
        <input
          id="global-stock-search"
          ref={inputRef}
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          type="search"
          placeholder="Search stocks, ETFs, or indices..."
          aria-label="Search stocks"
          className="w-full rounded border border-light-outline-variant bg-light-surface py-sm pl-2xl pr-xl font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface"
        />
        <span className="absolute right-sm top-1/2 hidden -translate-y-1/2 items-center rounded-sm border border-light-outline-variant bg-light-surface-container px-sm py-xs font-mono text-mono-sm text-light-on-surface-variant sm:inline-flex dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant">
          ⌘K
        </span>
      </div>
      {open && (results.length > 0 || error) ? (
        <div className="absolute z-50 mt-1 max-h-72 w-full overflow-auto rounded border border-light-outline-variant bg-light-surface-container-lowest shadow-md dark:border-dark-outline-variant dark:bg-dark-surface-container">
          {error ? (
            <p className="px-md py-sm font-body text-body-sm text-negative">{error}</p>
          ) : (
            results.map((r) => (
              <button
                key={`${r.symbol}-${r.exchange || ''}`}
                type="button"
                className="flex w-full items-center justify-between gap-md px-md py-sm text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setOpen(false);
                  setQ('');
                  navigate(`/stocks/${encodeURIComponent(r.symbol)}`);
                }}
              >
                <span>
                  <span className="block font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
                    {r.symbol}
                  </span>
                  <span className="block font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {r.shortName || r.longName || r.companyName || '—'}
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">{r.exchange || ''}</span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
