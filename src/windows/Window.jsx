import { h } from 'preact';

// The frame every window shares: close, minimize, zoom, title, drag.
// name: key in src/windows/index.js   w: this window's state   full: covers the whole screen on phones
export const Window = ({ name, title, label, w, height, full, raw, children }) => (
  <section
    data-w={name}
    tabindex="-1"
    class={['win', full && 'full', w.max && 'max', w.nudge && 'nud' + (w.nudge % 2)].filter(Boolean).join(' ')}
    aria-label={label || title}
    onPointerDown={w.raise}
    style={`left: ${w.x}px; top: ${w.y}px; z-index: ${w.z}; width: ${w.width}px` + (height ? `; height: ${height}px` : '')}
  >
    <div class="tb" onPointerDown={w.grab}>
      <Lights w={w} />
      <span class={raw ? 'tt raw' : 'tt'}>{title}</span>
    </div>
    {children}
  </section>
);

export const Lights = ({ w, style }) => (
  <span class="tl" style={style}>
    <button class="x" aria-label="Close" onClick={w.close} />
    <button class="mi" aria-label="Minimize" onClick={w.close} />
    <button class="zo" aria-label="Zoom" onClick={w.zoom} />
  </span>
);

export const Page = ({ children }) => (
  <div style="padding: 26px 30px 30px; overflow: auto; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 17px">
    {children}
  </div>
);
