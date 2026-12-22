import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { watching, notices } from '../content/characters.js';

// The easter egg. Nothing in here is ever sent, and only the chats are kept, on the visitor's device: see memory.js. Keep it that way.
export const Watching = ({ w, desk, state }) => {
  const words = watching[state.who];
  const forget = (
    <button class="btn" onClick={desk.forget}>
      Forget me
    </button>
  );
  return (
    <Window name="watch" title={words.title} w={w}>
      <Page>
        {/* at the top, so the window stays short and off the monster's words */}
        {words.intro && (
          <div class="facts-top">
            <p class="small">{words.intro}</p>
            {forget}
          </div>
        )}
        <ul class="facts">
          {notices(state.who, desk.stats()).map((text) => (
            <li>{text}</li>
          ))}
        </ul>
        {(state.who === 'me' || state.explain) && (
          <p>
            <strong>{words.bold}</strong> {words.text}
          </p>
        )}
        {!words.intro && <div class="row">{forget}</div>}
      </Page>
    </Window>
  );
};
