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
    ['Live demo', 'jobs'],
    ['Ask it', 'msgs'],
    ['What it knows', 'watch'],
  ],
};

export const MenuBar = ({ who, clock, desk }) => (
  <header class="bar">
    <div style="display: flex; align-items: center; gap: 12px">
      {who === 'os' ? <MonsterMark size={29} /> : <RobotMark size={29} />}
      <strong style="font-size: 21px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap">
        {who === 'os' ? 'danger' : 'Stephen '}
        <span style="font-weight: 300">{who === 'os' ? 'OS Studios' : 'Dangerfield'}</span>
      </strong>
      <nav class="menu wide" aria-label="Menu">
        {MENUS[who].map(([title, name]) => (
          <button onClick={() => desk.open(name)}>{title}</button>
        ))}
      </nav>
    </div>
    <div class="right">
      <span class="wide">{clock}</span>
      <div class="seg" role="group" aria-label="Switch sites">
        <button aria-pressed={who === 'me'} onClick={() => desk.show('me')}>
          <RobotMark size={16} />
          Stephen
        </button>
        <button aria-pressed={who === 'os'} onClick={() => desk.show('os')}>
          <MonsterMark size={16} />
          dangerOS<span class="stu">Studios</span>
        </button>
      </div>
    </div>
  </header>
);
