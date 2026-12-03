import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { stockService } from '../services/stockService';
import { getErrorMessage } from '../services/api';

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
      <div
        className="flex items-center gap-2 rounded-lg border px-3 py-2"
        style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
      >
        <Search size={16} style={{ color: 'var(--sp-muted)' }} aria-hidden="true" />
        <input
          id="global-stock-search"
          ref={inputRef}
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search stocks"
          className="w-full bg-transparent text-sm outline-none"
        />
        <kbd
          className="hidden rounded border px-1.5 py-0.5 text-[10px] font-medium sm:inline"
          style={{ borderColor: 'var(--sp-border)', color: 'var(--sp-muted)' }}
        >
          ⌘K
        </kbd>
      </div>
      {open && (results.length > 0 || error) ? (
        <div
          className="absolute left-0 right-0 top-full z-40 mt-1 max-h-72 overflow-auto rounded-lg border shadow-lg"
          style={{ background: 'var(--sp-surface)', borderColor: 'var(--sp-border)', boxShadow: 'var(--sp-shadow-md)' }}
          role="listbox"
        >
          {error ? (
            <p className="px-3 py-2 text-sm" style={{ color: 'var(--sp-down)' }}>
              {error}
            </p>
          ) : (
            results.map((r) => (
              <button
                key={r.symbol}
                type="button"
                role="option"
                className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-[var(--sp-surface-2)]"
                onMouseDown={() => {
                  navigate(`/stocks/${encodeURIComponent(r.symbol)}`);
                  setQ('');
                  setOpen(false);
                }}
              >
                <span>
                  <span className="font-semibold">{r.symbol}</span>
                  <span className="mt-0.5 block text-xs" style={{ color: 'var(--sp-muted)' }}>
                    {r.shortName || r.longName}
                  </span>
                </span>
                <span className="text-xs" style={{ color: 'var(--sp-muted)' }}>
                  {r.exchange}
                </span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
