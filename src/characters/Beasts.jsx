import { h } from 'preact';

// One small monster per service. Each one shows what the service is, and it has as many fangs as the danger level.
// Drawn on a 120 by 120 square. id: set it when the same monster is on the page twice, or they will share (and lose) their eyes.
// They stand on the bottom edge, so whatever holds them should cut them off there.
const INK = '#1C1233';

const Eye = ({ id, cx, cy, r, brow, dark, slit = true }) => (
  <g class="lid" style={`transform-origin: ${cx}px ${cy}px; animation-delay: ${-((cx * 7 + cy * 3) % 46) / 10}s`}>
    <clipPath id={id}>
      <circle cx={cx} cy={cy} r={r} />
    </clipPath>
    <g clip-path={`url(#${id})`}>
      <circle cx={cx} cy={cy} r={r} fill="#fff" />
      <g class="look" data-reach={r * 0.42}>
        {slit ? (
          <path
            d={`M${cx} ${cy - r * 0.68} Q${cx + r * 0.58} ${cy} ${cx} ${cy + r * 0.68} Q${cx - r * 0.58} ${cy} ${cx} ${cy - r * 0.68} Z`}
            fill={INK}
          />
        ) : (
          <circle cx={cx} cy={cy} r={r * 0.46} fill={INK} />
        )}
      </g>
      {brow && <path d={`M${cx - r - 2} ${cy - r - 4} H${cx + r + 2} V${cy - r * 0.12} L${cx - r - 2} ${cy - r * 0.72} Z`} fill={dark} />}
    </g>
  </g>
);

const BIG = [6.2, 13];
const SMALL = [3.9, 7.5];
// Where the fangs go for each danger level: [place along the mouth from 0 to 1, size]
const TEETH = {
  1: [[0.24, BIG]],
  2: [
    [0.12, BIG],
    [0.88, BIG],
  ],
  3: [
    [0.1, BIG],
    [0.5, SMALL],
    [0.9, BIG],
  ],
  4: [
    [0.09, BIG],
    [0.37, SMALL],
    [0.63, SMALL],
    [0.91, BIG],
  ],
  5: [
    [0.08, BIG],
    [0.31, SMALL],
    [0.5, SMALL],
    [0.69, SMALL],
    [0.92, BIG],
  ],
};

// k: how big the fangs are on this one
const Mouth = ({ x, y, w, fangs, k = 1, open = true }) => {
  const from = x + 4;
  const wide = w - 8;
  return (
    <g>
      {open && (
        <path
          class="gape"
          style={`transform-origin: ${x + w / 2}px ${y + 3}px`}
          d={`M${x + 3} ${y + 2} H${x + w - 3} Q${x + w - 5} ${y + 26} ${x + w / 2} ${y + 26} Q${x + 5} ${y + 26} ${x + 3} ${y + 2} Z`}
          fill={INK}
        />
      )}
      {TEETH[fangs].map(([at, [half, tall]]) => {
        const c = from + wide * at;
        return (
          <path
            d={`M${c - half * k} ${y + 3} H${c + half * k} L${c} ${y + 3 + tall * k} Z`}
            fill="#fff"
            stroke="#fff"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
        );
      })}
      <rect x={x} y={y} width={w} height="5" rx="2.5" fill={INK} />
    </g>
  );
};

const BEASTS = {
  // the main monster, small
  os: ({ fill, dark, fangs, id }) => [
    <path d="M17 74 L6 67 L14 87 L4 88 L15 101 L6 107 L18 116 Z" fill={dark} />,
    <path d="M25 58 Q15 40 27 25 Q31 42 50 48 Z" fill="#FFD3DA" />,
    <path d="M80 76 V25 L104 7 V76 Z" fill={dark} />,
    <path d="M80 25 L104 7 V19 L80 37 Z" fill="#FFD3DA" />,
    <rect x="14" y="44" width="92" height="120" rx="23" fill={fill} />,
    <Eye id={id + 'e-os'} cx={57} cy={72} r={21} brow dark={dark} />,
    <Mouth x={26} y={99} w={66} fangs={fangs} />,
  ],
  // two of them, because it is more fun together
  workshop: ({ fill, dark, fangs, id }) => [
    <path d="M74 88 L72 68 L88 80 Z M112 88 L114 68 L98 80 Z" fill="#E07A00" />,
    <rect x="68" y="76" width="50" height="90" rx="17" fill="#FF9F1C" />,
    <path d="M15 58 L9 30 L33 43 Z M69 58 L75 30 L51 43 Z" fill={dark} />,
    <path d="M8 170 V72 A34 34 0 0 1 76 72 V170 Z" fill={fill} />,
    <Eye id={id + 'e-w1'} cx={30} cy={68} r={11} />,
    <Eye id={id + 'e-w2'} cx={56} cy={68} r={11} />,
    <Mouth x={22} y={90} w={42} fangs={Math.ceil(fangs / 2)} />,
    <Eye id={id + 'e-w3'} cx={96} cy={92} r={9} />,
    <Mouth x={83} y={107} w={26} fangs={Math.floor(fangs / 2)} k={0.72} />,
  ],
  // it lives on your computer, so it is your computer
  llm: ({ fill, dark, fangs, id }) => [
    <path d="M25 32 L21 9 L45 26 Z M95 32 L99 9 L75 26 Z" fill={dark} />,
    <rect x="17" y="21" width="86" height="66" rx="12" fill={fill} />,
    <rect x="23.5" y="27.5" width="73" height="51" rx="6.5" fill={INK} />,
    <g class="look" data-reach="5">
      <g class="lid" style="transform-origin: 60px 53px">
        <path d="M36 43 L54 51 V58 Q36 60 36 43 Z M84 43 L66 51 V58 Q84 60 84 43 Z" fill="#9FEBFF" />
      </g>
    </g>,
    <path d="M22 86 H98 V108 H22 Z" fill={INK} />,
    <Mouth x={20} y={83} w={80} fangs={fangs} open={false} />,
    <path d="M10 102 H110 L117 116 V140 H3 V116 Z" fill={dark} />,
    <path d="M10 102 H110 L113.500 109 H6.500 Z" fill={fill} />,
  ],
  // one eye is behind a magnifying glass
  consult: ({ fill, dark, fangs, id }) => [
    <path d="M26 52 Q18 30 34 20 Q38 38 52 40 Z M95 54 Q104 36 92 24 Q86 38 76 40 Z" fill={dark} />,
    <path d="M12 170 V78 Q12 36 60 36 Q108 36 108 78 V170 Z" fill={fill} />,
    <Eye id={id + 'e-c2'} cx={90} cy={66} r={9} />,
    <Mouth x={52} y={96} w={48} fangs={fangs} k={0.92} />,
    <path d="M27 88 L11 110" stroke={INK} stroke-width="9" stroke-linecap="round" />,
    <circle cx="44" cy="66" r="27.500" fill={INK} />,
    <Eye id={id + 'e-c1'} cx={44} cy={66} r={22} />,
    <path d="M29 60 A17 17 0 0 1 39 50" fill="none" stroke={fill} stroke-width="4" stroke-linecap="round" />,
  ],
  // a page with one tooth. its nose is a download arrow
  download: ({ fill, dark, fangs, id }) => [
    <path d="M22 170 V28 A10 10 0 0 1 32 18 H75 L98 41 V170 Z" fill={fill} />,
    <path d="M75 18 L98 41 H83 A8 8 0 0 1 75 33 Z" fill={dark} />,
    <Eye id={id + 'e-d1'} cx={41} cy={61} r={10} slit={false} />,
    <Eye id={id + 'e-d2'} cx={79} cy={61} r={10} slit={false} />,
    <path d="M60 60 V78 M52 71 L60 79 L68 71" fill="none" stroke={INK} stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />,
    <Mouth x={39} y={92} w={42} fangs={fangs} />,
  ],
  // nobody sells this one
  custom: ({ fill, dark, fangs, id }) => [
    <path d="M27 84 Q30 62 22 46 M60 80 V30 M91 84 Q90 70 99 58" fill="none" stroke={dark} stroke-width="9" stroke-linecap="round" />,
    <path d="M6 170 V98 Q6 70 34 70 H86 Q114 70 114 98 V170 Z" fill={fill} />,
    <circle cx="60" cy="25" r="20" fill={fill} />,
    <circle cx="22" cy="44" r="14" fill={fill} />,
    <circle cx="99" cy="55" r="12" fill={fill} />,
    <Eye id={id + 'e-x1'} cx={60} cy={25} r={15} brow dark={dark} />,
    <Eye id={id + 'e-x2'} cx={22} cy={44} r={9.5} slit={false} />,
    <Eye id={id + 'e-x3'} cx={99} cy={55} r={8} />,
    <Mouth x={20} y={86} w={80} fangs={fangs} />,
  ],
};

export const Beast = ({ kind, fangs, tone, id = '' }) => {
  const grad = 'beast-' + kind + id;
  return (
    <svg class="beast" aria-hidden="true" viewBox="0 0 120 120">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={tone[0]} />
          <stop offset="0.7" stop-color={tone[1]} />
        </linearGradient>
      </defs>
      <g class="rise">{BEASTS[kind]({ fill: `url(#${grad})`, dark: tone[2], fangs, id })}</g>
    </svg>
  );
};
