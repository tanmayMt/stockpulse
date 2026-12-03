import MsIcon from './MsIcon';

/** Left marketing panel — exact StockPulse Stitch auth layout. */
export default function AuthMarketPanel() {
  return (
    <aside className="flex min-h-0 flex-col justify-between gap-2xl border-b border-light-outline-variant bg-rail p-xl text-on-rail dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface lg:min-h-screen lg:border-b-0 lg:border-r lg:p-2xl">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-md">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-light-primary font-headline text-title-md text-light-on-primary">
            SP
          </div>
          <div>
            <div className="font-title text-title-md leading-tight text-on-rail dark:text-dark-on-surface">
              StockPulse
            </div>
            <div className="font-body text-body-sm text-rail-muted dark:text-dark-on-surface-variant">
              Market intelligence
            </div>
          </div>
        </div>
        <span className="hidden items-center gap-xs rounded-full border border-light-outline-variant bg-rail-active px-md py-xs font-mono text-mono-sm text-on-positive-container sm:inline-flex dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-positive-container">
          <span className="h-2 w-2 rounded-full bg-on-positive-container dark:bg-positive-container" />
          LIVE FEED
        </span>
      </header>

      <div className="my-auto flex max-w-[32rem] flex-col gap-xl">
        <div className="flex flex-col gap-md">
          <h1 className="text-balance font-display text-display-lg-mobile text-on-rail dark:text-dark-on-surface lg:text-display-lg">
            Clarity for every session.
          </h1>
          <p className="max-w-prose text-pretty font-body text-body-md text-rail-muted dark:text-dark-on-surface-variant">
            Track Indian and US equities with delayed Yahoo Finance quotes, persistent watchlists, and a
            workspace designed for focus.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-md sm:grid-cols-2">
          <article className="flex h-full flex-col justify-between gap-xs rounded-md border border-light-outline-variant bg-rail-active p-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <span className="font-label text-label-sm uppercase text-rail-muted dark:text-dark-on-surface-variant">
              Coverage
            </span>
            <span className="font-title text-title-md text-on-rail dark:text-dark-on-surface">
              NSE + US majors
            </span>
          </article>
          <article className="flex h-full flex-col justify-between gap-xs rounded-md border border-light-outline-variant bg-rail-active p-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <span className="font-label text-label-sm uppercase text-rail-muted dark:text-dark-on-surface-variant">
              Data
            </span>
            <span className="font-title text-title-md text-on-rail dark:text-dark-on-surface">
              Yahoo Finance
            </span>
          </article>
        </div>

        <div className="flex flex-col gap-md rounded-md border border-light-outline-variant bg-rail-active p-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm uppercase text-rail-muted dark:text-dark-on-surface-variant">
              Session Benchmarks
            </span>
            <span className="font-mono text-mono-sm tabular-nums text-rail-muted dark:text-dark-on-surface-variant">
              DELAYED 15M
            </span>
          </div>
          <div className="grid grid-cols-3 gap-md border-t border-light-outline-variant pt-sm dark:border-dark-outline-variant">
            {[
              {
                label: 'NIFTY 50',
                value: '24,274.90',
                change: '+0.74%',
                points: '1,13 10,11 20,12 30,7 40,5 47,2',
              },
              {
                label: 'S&P 500',
                value: '5,984.42',
                change: '+1.18%',
                points: '1,14 10,12 20,9 30,10 40,5 47,2',
              },
              {
                label: 'NASDAQ',
                value: '21,148.90',
                change: '+1.64%',
                points: '1,15 10,13 20,10 30,8 40,4 47,1',
              },
            ].map((row) => (
              <div key={row.label} className="flex flex-col gap-xs">
                <div className="font-mono text-mono-sm text-rail-muted dark:text-dark-on-surface-variant">
                  {row.label}
                </div>
                <div className="font-mono text-mono-md tabular-nums text-on-rail dark:text-dark-on-surface">
                  {row.value}
                </div>
                <div className="flex items-center justify-between gap-xs">
                  <span className="font-mono text-mono-sm tabular-nums text-on-positive-container dark:text-positive-container">
                    {row.change}
                  </span>
                  <svg className="h-4 w-12 shrink-0" viewBox="0 0 48 16" fill="none" aria-hidden="true">
                    <polyline
                      points={row.points}
                      stroke="#059669"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-md border-t border-light-outline-variant pt-md dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center gap-lg">
          <span className="inline-flex items-center gap-xs font-mono text-mono-sm text-rail-muted dark:text-dark-on-surface-variant">
            <MsIcon name="verified_user" className="text-sm" />
            256-bit TLS
          </span>
          <span className="inline-flex items-center gap-xs font-mono text-mono-sm text-rail-muted dark:text-dark-on-surface-variant">
            <MsIcon name="lock_open" className="text-sm" />
            Zero brokerage lock-in
          </span>
        </div>
        <span className="font-mono text-mono-sm text-rail-muted dark:text-dark-on-surface-variant">
          Delayed quotes · Not investment advice
        </span>
      </footer>
    </aside>
  );
}
