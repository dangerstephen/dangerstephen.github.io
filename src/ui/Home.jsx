import { h } from 'preact';
import { Avatar } from '../characters/Avatar.jsx';
import { AppIcon, Sign } from './Icons.jsx';
import { Feed } from './Feed.jsx';
import { stephen } from '../content/stephen.js';
import { landing, demo } from '../content/dangeros.js';

// The newest thing Stephen said, like a message on a lock screen. Tap it to answer.
const Note = ({ desk, state }) => {
  const last = state.logs.me.filter((m) => m.t && !m.me).slice(-1)[0];
  return (
    <button class="note" onClick={() => desk.open('msgs')} aria-label="Open the message from Stephen">
      <span class="note-face">
        <Avatar size={46} />
        <AppIcon name="messages" />
      </span>
      <span class="note-text">
        <strong>Stephen</strong>
        <span>{state.typing || !last ? 'typing…' : last.t}</span>
      </span>
      <span class="btn main">Reply</span>
    </button>
  );
};

// What a phone shows when nothing is open.
export const Home = ({ desk, state }) => (
  <main class="home">
    {state.who === 'me'
      ? [<h1 class="hero">Hi, I'm Stephen.</h1>, <p class="sub">{stephen.phoneLine}</p>, <Note desk={desk} state={state} />]
      : [
          <h1 class="hero">
            Become{' '}
            <span class="wm">
              danger<span>OS</span>.
            </span>
          </h1>,
          <p class="sub">{landing.phoneText}</p>,
          <Feed desk={desk} state={state} />,
          <div class="row try">
            {demo.tasks.slice(0, 2).map((task) => (
              <button class="chip" onClick={(e) => desk.feed(task, e.currentTarget)}>
                {task}
              </button>
            ))}
          </div>,
        ]}
  </main>
);

// The way to the services, next to the monster.
export const HomeButton = ({ desk }) => (
  <button class="btn home-go" onClick={() => desk.open('services')}>
    See services
    <Sign name="next" size={15} width={2.6} />
  </button>
);
