import { h } from 'preact';
import { Window } from './Window.jsx';
import { Sign } from '../ui/Icons.jsx';
import { stepsFor, demo } from '../content/dangeros.js';

const cap = (text) => text[0].toUpperCase() + text.slice(1);
const BONES = [64, 46, 56, 70];

// The live demo: the monster works through a task while you watch, then waits for your OK.
// state.run is { t: the task, n: the step it is on (-1 = still chewing), pace: how long that step takes, ok: approved }
export const Demo = ({ w, desk, state }) => {
  const run = state.run || { t: demo.tasks[0], n: -1, pace: 0 };
  const steps = stepsFor(run.t);
  const done = run.n >= steps.length;
  const status = done ? (run.ok ? 'Done' : 'Ready for you') : run.n < 0 ? 'Chewing' : `Step ${run.n + 1} of ${steps.length}`;
  const filled = done ? 100 : ((run.n + 1) / steps.length) * 100;
  return (
    <Window name="demo" title={state.phone ? cap(run.t) : 'Live demo'} w={w}>
      <div class="run">
        <div class="run-top">
          {/* phones put the task in the title */}
          {state.phone ? <p class="small">{demo.label}</p> : <h2>{cap(run.t)}</h2>}
          <span class={done ? 'ready' : ''} aria-live="polite">
            {status}
          </span>
        </div>
        <div class={done ? 'run-bar full' : 'run-bar'}>
          <i key={run.id} style={`--p: ${filled}; --t: ${run.pace || 0}ms`} />
        </div>
        <ul>
          {steps.map((text, i) => {
            const at = i < run.n ? 'done' : i === run.n ? 'now' : 'next';
            return (
              <li key={run.id + '-' + i} class={'step ' + at}>
                <span class="step-dot">{at === 'done' && <Sign name="check" size={15} width={2.8} />}</span>
                {at === 'done' ? (
                  <span class="step-said">{cap(text)}</span>
                ) : (
                  <span class="step-bone" aria-hidden="true" style={`width: ${BONES[i % 4]}%`} />
                )}
              </li>
            );
          })}
        </ul>
        <div class="run-end">
          <p>{!done ? 'It waits for your OK at the end.' : run.ok ? 'Approved. Off it goes.' : 'Nothing gets sent until you say so.'}</p>
          {done && !run.ok && (
            <button class="btn go" onClick={desk.approve}>
              Approve
            </button>
          )}
        </div>
        <div class="run-next">
          {!state.phone && <p class="small">Try another one</p>}
          <div class="row">
            {demo.tasks.map((task) => (
              <button class="chip" onClick={(e) => desk.feed(task, e.currentTarget)}>
                {task}
              </button>
            ))}
          </div>
        </div>
        {!state.phone && <p class="small">{demo.label}</p>}
      </div>
    </Window>
  );
};
