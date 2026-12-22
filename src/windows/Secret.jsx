import { h } from 'preact';
import { Window } from './Window.jsx';
import { secret, dossier } from '../content/context.js';

// "Do not open": what a browser gives away. The IP row asks an outside service, so it only runs when clicked.
export const Secret = ({ w, desk, state }) => {
  const net = state.net;
  const rows = dossier({ stats: desk.stats(), heldOut: desk.heldOut, times: state.secrets, battery: state.battery, net });
  return (
    <Window name="secret" title="do not open" w={w} full>
      <div style="padding: 14px 26px 14px; overflow: auto; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px">
        <h2 style="margin: 0; font-size: 36px; line-height: 1; letter-spacing: -0.03em">{secret.title}</h2>
        <p style="margin: 0; font-size: 17px; line-height: 1.4">{secret.text}</p>
        {!(net && net.ip) && (
          <div>
            <button class="pill" onClick={desk.lookUp} disabled={net === 'asking'}>
              {net === 'asking' ? secret.asking : secret.ask}
            </button>
            <p style="margin: 7px 0 0; font-size: 14px; color: var(--dim)" aria-live="polite">
              {net === 'failed' ? secret.failed : secret.askNote}
            </p>
          </div>
        )}
        <dl class="dossier">
          {rows.map(([label, value, comment], i) => (
            <div key={label} style={`animation-delay: ${net && net.ip ? 0 : 0.25 + i * 0.16}s`}>
              <dt>{label}</dt>
              <dd>
                <strong>{value}</strong> <span>{comment}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {/* outside the scrolling part, so the punchline is always in view */}
      <div style="flex: none; border-top: 1px solid var(--line); padding: 14px 26px 18px; display: flex; flex-direction: column; gap: 9px; align-items: flex-start">
        <h3 style="margin: 0; font-size: 21px">{secret.endTitle}</h3>
        <p style="margin: 0; line-height: 1.4">{secret.endText}</p>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px">
          <button class="pill dark" onClick={desk.flip}>
            {secret.button}
          </button>
          <button class="pill" onClick={desk.forget}>
            {secret.forget}
          </button>
        </div>
        <p style="margin: 2px 0 0; font-size: 14px; color: var(--dim)">{secret.promise}</p>
      </div>
    </Window>
  );
};
