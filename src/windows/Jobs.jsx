import { h } from 'preact';
import { Window } from './Window.jsx';
import { demos, anyDemo } from '../content/dangeros.js';

const GREEN = '#5BE3A4';

// "Eating now": the monster working through a task, then waiting for approval.
export const Jobs = ({ w, desk, state }) => {
  const job = state.run || { t: 'nothing yet', n: 0 };
  const steps = demos[job.t] || anyDemo;
  const done = job.n >= steps.length;
  const percent = Math.round((job.n / steps.length) * 100);
  return (
    <Window name="jobs" title={done ? 'done eating' : 'eating now'} label="Eating now" w={w}>
      <div style="padding: 18px 20px 20px; overflow: auto; display: flex; flex-direction: column; gap: 12px">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px">
          <h2 style="margin: 0; font-size: 25px; line-height: 1.1; letter-spacing: -0.02em; overflow-wrap: anywhere">{job.t}</h2>
          <span style="font-variant-numeric: tabular-nums; color: var(--dim)">{percent}%</span>
        </div>
        <div style="height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden">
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
        {done && (
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 13px; border-top: 1px solid var(--line)">
            <span style="line-height: 1.25">{job.ok ? 'approved. off it goes.' : 'nothing leaves until you say so.'}</span>
            {!job.ok && (
              <button
                onClick={desk.approve}
                style={`flex: none; border: 0; border-radius: 12px; background: ${GREEN}; color: #120A26; padding: 9px 18px; font-weight: 700`}
              >
                Approve
              </button>
            )}
          </div>
        )}
        <p style="margin: 0; font-size: 14px; color: var(--dim)">Demo with sample data</p>
      </div>
    </Window>
  );
};
