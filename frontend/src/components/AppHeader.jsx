import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import StockSearch from './StockSearch';
import MarketStatus from './MarketStatus';
import ThemeToggle from './ThemeToggle';
import UserDropdown from './UserDropdown';
import { api } from '../services/api';

export default function AppHeader({ user, onLogout, onOpenSidebar }) {
  const [marketStatus, setMarketStatus] = useState({ status: 'checking', retrievedAt: null });

  useEffect(() => {
    let cancelled = false;
    async function ping() {
      try {
        const res = await api.get('/health');
        if (!cancelled) {
          setMarketStatus({
            status: res.data.data.status,
            retrievedAt: res.data.data.lastSuccessfulMarketFetchAt || res.data.data.timestamp,
          });
        }
      } catch {
        if (!cancelled) setMarketStatus({ status: 'unavailable', retrievedAt: null });
      }
    }
    ping();
    const id = setInterval(ping, 60000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <header
      className="sticky top-0 z-20 border-b px-4 py-3"
      style={{ background: 'color-mix(in srgb, var(--sp-surface) 92%, transparent)', borderColor: 'var(--sp-border)', backdropFilter: 'blur(8px)' }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="sp-btn sp-btn-secondary p-2 lg:hidden" onClick={onOpenSidebar} aria-label="Open menu">
          <Menu size={18} />
        </button>
        <StockSearch className="min-w-[220px] flex-1" />
        <div className="hidden md:block">
          <MarketStatus status={marketStatus.status} retrievedAt={marketStatus.retrievedAt} />
        </div>
        <ThemeToggle />
        <UserDropdown user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
