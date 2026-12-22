import { h } from 'preact';

const CHAT = 'M13 18 H49 A5 5 0 0 1 54 23 V39 A5 5 0 0 1 49 44 H28 L18 53 V44 H13 A5 5 0 0 1 8 39 V23 A5 5 0 0 1 13 18 Z';
const PAPER = 'M17 9 H38 L47 18 V53 H17 Z';
const LINES = 'M24 27 H40 M24 35 H40 M24 43 H34';
const EYE = 'M7 31 Q31 6 55 31 Q31 56 7 31 Z';
const INK = '#241447';

// Each icon is drawn on a 62 by 62 square: fill shape, then line shape.
// tip: a longer label for computers. The dot under an icon means its window is open.
// go: a window name, or 'flip' to switch sites. phone: only in the phone dock.
const ICONS = {
  me: [
    { name: 'messages', go: 'msgs', bg: '#2563EB', fill: '#fff', shape: CHAT, line: 'M20 31 H42', stroke: '#2563EB' },
    { name: 'about', go: 'about', bg: '#FFC83D', fill: INK, shape: 'M31 10 A10 10 0 1 1 30.9 10 Z M12 53 Q12 34 31 34 Q50 34 50 53 Z' },
    { name: 'experience', go: 'resume', bg: '#fff', fill: '#D7E4FF', shape: PAPER, line: LINES, stroke: INK },
    { name: 'projects', go: 'projects', bg: '#1B1036', line: 'M20 42 L38 24 M34 16 A9 9 0 0 0 46 28', stroke: '#BFF3FF' },
    { name: 'keep out', go: 'secret', bg: INK, fill: '#fff', shape: EYE, line: 'M31 24 V38', stroke: INK, phone: true },
    {
      name: 'dangerOS',
      go: 'flip',
      bg: '#1B1036',
      fill: '#FF4D6D',
      shape:
        'M14 28 L16 12 L30 22 Z M40 30 V14 L52 6 V30 Z M10 34 A12 12 0 0 1 22 22 H40 A12 12 0 0 1 52 34 V42 A12 12 0 0 1 40 54 H22 A12 12 0 0 1 10 42 Z',
      line: 'M20 33 L40 38 M31 36 V46',
      stroke: '#fff',
    },
  ],
  os: [
    { name: 'start', go: 'start', bg: '#fff', fill: '#FFD5DC', shape: PAPER, line: LINES, stroke: INK },
    { name: 'services', go: 'services', bg: '#FFC83D', fill: INK, shape: 'M12 14 H29 L20 32 Z M33 14 H50 L42 32 Z M22 34 H40 L31 52 Z' },
    { name: 'messages', go: 'msgs', bg: '#FF4D6D', fill: '#fff', shape: CHAT, line: 'M20 31 H42', stroke: '#FF4D6D' },
    {
      name: 'demo',
      tip: 'live demo',
      go: 'jobs',
      bg: '#120A26',
      fill: '#FF4D6D',
      shape: 'M10 20 H52 Q50 50 31 50 Q12 50 10 20 Z',
      line: 'M19 22 L23 30 L27 22 M35 22 L39 30 L43 22',
      stroke: '#fff',
    },
    { name: 'watching', tip: 'what it knows', go: 'watch', bg: '#EFECFF', fill: INK, shape: EYE, line: 'M31 24 V38', stroke: '#FF4D6D' },
    {
      name: 'stephen',
      go: 'flip',
      bg: '#D7E4FF',
      fill: '#3D7BFF',
      shape: 'M42 8 H52 V40 H42 Z M10 32 A10 10 0 0 1 20 22 H42 A10 10 0 0 1 52 32 V44 A10 10 0 0 1 42 54 H20 A10 10 0 0 1 10 44 Z',
      line: 'M24 33 V43 M38 33 V43',
      stroke: INK,
    },
  ],
};

export const Dock = ({ who, desk, state }) => (
  <nav class="icons" aria-label="Dock">
    {ICONS[who].map((i) => (
      <button
        key={i.name}
        class={['ic', i.phone && 'pho', (state.windows[i.go] || {}).open && 'open'].filter(Boolean).join(' ')}
        aria-label={i.tip || i.name}
        onClick={() => (i.go === 'flip' ? desk.flip() : desk.open(i.go))}
      >
        <b style={`background: ${i.bg}`}>
          <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 62 62">
            {i.shape && <path d={i.shape} fill={i.fill} />}
            {i.line && <path d={i.line} fill="none" stroke={i.stroke} stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />}
          </svg>
        </b>
        <span class={i.name === 'dangerOS' ? 'lab raw' : 'lab'}>{(!state.phone && i.tip) || i.name}</span>
      </button>
    ))}
  </nav>
);
