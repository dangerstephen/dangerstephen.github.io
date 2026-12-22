import { h, render } from 'preact';
import '../../src/ui/quotes.js';
import { Robot } from '../../src/characters/Robot.jsx';
import { Avatar } from '../../src/characters/Avatar.jsx';
import { Beast } from '../../src/characters/Beasts.jsx';
import { MonsterArt, RobotArt, MonsterMark, RobotMark } from '../../src/characters/Marks.jsx';
import { AppIcon } from '../../src/ui/Icons.jsx';
import { services } from '../../src/content/dangeros.js';
import { stephen } from '../../src/content/stephen.js';

// The pictures people see when they share a link, and the icons for a phone's home screen.
// Drawn with the same pieces as the site. Make them again with: npm run share
const none = { current: null };

const Stephen = () => (
  <div class="desk card-me">
    <p class="card-brand">
      <RobotMark size={30} /> Stephen <span>Dangerfield</span>
    </p>
    <h1>Hi, I'm Stephen.</h1>
    <p class="card-sub">{stephen.phoneLine}</p>
    <div class="note">
      <span class="note-face">
        <Avatar size={92} />
        <AppIcon name="messages" />
      </span>
      <span class="note-text">
        <strong>Stephen</strong>
        <span>What's your name?</span>
      </span>
      <span class="btn main">Reply</span>
    </div>
    <div class="creature calm">
      <svg viewBox="0 0 300 380" width="100%" style="overflow: visible">
        <defs>
          <linearGradient id="gr" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="420">
            <stop offset="0" stop-color="#6BA2FF" />
            <stop offset="1" stop-color="#2560F2" />
          </linearGradient>
          <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#2E2A4A" />
            <stop offset="1" stop-color="#0E0B1E" />
          </linearGradient>
        </defs>
        <Robot eye={none} />
      </svg>
      <p class="say">hi! i'm his robot.</p>
    </div>
  </div>
);

const Studio = () => (
  <div class="desk os card-os">
    <p class="card-brand">
      <MonsterMark size={30} /> danger<span>OS Studios</span>
    </p>
    <h1>
      Become{' '}
      <span class="wm">
        danger<span>OS</span>.
      </span>
    </h1>
    <p class="card-sub">AI that eats the boring parts of your job.</p>
    <div class="lineup">
      {services.map((s) => (
        <Beast kind={s.beast} fangs={s.danger} tone={s.tone} />
      ))}
    </div>
  </div>
);

// Phones round the corners themselves, so these go all the way to the edge.
const Tile = ({ from, to, children }) => (
  <svg viewBox="0 0 60 60" width="180" height="180" style="display: block">
    <defs>
      <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color={from} />
        <stop offset="1" stop-color={to} />
      </linearGradient>
    </defs>
    <rect width="60" height="60" fill="url(#tile)" />
    {children}
  </svg>
);

const PICTURES = {
  'share-stephen': <Stephen />,
  'share-dangeros': <Studio />,
  'icon-stephen': (
    <Tile from="#E8F1FF" to="#B7D2FF">
      <RobotArt at="translate(12.600 8) scale(.435)" />
    </Tile>
  ),
  'icon-dangeros': (
    <Tile from="#3A2459" to="#150B26">
      <MonsterArt at="translate(12.600 8) scale(.435)" />
    </Tile>
  ),
};

render(PICTURES[window.location.hash.slice(1)], document.body);
