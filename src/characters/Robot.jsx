import { h } from 'preact';

// Stephen's sidekick. Same body shape as the monster. `eye` is moved to follow the cursor.
// The body runs far past the bottom, so there is never an edge showing behind the dock.
export const Robot = ({ eye }) => (
  <g>
    <rect x="-14" y="206" width="30" height="74" rx="10" fill="#1D4FD0"></rect>
    <rect x="212" y="52" width="38" height="120" fill="#1D4FD0"></rect>
    <path d="M212 74 H250 M212 96 H250" stroke="#3D7BFF" stroke-width="8"></path>
    <path d="M206 52 H256 L248 16 H214 Z" fill="#FFC83D"></path>
    <path class="lamp" d="M190 22 L172 14 M272 22 L290 14 M231 2 V-16" stroke="#FFC83D" stroke-width="9" stroke-linecap="round"></path>
    <rect x="2" y="120" width="270" height="800" rx="56" fill="url(#gr)"></rect>
    <path d="M24 148 H36 M238 148 H250" stroke="#1D4FD0" stroke-width="10" stroke-linecap="round"></path>
    <rect x="28" y="164" width="218" height="104" rx="38" fill="url(#gv)"></rect>
    <path d="M52 176 H222 Q234 178 236 190 Q190 200 38 196 Q40 180 52 176 Z" fill="#fff" opacity=".09"></path>
    <g class="lid">
      <g ref={eye} class="look">
        <g class="see" fill="#BFF3FF">
          <rect x="84" y="190" width="24" height="50" rx="9"></rect>
          <rect x="166" y="190" width="24" height="50" rx="9"></rect>
        </g>
        <path
          class="hrt"
          d="M96 240 L70 212 A15 15 0 0 1 96 198 A15 15 0 0 1 122 212 Z M178 240 L152 212 A15 15 0 0 1 178 198 A15 15 0 0 1 204 212 Z"
          fill="#FF7B92"
        ></path>
      </g>
    </g>
    <path
      d="M92 300 V312 Q92 326 106 326 H168 Q182 326 182 312 V300"
      fill="none"
      stroke="#241447"
      stroke-width="11"
      stroke-linecap="round"
      stroke-linejoin="round"
    ></path>
  </g>
);
