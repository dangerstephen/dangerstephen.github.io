import { h } from 'preact';
import { Window } from './Window.jsx';
import { secret } from '../content/stephen.js';

export const Secret = ({ w, desk }) => (
  <Window name="secret" title="do not open" w={w}>
    <div style="padding: 26px 28px 28px; display: flex; flex-direction: column; gap: 16px; align-items: flex-start">
      <h2 style="margin: 0; font-size: 38px; line-height: 1; letter-spacing: -0.03em">{secret.title}</h2>
      <p style="margin: 0; font-size: 19px">{secret.text}</p>
      <button class="pill dark" onClick={desk.flip}>
        Meet dangerOS
      </button>
    </div>
  </Window>
);
