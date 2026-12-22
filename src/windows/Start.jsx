import { h } from 'preact';
import { Window } from './Window.jsx';
import { landing, services, files } from '../content/dangeros.js';

// The dangerOS landing window.
export const Start = ({ w, desk, state }) => (
  <Window name="start" title="dangerOS Studios" w={w} raw>
    <div style="padding: 28px 30px 28px; overflow: auto; display: flex; flex-direction: column; gap: 17px">
      <h1 style="margin: 0; font-size: 74px; line-height: 0.92; letter-spacing: -0.045em; font-weight: 700">
        Become{' '}
        <span class="wm">
          danger<span>OS</span>.
        </span>
      </h1>
      <p style="margin: 0; font-size: 20px; line-height: 1.4">{landing.text}</p>
      <form
        onSubmit={desk.feedTyped}
        style="display: flex; gap: 8px; border: 1px solid var(--line); border-radius: 16px; padding: 6px; background: var(--fill)"
      >
        <input
          aria-label={landing.box}
          autocomplete="off"
          placeholder={landing.box}
          value={state.ask}
          onInput={(e) => desk.setState({ ask: e.target.value })}
          style="font: inherit; font-size: 19px; flex: 1; min-width: 0; height: 46px; border: 0; padding: 0 12px; color: var(--ink); background: transparent; border-radius: 11px"
        />
        <button
          type="submit"
          style="flex: none; border: 0; border-radius: 12px; background: var(--acc); color: #fff; padding: 0 20px; font-size: 17px; font-weight: 600"
        >
          {landing.button}
        </button>
      </form>
      <div class="wide offers">
        {services.map((s, i) => (
          <button class="pill" onClick={() => desk.openService(i)}>
            {s.name}
          </button>
        ))}
      </div>
      {/* phones and small laptops cannot drag files, so they tap these */}
      <div class="snk" style="flex-wrap: wrap; gap: 8px; margin-top: -4px">
        {files.slice(0, 2).map(([task]) => (
          <button class="pill" onClick={() => desk.bite(task)} style="padding: 8px 14px">
            {task}
          </button>
        ))}
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px 22px">
        <button class="lk phonly" onClick={() => desk.open('services')}>
          See all {services.length} services
        </button>
        <button class="lk" onClick={desk.explain}>
          Wait, it watches me?
        </button>
      </div>
    </div>
  </Window>
);
