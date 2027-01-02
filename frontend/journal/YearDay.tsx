import { l } from '../i18n.ts';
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
      aria-label={year + l(', day ') + number + l(' of ') + total}
    >
      <g fill="none" stroke="currentColor" stroke-width="2.5">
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
        <text x="32" y="27" font-size="12" fill="var(--soft)">
          {year}
        </text>
        <text x="32" y="43" font-size="11" font-weight="600">
          {number}/{total}
        </text>
      </g>
    </svg>
  );
}
