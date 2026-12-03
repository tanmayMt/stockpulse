import { useEffect, useState } from 'react';
import StockSearch from './StockSearch';
import MarketStatus from './MarketStatus';
import ThemeToggle from './ThemeToggle';
import UserDropdown from './UserDropdown';
import MsIcon from './MsIcon';
import Logo from './Logo';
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
    <header className="z-20 flex w-full min-w-0 shrink-0 flex-wrap items-center justify-between gap-md border-b border-light-outline-variant bg-light-surface-container-lowest px-md py-md sm:gap-lg sm:px-lg lg:px-xl xl:px-2xl dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
      <div className="flex min-w-0 flex-1 items-center gap-md sm:max-w-[42rem] lg:max-w-[48rem] xl:max-w-[56rem]">
        <button
          type="button"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-light-outline-variant text-light-on-surface-variant lg:hidden dark:border-dark-outline-variant"
          onClick={onOpenSidebar}
          aria-label="Open menu"
        >
          <MsIcon name="menu" />
        </button>
        <Logo size="sm" to="/dashboard" className="lg:hidden" />
        <StockSearch className="min-w-0 flex-1" />
      </div>

      <div className="flex shrink-0 items-center gap-sm sm:gap-lg">
        <div className="hidden lg:block">
          <MarketStatus status={marketStatus.status} retrievedAt={marketStatus.retrievedAt} />
        </div>
        <ThemeToggle />
        <UserDropdown user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
