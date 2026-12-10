// UI 内部小图标（线性 SVG）。
const base = { width: '1em', height: '1em', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const IconCoin = () => (
  <svg {...base} className="ic ic-coin">
    <circle cx="12" cy="12" r="8" fill="#d8b45a" stroke="#8a6a1e" />
    <path d="M12 8v8M9.5 10h5" stroke="#5a4310" />
  </svg>
);
export const IconCards = () => (
  <svg {...base} className="ic">
    <rect x="4" y="5" width="11" height="15" rx="2" />
    <path d="M9 4.5 18 3l2 14-3 .5" />
  </svg>
);
export const IconKey = () => (
  <svg {...base} className="ic ic-key">
    <circle cx="8" cy="12" r="4" />
    <path d="M12 12h9M18 12v3M21 12v2" />
  </svg>
);
export const IconDeck = () => (
  <svg {...base} className="ic">
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M8 8h8M8 12h8" />
  </svg>
);
export const IconPause = () => (
  <svg {...base} className="ic">
    <path d="M9 5v14M15 5v14" />
  </svg>
);
export const IconPlay = () => (
  <svg {...base} className="ic">
    <path d="M7 5l12 7-12 7z" />
  </svg>
);
export const IconStep = () => (
  <svg {...base} className="ic">
    <path d="M6 5l9 7-9 7zM18 5v14" />
  </svg>
);
export const IconGear = () => (
  <svg {...base} className="ic">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
  </svg>
);
export const IconLog = () => (
  <svg {...base} className="ic">
    <path d="M5 6h14M5 12h14M5 18h9" />
  </svg>
);
