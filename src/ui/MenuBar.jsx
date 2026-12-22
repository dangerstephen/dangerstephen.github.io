import { h } from 'preact';
import { MonsterMark, RobotMark } from '../characters/Marks.jsx';

const MENUS = {
  me: [
    ['About', 'about'],
    ['Experience', 'resume'],
    ['Projects', 'projects'],
    ['Say hi', 'msgs'],
  ],
  os: [
    ['Services', 'services'],
    ['Live demo', 'demo'],
    ['Ask it', 'msgs'],
    ['What it knows', 'watch'],
  ],
};

// The switch between the two sites. `going` is where we are headed, so the white part moves the moment you press.
const Switch = ({ who, going, show }) => {
  const at = going || who;
  return (
    <div class={at === 'os' ? 'seg right' : 'seg'} role="group" aria-label="Switch sites">
      <button aria-pressed={at === 'me'} onClick={() => show('me')}>
        <RobotMark size={17} />
        <span>Stephen</span>
      </button>
      <button aria-pressed={at === 'os'} onClick={() => show('os')}>
        <MonsterMark size={17} />
        <span>
          dangerOS <span>Studios</span>
        </span>
      </button>
    </div>
  );
};

export const MenuBar = ({ who, going, clock, day, phone, desk }) => (
  <header class="bar">
    {!phone && (
      <div class="brand">
        {who === 'os' ? <MonsterMark size={18} /> : <RobotMark size={18} />}
        <strong>
          {who === 'os' ? 'danger' : 'Stephen '}
          <span>{who === 'os' ? 'OS Studios' : 'Dangerfield'}</span>
        </strong>
        <nav class="menu" aria-label="Menu">
          {MENUS[who].map(([title, name]) => (
            <button key={name} onClick={() => desk.open(name)}>
              {title}
            </button>
          ))}
        </nav>
      </div>
    )}
    <div class="bar-end">
      {!phone && (
        <span class="clock">
          <span>{day}</span>
          {clock}
        </span>
      )}
      <Switch who={who} going={going} show={desk.show} />
    </div>
  </header>
);
