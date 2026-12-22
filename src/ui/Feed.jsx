import { h } from 'preact';
import { landing } from '../content/dangeros.js';

// "A task you hate". The words turn into a page and fly into the monster's mouth.
export const Feed = ({ desk, state }) => (
  <form class="feed" onSubmit={desk.feedTyped}>
    <input
      aria-label={landing.box}
      autocomplete="off"
      enterkeyhint="go"
      maxlength="40"
      placeholder={landing.box}
      value={state.ask}
      onInput={(e) => desk.setState({ ask: e.target.value })}
    />
    <button class="btn main" type="submit" onMouseDown={(e) => e.preventDefault()}>
      {landing.button}
    </button>
  </form>
);
