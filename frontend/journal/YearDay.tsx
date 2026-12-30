import { ordinal } from '../calendarDates';

export function YearDay({ day }: { day: string }) {
  const year = day.slice(0, 4);
  const number = ordinal(day);
  const total = ordinal(year + '-12-31');
  return (
    <svg
      class="year-day"
      viewBox="0 0 64 64"
      role="img"
      aria-label={year + ', Tag ' + number + ' von ' + total}
    >
      <g fill="none" stroke="currentColor" stroke-width="3">
        <circle cx="32" cy="32" r="30" opacity=".18" />
        <circle
          cx="32"
          cy="32"
          r="30"
          pathLength="1"
          stroke-dasharray={number / total + ' 1'}
          stroke-linecap="round"
          transform="rotate(-90 32 32)"
        />
      </g>
      <g text-anchor="middle" fill="var(--ink)">
        <text x="32" y="28" font-size="12">
          {year}
        </text>
        <text x="32" y="43" font-size="12" font-weight="600">
          {number}/{total}
        </text>
      </g>
    </svg>
  );
}
