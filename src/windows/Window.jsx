import { h } from 'preact';
import { Sign } from '../ui/Icons.jsx';

const cls = (...names) => names.filter(Boolean).join(' ');

// Everything about how a window looks right now, from its state. Used by Window and by Messages.
export const frame = (name, w, height) => ({
  'data-w': name,
  tabindex: '-1',
  class: cls(
    'win',
    w.full && 'full',
    w.key && 'key',
    w.max && 'max',
    w.sizing && 'sizing',
    w.zoom && 'zoom',
    w.closing && 'out-' + w.closing,
    w.nudge && 'nud' + (w.nudge % 2),
  ),
  onPointerDown: w.raise,
  // on phones the stylesheet decides where things go
  style:
    `z-index: ${w.z}; --fx: ${w.fx || 0}px; --fy: ${w.fy || 0}px` +
    (w.phone ? '' : `; left: ${w.x}px; top: ${w.y}px; width: ${w.width}px` + (height ? `; height: ${height}px` : '')),
});

// The frame every window shares: close, minimize, zoom, title, drag. On phones: a title, a close button, and a pull to dismiss.
// title: shown in the bar. back: { title, go } shows a back button on phones. action: { title, go } is a small button in the bar. kind: an extra class.
export const Window = ({ name, title, back, action, kind, w, height, children }) => {
  const shape = frame(name, w, height);
  return (
    <section {...shape} class={cls(shape.class, kind)} aria-label={title}>
      <div class="tb" onPointerDown={w.grab} onDblClick={w.phone ? undefined : w.zoomed}>
        {!w.phone && <Lights w={w} />}
        {w.phone && back && (
          <button class="tb-back" onClick={back.go}>
            <Sign name="back" size={20} width={2.4} />
            {back.title}
          </button>
        )}
        <span class="tb-title">{title}</span>
        {action && (
          <button class="tb-act" onClick={action.go}>
            {action.title}
          </button>
        )}
        <CloseButton w={w} />
      </div>
      {children}
    </section>
  );
};

// Red closes. Yellow shrinks it into the dock. Green makes it big.
export const Lights = ({ w }) => (
  <span class="tl">
    <button aria-label="Close" onClick={w.close}>
      <i style="--light: #ff5f57">
        <svg aria-hidden="true" viewBox="0 0 13 13">
          <path d="M4 4 L9 9 M9 4 L4 9" stroke="#4d0000" stroke-width="1.300" stroke-linecap="round" />
        </svg>
      </i>
    </button>
    <button aria-label="Minimize" onClick={w.minimize}>
      <i style="--light: #febc2e">
        <svg aria-hidden="true" viewBox="0 0 13 13">
          <path d="M3.400 6.500 H9.600" stroke="#5a3200" stroke-width="1.400" stroke-linecap="round" />
        </svg>
      </i>
    </button>
    <button aria-label="Zoom" onClick={w.zoomed}>
      <i style="--light: #28c840">
        <svg aria-hidden="true" viewBox="0 0 13 13">
          <path d="M3.900 3.900 H7.900 L3.900 7.900 Z M9.100 9.100 H5.100 L9.100 5.100 Z" fill="#003d00" />
        </svg>
      </i>
    </button>
  </span>
);

export const CloseButton = ({ w }) =>
  w.phone && (
    <button class="tb-x" aria-label="Close" onClick={w.close}>
      <Sign name="close" size={15} width={2.8} />
    </button>
  );

export const Page = ({ children }) => <div class="page">{children}</div>;
