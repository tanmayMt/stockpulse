import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { stockService } from '../services/stockService';
import { getErrorMessage } from '../services/api';

export default function StockSearch({ className = '' }) {
  const [q, setQ] = useState('');
  const debounced = useDebounce(q, 400);
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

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
        <Search size={16} style={{ color: 'var(--sp-muted)' }} />
        <input
          id="global-stock-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search by name or ticker"
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>
      {open && (results.length > 0 || error) ? (
        <div
          className="absolute left-0 right-0 top-full z-40 mt-1 max-h-72 overflow-auto rounded-lg border shadow-lg"
          style={{ background: 'var(--sp-surface)', borderColor: 'var(--sp-border)' }}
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
                className="flex w-full items-start justify-between gap-3 px-3 py-2 text-left text-sm hover:opacity-80"
                onMouseDown={() => {
                  navigate(`/stocks/${encodeURIComponent(r.symbol)}`);
                  setQ('');
                  setOpen(false);
                }}
              >
                <span>
                  <span className="font-medium">{r.symbol}</span>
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
