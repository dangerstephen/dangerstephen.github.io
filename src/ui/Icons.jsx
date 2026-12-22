import { h } from 'preact';
import { BASE } from '../site.js';
import { MonsterArt, RobotArt } from '../characters/Marks.jsx';

// Dock icons. All drawn on a 60 by 60 square with the same smooth corners, light and edge.
const SHAPE =
  'M37.28 0 c7.95 0 11.93 0 14.97 1.55 a14.2 14.2 0 0 1 6.21 6.21 c1.55 3.04 1.55 7.01 1.55 14.97 V37.28 c0 7.95 0 11.93 -1.55 14.97 a14.2 14.2 0 0 1 -6.21 6.21 c-3.04 1.55 -7.01 1.55 -14.97 1.55 H22.72 c-7.95 0 -11.93 0 -14.97 -1.55 a14.2 14.2 0 0 1 -6.21 -6.21 c-1.55 -3.04 -1.55 -7.01 -1.55 -14.97 V22.72 c0 -7.95 0 -11.93 1.55 -14.97 a14.2 14.2 0 0 1 6.21 -6.21 c3.04 -1.55 7.01 -1.55 14.97 -1.55 Z';
const INK = '#1C1233';

const Bubble = () => (
  <path
    d="M30 15.500 C41 15.500 49 21.900 49 30 C49 38.100 41 44.500 30 44.500 C27.700 44.500 25.500 44.200 23.500 43.700 C21.300 45.600 18.200 47 14.600 47.200 C14 47.200 13.800 46.500 14.200 46.100 C15.800 44.600 16.800 42.700 17.100 40.800 C13.300 38.200 11 34.300 11 30 C11 21.900 19 15.500 30 15.500 Z"
    fill="#fff"
  />
);

const ICONS = {
  messages: { from: '#5AA7FF', to: '#0A5FE8', art: <Bubble /> },
  growl: { from: '#FF7F94', to: '#DE2450', art: <Bubble /> },
  // the cartoon, on yellow
  about: {
    from: '#FFE07A',
    to: '#FFB916',
    art: <image href={BASE + 'assets/avatar.webp'} x="3" y="8" width="55" height="53" />,
  },
  work: {
    from: '#5FE3AC',
    to: '#12A46D',
    art: [
      <path
        d="M23.500 21 V18 A3.500 3.500 0 0 1 27 14.500 H33 A3.500 3.500 0 0 1 36.500 18 V21"
        fill="none"
        stroke="#fff"
        stroke-width="3.400"
      />,
      <path
        d="M12 24 A4 4 0 0 1 16 20 H44 A4 4 0 0 1 48 24 V30.200 C43 33 36.500 34.400 30 34.400 C23.500 34.400 17 33 12 30.200 Z"
        fill="#fff"
      />,
      <path
        d="M12 33.600 C17.300 36.200 23.700 37.500 30 37.500 C36.300 37.500 42.700 36.200 48 33.600 V41 A4 4 0 0 1 44 45 H16 A4 4 0 0 1 12 41 Z"
        fill="#fff"
      />,
      <rect x="27.200" y="31.300" width="5.600" height="7" rx="1.800" fill="#0E8F5E" />,
    ],
  },
  projects: {
    from: '#FFFFFF',
    to: '#E6EBF7',
    art: [
      <rect x="12.500" y="31" width="16.500" height="16.500" rx="4" fill="#3478F6" />,
      <rect x="31.500" y="31" width="16.500" height="16.500" rx="4" fill="#FFC22E" />,
      <rect x="21" y="11.500" width="16.500" height="16.500" rx="4" fill="#FF4D6D" transform="rotate(-9 29 20)" />,
    ],
  },
  folder: {
    from: '#3A2C66',
    to: '#140C28',
    art: [
      <path
        d="M11 20.500 A4 4 0 0 1 15 16.500 H23.600 A4 4 0 0 1 26.600 17.800 L29.300 20.800 H45 A4 4 0 0 1 49 24.800 V41 A4 4 0 0 1 45 45 H15 A4 4 0 0 1 11 41 Z"
        fill="#3D86F0"
      />,
      <path d="M11 27 A3 3 0 0 1 14 24 H46 A3 3 0 0 1 49 27 V41 A4 4 0 0 1 45 45 H15 A4 4 0 0 1 11 41 Z" fill="#7DB6FF" />,
      <path d="M20 34.500 Q30 25.500 40 34.500 Q30 43.500 20 34.500 Z" fill="#fff" />,
      <path d="M30 29.800 Q32.800 34.500 30 39.200 Q27.200 34.500 30 29.800 Z" fill={INK} />,
    ],
  },
  monster: { from: '#3A2459', to: '#150B26', art: <MonsterArt at="translate(13.500 9) scale(.415)" /> },
  robot: { from: '#E8F1FF', to: '#B7D2FF', art: <RobotArt at="translate(13.500 9) scale(.415)" /> },
  services: {
    from: '#FFDE70',
    to: '#FFB310',
    art: (
      <path
        d="M14 16 H28.200 L21.100 31 Z M31.800 16 H46 L38.900 31 Z M22.900 33.500 H37.100 L30 48.500 Z"
        fill={INK}
        stroke={INK}
        stroke-width="2.200"
        stroke-linejoin="round"
      />
    ),
  },
  demo: {
    from: '#6FEBB8',
    to: '#16AB74',
    art: [
      <path d="M11.500 22 H48.500 C48.500 37.500 41 46.500 30 46.500 C19 46.500 11.500 37.500 11.500 22 Z" fill={INK} />,
      <path
        d="M21 42.600 C23.400 38.600 26.500 37.200 30 37.200 C33.500 37.200 36.600 38.600 39 42.600 C36.500 45.200 33.500 46.500 30 46.500 C26.500 46.500 23.500 45.200 21 42.600 Z"
        fill="#FF4D6D"
      />,
      <path
        d="M14.500 22 H24.500 L19.500 32.500 Z M35.500 22 H45.500 L40.500 32.500 Z M26.600 22 H33.400 L30 28.500 Z"
        fill="#fff"
        stroke="#fff"
        stroke-width="1"
        stroke-linejoin="round"
      />,
      <rect x="9.500" y="19.200" width="41" height="4.600" rx="2.300" fill={INK} />,
    ],
  },
  eye: {
    from: '#F3EEFF',
    to: '#C9B8FF',
    art: [
      <path d="M9.500 30 Q30 8.500 50.500 30 Q30 51.500 9.500 30 Z" fill={INK} />,
      <circle cx="30" cy="30" r="9.800" fill="#FF4D6D" />,
      <path d="M30 20.600 Q35 30 30 39.400 Q25 30 30 20.600 Z" fill={INK} />,
      <circle cx="33.800" cy="26" r="1.900" fill="#fff" />,
    ],
  },
};

export const AppIcon = ({ name }) => {
  const { from, to, art } = ICONS[name];
  const id = 'i-' + name;
  return (
    <svg class="app" aria-hidden="true" viewBox="0 0 60 60">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={from} />
          <stop offset="1" stop-color={to} />
        </linearGradient>
        <linearGradient id={id + 'e'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".75" />
          <stop offset=".35" stop-color="#fff" stop-opacity=".12" />
          <stop offset="1" stop-color="#fff" stop-opacity=".22" />
        </linearGradient>
        <clipPath id={id + 'c'}>
          <path d={SHAPE} />
        </clipPath>
      </defs>
      <path d={SHAPE} fill={`url(#${id})`} />
      <g clip-path={`url(#${id}c)`}>
        {art}
        <path d={SHAPE} fill="none" stroke={`url(#${id}e)`} stroke-width="1.600" />
      </g>
    </svg>
  );
};

export const FolderIcon = () => (
  <svg aria-hidden="true" width="68" height="56" viewBox="0 0 68 56">
    <defs>
      <linearGradient id="fold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#93C5FF" />
        <stop offset="1" stop-color="#5E9FF6" />
      </linearGradient>
    </defs>
    <path
      d="M3 10 A7 7 0 0 1 10 3 H23.500 A7 7 0 0 1 28.700 5.300 L33.500 10.500 H58 A7 7 0 0 1 65 17.500 V46 A7 7 0 0 1 58 53 H10 A7 7 0 0 1 3 46 Z"
      fill="#3D86F0"
    />
    <path d="M3 22 A5 5 0 0 1 8 17 H60 A5 5 0 0 1 65 22 V46 A7 7 0 0 1 58 53 H10 A7 7 0 0 1 3 46 Z" fill="url(#fold)" />
    <path d="M3.500 22 A4.500 4.500 0 0 1 8 17.500 H60 A4.500 4.500 0 0 1 64.500 22" fill="none" stroke="#fff" stroke-opacity=".55" />
    <g class="lid" style="transform-origin: 34px 35px">
      <path d="M20 35 Q34 21.500 48 35 Q34 48.500 20 35 Z" fill="#fff" />
      <path d="M34 28.400 Q37.800 35 34 41.600 Q30.200 35 34 28.400 Z" fill="#1C1233" />
    </g>
  </svg>
);

export const FileIcon = () => (
  <svg aria-hidden="true" width="54" height="66" viewBox="0 0 54 66">
    <defs>
      <linearGradient id="page" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" />
        <stop offset="1" stop-color="#E9E5F5" />
      </linearGradient>
    </defs>
    <path d="M2 8 A6 6 0 0 1 8 2 H36 L52 18 V58 A6 6 0 0 1 46 64 H8 A6 6 0 0 1 2 58 Z" fill="url(#page)" />
    <path d="M36 2 L52 18 H41 A5 5 0 0 1 36 13 Z" fill="#C3B9E2" />
    <path d="M12 31 H42 M12 41 H42 M12 51 H29" stroke="#A99FCB" stroke-width="3.500" stroke-linecap="round" />
  </svg>
);

// Small line symbols, drawn to sit well next to 15 to 17 pixel text.
const LINES = {
  close: 'M5.500 5.500 L14.500 14.500 M14.500 5.500 L5.500 14.500',
  next: 'M7.500 4 L13.500 10 L7.500 16',
  back: 'M12.500 4 L6.500 10 L12.500 16',
  plus: 'M10 4.500 V15.500 M4.500 10 H15.500',
  check: 'M4.800 10.600 L8.500 14.200 L15.200 6.400',
  up: 'M10 15.500 V5 M5.200 9.600 L10 4.800 L14.800 9.600',
  again: 'M3.600 4.700 V8.600 H7.500 M4.900 12.200 A5.700 5.700 0 1 0 6 6.300 L3.600 8.600',
};

export const Sign = ({ name, size = 20, width = 2.2 }) => (
  <svg class="sign" aria-hidden="true" width={size} height={size} viewBox="0 0 20 20">
    <path d={LINES[name]} fill="none" stroke="currentColor" stroke-width={width} stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);
