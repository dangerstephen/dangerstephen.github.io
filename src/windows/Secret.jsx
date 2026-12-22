import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { secret, dossier } from '../content/context.js';

const Punchline = ({ desk }) => (
  <div class="punch">
    <h3 class="t3">{secret.endTitle}</h3>
    <p>{secret.endText}</p>
    <div class="row under">
      <button class="btn main" onClick={desk.flip}>
        {secret.button}
      </button>
      <button class="btn" onClick={desk.forget}>
        {secret.forget}
      </button>
    </div>
    <p class="small">{secret.promise}</p>
  </div>
);

// "Do not open": what a browser gives away. The IP row asks an outside service, so it only runs when clicked.
export const Secret = ({ w, desk, state }) => {
  const net = state.net;
  const found = net && net.ip;
  const rows = dossier({ stats: desk.stats(), heldOut: desk.heldOut, times: state.secrets, battery: state.battery, net });
  return (
    <Window name="secret" title="Do not open" w={w}>
      <Page>
        <h2 class="t1">{secret.title}</h2>
        <p>{secret.text}</p>
        {!found && (
          <div class="ask-ip">
            <button class="btn" onClick={desk.lookUp} disabled={net === 'asking'}>
              {net === 'asking' ? secret.asking : secret.ask}
            </button>
            <p class="small" aria-live="polite">
              {net === 'failed' ? secret.failed : secret.askNote}
            </p>
          </div>
        )}
        <dl class="dossier">
          {rows.map(([label, value, comment], i) => (
            <div key={label} style={`animation-delay: ${found ? 0 : 0.25 + i * 0.16}s`}>
              <dt>{label}</dt>
              <dd>
                <strong>{value}</strong> <span>{comment}</span>
              </dd>
            </div>
          ))}
        </dl>
        {/* phones: read everything first, then the point. Computers have room to keep the point in view. */}
        {state.phone && <Punchline desk={desk} />}
      </Page>
      {!state.phone && <Punchline desk={desk} />}
    </Window>
  );
};
