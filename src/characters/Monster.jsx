import { h } from 'preact';

// dangerOS. Moods (calm, hungry, chew, ouch, shut) are CSS classes set by the desk. `eye` is moved to follow the cursor.
export const Monster = ({ eye }) => (
  <g>
    <path d="M8 196 L-20 178 L4 236 L-24 236 L6 280 L-20 296 L12 318 Z" fill="#FF4D6D"></path>
    <path d="M30 160 Q8 104 40 66 Q50 112 104 128 Z" fill="#FFD9DF"></path>
    <path d="M206 200 V52 L272 4 V200 Z" fill="#FF4D6D"></path>
    <path d="M206 52 L272 4 V34 L206 82 Z" fill="#FFD9DF"></path>
    <path d="M206 104 L272 56 V78 L206 126 Z" fill="#C81E43"></path>
    <rect x="2" y="120" width="270" height="800" rx="62" fill="url(#gm)"></rect>
    <g class="lid">
      <g>
        <clipPath id="eyeclip">
          <circle cx="124" cy="206" r="66"></circle>
        </clipPath>
        <g clip-path="url(#eyeclip)">
          <rect x="50" y="130" width="150" height="150" fill="#fff"></rect>
          <g ref={eye} class="look">
            <g class="pu">
              <path d="M124 162 Q144 206 124 250 Q104 206 124 162 Z" fill="#241447"></path>
            </g>
          </g>
          <path class="brow" d="M40 120 H210 V196 L40 158 Z" fill="#C81E43"></path>
        </g>
      </g>
    </g>
    <g class="jaw">
      <path d="M40 292 H214 Q210 384 127 384 Q44 384 40 292 Z" fill="#241447"></path>
    </g>
    <path d="M54 292 H92 L73 330 Z M162 292 H200 L181 330 Z M104 292 H124 L114 310 Z M130 292 H150 L140 310 Z" fill="#fff"></path>
    <rect x="32" y="285" width="190" height="11" rx="5" fill="#241447"></rect>
  </g>
);
