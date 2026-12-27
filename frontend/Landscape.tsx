import { useId } from 'preact/hooks';
// Fixed coordinates keep the illustration identical across renders and screen sizes.
function ridge(
  id: string,
  count: number,
  base: number,
  height: number,
  tone: string,
  seed: number,
) {
  return Array.from({ length: count }, (_, i) => {
    const x = (i / count) * 620 - 10;
    const edge = Math.abs(x - 313) / 310;
    const scale = height * (0.25 + 0.75 * Math.abs(Math.sin(seed * i + 3))) * (0.2 + edge);
    return (
      <use
        href={'#' + id + 'fir'}
        fill={tone}
        transform={`translate(${x} ${base - edge * edge * 55}) scale(${scale})`}
      />
    );
  });
}
export function Landscape() {
  const id = useId();
  return (
    <svg
      class="landscape"
      viewBox="0 0 600 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id + 'aura'}>
          <stop stop-color="#fff5c3" stop-opacity=".6" />
          <stop offset="1" stop-color="#ffe4a9" stop-opacity="0" />
        </radialGradient>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stop-color="#171d4e" />
          <stop offset=".37" stop-color="#747bd9" />
          <stop offset=".65" stop-color="#f6ce92" />
        </linearGradient>
        <linearGradient id={id + 'lake'} x2="0" y2="1">
          <stop stop-color="#a7abed" />
          <stop offset="1" stop-color="#292f6a" />
        </linearGradient>
        <path
          id={id + 'fir'}
          d="M0 -100L-4 -80 -2 -82 -8 -65 -4 -68 -12 -51 -6 -54 -16 -37 -10 -40 -18 -23 -11 -26 -22 -8 -2 -12 -2 0 2 0 2 -12 21 -9 12 -28 18 -25 9 -42 15 -38 6 -56 11 -52 4 -70 8 -67 2 -83 4 -80Z"
        />
        <filter id={id + 'grain'}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".7"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="600" height="600" fill={'url(#' + id + 'sky)'} />
      {Array.from({ length: 76 }, (_, i) => (
        <circle
          cx={(i * 137) % 600}
          cy={(i * i * 73) % 241}
          r={(i % 4) * 0.32 + 0.35}
          fill="#f0f5ff"
          opacity=".7"
        />
      ))}

      <path
        fill="#9d9cdb"
        d="M0 302L111 220 166 271 189 260 264 322 364 246 403 275 468 221 600 288V423H0Z"
      />
      <path
        fill="#6469b6"
        d="M0 293L59 238 92 255 172 186 195 210 207 216 280 288 307 295 372 342 471 251 600 291V423H0Z"
      />
      <path
        fill="#d4cff1"
        d="M92 255L172 186 195 210 207 216 244 253 190 222 170 199 174 221 152 215 123 248 137 221Z"
      />
      <path
        fill="#454e96"
        d="M0 242L99 293 119 289 219 342 270 367 370 321 390 315 521 236 600 242V425H0Z"
      />
      <path fill="#333e81" d="M0 294Q168 340 297 403Q449 330 600 294V420H0Z" />
      {ridge(id, 135, 416, 0.65, '#333e81', 71)}
      <path d="M0 416Q300 399 600 416V600H0Z" fill={'url(#' + id + 'lake)'} />
      {Array.from({ length: 88 }, (_, i) => (
        <path
          stroke={i % 4 ? '#d7d8fc' : '#ffe3ab'}
          opacity=".46"
          d={`M${((i * 131) % 500) + 42} ${415 + ((i * i * 7) % 180)}h${7 + (i % 36)}`}
        />
      ))}
      <path
        fill="#202858"
        d="M0 335L95 377 198 411 264 437 0 447ZM600 310L492 384 358 424 600 436Z"
      />
      {ridge(id, 88, 424, 1.15, '#202858', 17)}
      <path
        fill="#10183e"
        d="M0 373L117 427 151 459 222 473 0 512ZM600 350L469 446 417 458 600 473Z"
      />
      {ridge(id, 45, 445, 1.8, '#10183e', 184)}
      <path fill="#0b1130" d="M0 470L136 502 195 549 291 574 384 595 472 526 600 476V600H0Z" />
      <g fill="#0b1130">
        {[58, 110, 162, 454, 508, 552].map((x, i) => (
          <use
            href={'#' + id + 'fir'}
            transform={`translate(${x} 556) scale(${[3, 2.4, 1.3, 1.1, 2.4, 3.8][i]})`}
          />
        ))}
      </g>
      <g transform="translate(368 223)">
        <circle r="125" fill={'url(#' + id + 'aura)'} />
        <circle r="33" fill="#fff4cc" />
        <path
          d="M-25 -5q-5 15 13 21l8 9 -9 -1q-17 -9 -12 -29M4 -24q12 -1 16 9l-9 -4 -7 4Z"
          fill="#f3e5b7"
        />
      </g>
      <rect width="600" height="600" filter={'url(#' + id + 'grain)'} opacity=".14" />
    </svg>
  );
}
