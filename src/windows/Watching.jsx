import { h } from 'preact';
import { Window } from './Window.jsx';
import { watching, notices } from '../content/characters.js';

// The easter egg. Nothing in here is ever saved or sent. Keep it that way.
export const Watching = ({ w, desk, state }) => {
  const words = watching[state.who];
  return (
    <Window name="watch" title={words.title} w={w}>
      <div style="padding: 16px 20px 18px; display: flex; flex-direction: column; gap: 7px; overflow: auto">
        {words.intro && <p style="margin: 0 0 6px; font-size: 15px; line-height: 1.35; color: var(--dim)">{words.intro}</p>}
        {notices(state.who, desk.stats()).map((text) => (
          <p style="margin: 0; line-height: 1.3">{text}</p>
        ))}
        {(state.who === 'me' || state.explain) && (
          <p style="margin: 6px 0 0; line-height: 1.35; padding-top: 10px; border-top: 1px solid var(--line)">
            <strong>{words.bold}</strong> {words.text}
          </p>
        )}
        <div style="display: flex; gap: 8px; margin-top: 6px">
          <button class="pill" onClick={desk.forget} style="padding: 6px 14px">
            Forget me
          </button>
        </div>
      </div>
    </Window>
  );
};
