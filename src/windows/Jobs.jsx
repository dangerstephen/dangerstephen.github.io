import { h } from 'preact';
import { Window } from './Window.jsx';
import { stepsFor, demo } from '../content/dangeros.js';

const GREEN = '#5BE3A4';

// "Live demo": pick a task, watch the monster work through it, then approve it.
export const Jobs = ({ w, desk, state }) => {
  const job = state.run || { t: 'nothing yet', n: 0 };
  const steps = stepsFor(job.t);
  const done = job.n >= steps.length;
  const percent = Math.round((job.n / steps.length) * 100);
  return (
    <Window name="jobs" title="live demo" w={w}>
      <div style="padding: 14px 20px 18px; overflow: auto; display: flex; flex-direction: column; gap: 11px">
        <p style="margin: 0; font-size: 16px; line-height: 1.35">{demo.text}</p>
        <div style="display: flex; flex-wrap: wrap; gap: 7px">
          {demo.tasks.map((task) => (
            <button
              class={'sug' + (task === job.t ? ' on' : '')}
              aria-pressed={task === job.t}
              onClick={() => desk.bite(task)}
              style="font-size: 15px; padding: 5px 12px"
            >
              {task}
            </button>
          ))}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding-top: 11px; border-top: 1px solid var(--line)">
          <h2 style="margin: 0; font-size: 23px; line-height: 1.1; letter-spacing: -0.02em; overflow-wrap: anywhere">{job.t}</h2>
          <span style="font-variant-numeric: tabular-nums; color: var(--dim); white-space: nowrap">
            {done ? 'eaten' : 'eating ' + percent + '%'}
          </span>
        </div>
        <div style="height: 8px; flex: none; border-radius: 4px; background: var(--fill); overflow: hidden">
          <div
            style={`height: 100%; width: ${percent}%; background: ${done ? GREEN : '#FF4D6D'}; border-radius: 4px; transition: width .5s`}
          />
        </div>
        {steps.map((text, i) => (
          <div class={'st ' + (i < job.n ? 'ok' : i === job.n ? 'on' : 'no')}>
            <i>{i < job.n ? '✓' : ''}</i>
            <span>{text}</span>
          </div>
        ))}
        {/* always there, so the window does not change size when the work is done */}
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 42px; padding-top: 11px; border-top: 1px solid var(--line)">
          <span style="line-height: 1.25">
            {!done ? 'then it waits for your OK.' : job.ok ? 'approved. off it goes.' : 'nothing leaves until you say so.'}
          </span>
          {done && !job.ok && (
            <button
              onClick={desk.approve}
              style={`flex: none; border: 0; border-radius: 12px; background: ${GREEN}; color: #120A26; padding: 9px 18px; font-weight: 700`}
            >
              Approve
            </button>
          )}
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--dim)">Demo with sample data</p>
      </div>
    </Window>
  );
};
