/**
 * Client-only US equities session label for the sidebar.
 * Uses America/New_York wall time — does not account for exchange holidays.
 */

function nyParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    weekday: parts.weekday,
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour === '24' ? '0' : parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function isWeekend(weekday) {
  return weekday === 'Sat' || weekday === 'Sun';
}

/** Regular session: 09:30–16:00 ET weekdays. */
export function getUsEquitySession(now = new Date()) {
  const p = nyParts(now);
  if (isWeekend(p.weekday)) {
    return {
      status: 'CLOSED',
      label: 'US Equities',
      detail: 'NYSE & NASDAQ — Weekend',
      countdown: null,
    };
  }

  const mins = p.hour * 60 + p.minute;
  const open = 9 * 60 + 30;
  const close = 16 * 60;

  if (mins >= open && mins < close) {
    const remain = close - mins;
    const h = String(Math.floor(remain / 60)).padStart(2, '0');
    const m = String(remain % 60).padStart(2, '0');
    return {
      status: 'OPEN',
      label: 'US Equities',
      detail: 'NYSE & NASDAQ Regular Session',
      countdown: `Closes in ${h}h ${m}m`,
    };
  }

  if (mins < open) {
    const remain = open - mins;
    const h = String(Math.floor(remain / 60)).padStart(2, '0');
    const m = String(remain % 60).padStart(2, '0');
    return {
      status: 'PRE',
      label: 'US Equities',
      detail: 'NYSE & NASDAQ Pre-Market',
      countdown: `Opens in ${h}h ${m}m`,
    };
  }

  return {
    status: 'CLOSED',
    label: 'US Equities',
    detail: 'NYSE & NASDAQ After Hours',
    countdown: 'Regular session closed',
  };
}
