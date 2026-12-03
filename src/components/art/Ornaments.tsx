/** Elementos gráficos da identidade: emblema, selo vermelho (hanko) e paisagem em nanquim. */

export function Emblem({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="22.5" />
      <path d="M14 18 L24 39 L34 18" strokeLinejoin="round" />
      <path d="M13 18c3 3 19 3 22 0" />
      <path d="M15 17c1.5-4 5-6 8-5 2-3 6-3 8 0 2.5-.5 4 1.5 4 4" />
      <path d="M26 39 L33 20" opacity=".55" />
    </svg>
  );
}

/** Selo vermelho com 手巻 (temaki). */
export function Seal({ className = '' }: { className?: string }) {
  return (
    <span className={`seal ${className}`} aria-hidden="true" lang="ja">
      <span>手</span>
      <span>巻</span>
    </span>
  );
}

/** Montanhas em aguada de nanquim (decorativo). */
export function InkMountains({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 200" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ink-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b2b2b" stopOpacity=".55" />
          <stop offset="1" stopColor="#2b2b2b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ink-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3a3a" stopOpacity=".32" />
          <stop offset="1" stopColor="#3a3a3a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 150 C 40 120, 60 70, 95 62 C 120 58, 130 96, 160 92 C 190 88, 205 40, 240 36 C 270 34, 290 80, 320 92 L 320 200 L 0 200 Z" fill="url(#ink-b)" />
      <path d="M0 176 C 30 160, 52 118, 82 116 C 110 114, 118 150, 150 146 C 180 142, 196 110, 226 112 C 256 114, 280 150, 320 160 L 320 200 L 0 200 Z" fill="url(#ink-a)" />
      {/* pinheiro */}
      <g fill="#1d1d1d" opacity=".75">
        <path d="M70 196 C 72 170, 66 150, 74 128 L 77 128 C 72 150, 78 170, 75 196 Z" />
        <ellipse cx="62" cy="132" rx="22" ry="6" />
        <ellipse cx="88" cy="122" rx="18" ry="5" />
        <ellipse cx="70" cy="114" rx="14" ry="4.5" />
        <ellipse cx="96" cy="140" rx="12" ry="4" />
      </g>
    </svg>
  );
}
