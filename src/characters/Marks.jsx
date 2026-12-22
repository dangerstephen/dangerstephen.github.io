import { h } from 'preact';

// The two small logos. Same drawings as assets/icon-*.svg: change both together.
export const MonsterArt = ({ at }) => (
  <g transform={at}>
    <path d="M8 48 L10 18 L34 36 Z" fill="#FF4D6D" />
    <path d="M54 50 V18 L78 2 V50 Z" fill="#FF4D6D" />
    <rect x="2" y="32" width="76" height="66" rx="17" fill="#FF4D6D" />
    <path d="M16 50 L62 61 Q60 84 38 84 Q16 82 16 50 Z" fill="#fff" />
    <path d="M38 56 Q46 69 38 82 Q30 69 38 56 Z" fill="#241447" />
  </g>
);

export const RobotArt = ({ at }) => (
  <g transform={at}>
    <rect x="58" y="4" width="20" height="60" rx="4" fill="#3D7BFF" />
    <rect x="2" y="32" width="76" height="66" rx="15" fill="#3D7BFF" />
    <rect x="12" y="46" width="56" height="34" rx="11" fill="#241447" />
    <path d="M30 55 V71 M50 55 V71" stroke="#BFF3FF" stroke-width="8" stroke-linecap="round" />
  </g>
);

const Mark = ({ size, children }) => (
  <svg class="mark" aria-hidden="true" width={size} height={size * 1.25} viewBox="0 0 80 100">
    {children}
  </svg>
);

export const MonsterMark = ({ size }) => (
  <Mark size={size}>
    <MonsterArt />
  </Mark>
);

export const RobotMark = ({ size }) => (
  <Mark size={size}>
    <RobotArt />
  </Mark>
);
