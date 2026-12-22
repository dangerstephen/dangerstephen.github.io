import { h, Component } from 'preact';
import { AppIcon } from './Icons.jsx';

// name: the label. tip: a longer label for computers. icon: a picture from Icons.jsx.
// go: a window to open, or 'flip' to switch sites. only: 'phone' or 'computer'.
// Phones skip the ones that repeat something already on the screen.
const ICONS = {
  me: [
    { name: 'Messages', icon: 'messages', go: 'msgs' },
    { name: 'About', icon: 'about', go: 'about' },
    { name: 'Experience', icon: 'work', go: 'resume' },
    { name: 'Projects', icon: 'projects', go: 'projects' },
    { name: 'Keep out', icon: 'folder', go: 'secret', only: 'phone' },
    { name: 'dangerOS Studios', icon: 'monster', go: 'flip', only: 'computer' },
  ],
  os: [
    { name: 'Start', icon: 'monster', go: 'start', only: 'computer' },
    { name: 'Services', icon: 'services', go: 'services' },
    { name: 'Messages', icon: 'growl', go: 'msgs' },
    { name: 'Demo', tip: 'Live demo', icon: 'demo', go: 'demo' },
    { name: 'Watching', tip: 'What it knows', icon: 'eye', go: 'watch' },
    { name: 'Stephen', icon: 'robot', go: 'flip', only: 'computer' },
  ],
};

const SIZE = 58;
const GAP = 12;
const PAD = 13;
const GROW = 0.5; // the icon under the cursor gets this much bigger
const REACH = 150; // and its neighbors grow too, up to this far away

export class Dock extends Component {
  box = { current: null };

  // Icons swell under the cursor, and the dock shifts so the one you are pointing at stays put.
  swell = (e) => {
    const box = this.box.current;
    if (this.props.state.phone || e.pointerType === 'touch') return;
    const icons = [...box.querySelectorAll('.ic')];
    const n = icons.length;
    const outer = box.parentNode.getBoundingClientRect();
    const scale = outer.width / box.parentNode.offsetWidth || 1;
    const cursor = (e.clientX - outer.left) / scale;
    const plain = n * SIZE + (n - 1) * GAP;
    const left = box.parentNode.offsetWidth / 2 - plain / 2;
    const at = Math.max(-PAD, Math.min(plain + PAD, cursor - left));
    const sizes = icons.map((_, i) => {
      const far = Math.min(1, Math.abs(at - (i * (SIZE + GAP) + SIZE / 2)) / REACH);
      return 1 + GROW * Math.cos((Math.PI / 2) * far) ** 2;
    });
    let before = 0; // how wide everything left of the cursor has become
    let rest = at;
    sizes.forEach((m) => {
      if (rest <= 0) return;
      before += Math.min(rest, SIZE) * m + Math.max(0, Math.min(rest - SIZE, GAP));
      rest -= SIZE + GAP;
    });
    const wide = sizes.reduce((sum, m) => sum + m * SIZE, 0) + (n - 1) * GAP;
    icons.forEach((el, i) => el.style.setProperty('--m', sizes[i].toFixed(3)));
    box.style.setProperty('--shift', (at - before + (wide - plain) / 2).toFixed(1) + 'px');
    // glide into the first size, then follow the cursor exactly
    if (!this.live) this.live = setTimeout(() => box.classList.add('live'), 140);
  };

  rest = () => {
    const box = this.box.current;
    clearTimeout(this.live);
    this.live = null;
    box.classList.remove('live');
    box.style.setProperty('--shift', '0px');
    box.querySelectorAll('.ic').forEach((el) => el.style.setProperty('--m', 1));
  };

  press = (icon, el) => {
    const { desk, state } = this.props;
    if (icon.go === 'flip') return desk.flip();
    const open = state.windows[icon.go] && state.windows[icon.go].open;
    if (!open && !state.phone) {
      el.classList.remove('jump');
      void el.offsetWidth; // start the hop again
      el.classList.add('jump');
    }
    desk.open(icon.go, { from: el });
  };

  render({ who, desk, state }) {
    const skip = state.phone ? 'computer' : 'phone';
    return (
      <nav ref={this.box} class="dock" aria-label="Dock" onPointerMove={this.swell} onPointerLeave={this.rest}>
        {ICONS[who]
          .filter((i) => i.only !== skip)
          .map((i) => {
            const open = (state.windows[i.go] || {}).open;
            const unread = i.go === 'msgs' ? desk.unread() : 0;
            return (
              <button
                key={who + i.name}
                class={open ? 'ic open' : 'ic'}
                data-go={i.go}
                aria-label={(i.tip || i.name) + (unread ? `, ${unread} new` : '')}
                onClick={(e) => this.press(i, e.currentTarget)}
              >
                <AppIcon name={i.icon} />
                <span class="lab">{(!state.phone && i.tip) || i.name}</span>
                {unread > 0 && <span class="badge">{unread}</span>}
              </button>
            );
          })}
      </nav>
    );
  }
}
