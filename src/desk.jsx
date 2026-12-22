import { h, Component } from 'preact';
import { URLS, dress, slug, whoFromUrl } from './site.js';
import * as memory from './memory.js';
import { between, clock, soon, today, typingTime } from './time.js';
import { EMAIL } from './content/stephen.js';
import { services, files, moreFiles, stepsFor, demo } from './content/dangeros.js';
import { reply, hello, helloAgain, start, freshMind } from './content/chat.js';
import { LOOKUP } from './content/context.js';
import { lines } from './content/characters.js';
import { ROUND, guessById, openGuesses } from './content/file.js';
import { WIDTHS, PLACES, OPEN_FIRST, ROOMY, ADDRESSES, isSheet } from './windows/index.js';
import { MenuBar } from './ui/MenuBar.jsx';
import { Dock } from './ui/Dock.jsx';
import { Home, HomeButton } from './ui/Home.jsx';
import { FileIcon, FolderIcon } from './ui/Icons.jsx';
import { hug } from './ui/hug.js';
import { Robot } from './characters/Robot.jsx';
import { Monster } from './characters/Monster.jsx';
import { aim, hold, stretch, EYES, FOLLOW, GLANCE, WOBBLE } from './characters/eyes.js';
import { About } from './windows/About.jsx';
import { Experience } from './windows/Experience.jsx';
import { Projects } from './windows/Projects.jsx';
import { Secret } from './windows/Secret.jsx';
import { Start } from './windows/Start.jsx';
import { Demo } from './windows/Demo.jsx';
import { Services } from './windows/Services.jsx';
import { Watching } from './windows/Watching.jsx';
import { Messages } from './windows/Messages.jsx';

// Drawn in this order.
const WINDOWS = {
  about: About,
  resume: Experience,
  projects: Projects,
  secret: Secret,
  start: Start,
  demo: Demo,
  services: Services,
  watch: Watching,
  msgs: Messages,
};

// How long each step of the demo takes. Uneven, because real work is.
const PACE = [950, 1350, 1100, 1500];

const mapValues = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v, k)]));
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTyping = () => /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName);

// The site that linked here, if the browser says so.
const SITES = {
  linkedin: 'LinkedIn',
  google: 'Google',
  bing: 'Bing',
  duckduckgo: 'DuckDuckGo',
  github: 'GitHub',
  instagram: 'Instagram',
  't.co': 'X',
};
const cameFrom = () => {
  try {
    const { host } = new URL(document.referrer);
    if (host === window.location.host) return '';
    const known = Object.keys(SITES).find((k) => host.includes(k));
    return known ? SITES[known] : host.replace(/^www\./, '');
  } catch (e) {
    return ''; // it does not say
  }
};

// The whole computer: who is logged in, which windows are open, the chat, and the creature.
export class Desk extends Component {
  constructor(props) {
    super(props);
    this.root = { current: null };
    this.creature = { current: null };
    this.eye = { current: null };
    this.scroll = { current: null };
    // Kept off state because they change constantly or only matter to the code here.
    this.width = 1440;
    this.height = 900;
    this.phone = window.innerWidth < 900;
    this.small = false;
    this.timers = [];
    this.topZ = 10;
    this.arrived = this.lastMove = Date.now();
    this.mousePixels = 0;
    this.taps = 0;
    this.tugs = 0; // times someone pulled the eye
    this.deleted = 0; // letters typed and taken back
    this.left = 0; // times they went to another tab or app, and for how many seconds
    this.away = 0;
    this.looked = {}; // seconds spent looking at each service
    // Chats from the last 48 hours, if this visitor had any
    const kept = { me: memory.recall('me'), os: memory.recall('os') };
    const known = kept.me || kept.os || {};
    this.back = { me: !!kept.me, os: !!kept.os };
    this.cameBack = !!(kept.me || kept.os);
    this.minds = mapValues(kept, (chat) => ({ ...freshMind(), ...(chat && chat.mind) })); // what the chat has already said
    this.coming = []; // lines on their way: { who, message, timers }
    this.waiting = []; // messages sent while the other side is typing
    this.spoken = {}; // how far along each list of lines is
    this.saidAt = this.movedAt = Date.now();
    this.heldOut = 0;
    this.runs = 0; // demo runs so far
    const who = whoFromUrl();
    this.state = {
      who, // 'me' is Stephen, 'os' is dangerOS
      going: '', // the site we are switching to
      phone: this.phone,
      small: false,
      touch: false,
      typed: false, // the keyboard is up, on a phone
      boot: true,
      windows: this.freshWindows(who),
      logs: mapValues(kept, (chat) => (chat ? chat.log : [])),
      seen: mapValues(kept, (chat) => (chat ? chat.log.length : 0)), // how many messages have been read
      step: mapValues(kept, (chat, id) => (chat ? chat.step : start[id])),
      typing: false,
      wiping: false, // the chat is starting over
      draft: '',
      name: known.name || '',
      task: known.task || '',
      mood: 'calm', // calm, hungry, chew, ouch, shut, love
      say: '',
      files: files.map((t) => ({ t, x: 0, y: 0, s: '' })),
      toss: null, // a page on its way into the mouth
      fed: 0,
      pokes: 0,
      tugged: false, // someone is holding the eye
      opened: 0,
      blink: '',
      ask: '',
      run: null, // the task being eaten: see windows/Demo.jsx
      began: Date.now(),
      service: 0,
      deep: false, // phones: looking at one service
      noCursor: false,
      side: 'right', // where the creature stands
      ducking: false,
      asleep: false,
      secrets: 0, // times the folder was opened
      net: null, // the IP lookup: null, 'asking', 'failed' or the answer
      battery: null,
      real: false, // the photo on the About page: cartoon or real
      tick: 0,
      guess: { id: '', done: {}, limit: ROUND, reply: '' }, // what the monster thinks about you: see content/file.js
    };
  }

  // ---------------------------------------------------------------- life cycle
  componentDidMount() {
    this.fit();
    this.second = setInterval(() => {
      this.setState((s) => ({ tick: s.tick + 1 }));
      this.heartbeat();
    }, 1000);
    this.listeners = {
      resize: () => this.fit(),
      pointermove: (e) => this.onMove(e),
      pointerup: (e) => this.onUp(e),
      pointercancel: (e) => this.onUp(e),
      pointerdown: (e) => {
        this.taps += 1;
        this.awake();
        const touch = e.pointerType === 'touch';
        if (touch !== this.state.touch) this.setState({ touch });
        if (touch && !this.tugging) this.lookAt(e.clientX, e.clientY);
      },
      keydown: (e) => {
        this.awake();
        if (e.key === 'Escape') this.closeTop();
      },
      focusin: (e) => {
        this.keyboard();
        if (!isTyping() || !e.target.getBoundingClientRect) return;
        const r = e.target.getBoundingClientRect();
        this.lookAt(r.left + r.width / 2, r.top);
      },
      focusout: () => this.later(this.keyboard, 60),
      popstate: (e) => {
        if (whoFromUrl() !== this.state.who) this.flip(true);
        else if (this.phone) this.restore(e.state || {});
      },
    };
    Object.entries(this.listeners).forEach(([name, fn]) => window.addEventListener(name, fn, { passive: true }));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return (this.hiddenAt = Date.now());
      if (!this.hiddenAt) return;
      this.left += 1;
      this.away = Math.round((Date.now() - this.hiddenAt) / 1000);
      this.lastMove = Date.now();
    });
    document.addEventListener('touchstart', () => {}, { passive: true }); // iPhones only show pressed buttons when the page listens for touches
    const view = window.visualViewport;
    if (view) ['resize', 'scroll'].forEach((name) => view.addEventListener(name, this.keyboard));
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => {
        this.measure();
        this.hugAgain();
      });
    this.openFromAddress();
    this.greet(this.state.who);
    setTimeout(() => this.setState({ boot: false }), 1500);
  }

  componentWillUnmount() {
    clearInterval(this.second);
    clearTimeout(this.running);
    this.timers.forEach(clearTimeout);
    Object.entries(this.listeners).forEach(([name, fn]) => window.removeEventListener(name, fn));
  }

  componentDidUpdate(_, before) {
    const { say, who, logs, seen, step, name, task, typing } = this.state;
    if (before.say !== say) this.saidAt = Date.now();
    this.measure();
    this.think();
    const learned = before.name !== name || before.task !== task;
    ['me', 'os'].forEach((id) => (learned || before.logs[id] !== logs[id] || before.step[id] !== step[id]) && this.remember(id));
    // Keep the chat scrolled to the newest message, and count it as read.
    const box = this.scroll.current;
    const size = logs[who].length + (typing ? 0.5 : 0);
    if (box && size !== this.lastSize) {
      const jump = !this.lastSize || this.lastSize < 0 || still();
      this.lastSize = size;
      box.scrollTo({ top: box.scrollHeight, behavior: jump ? 'auto' : 'smooth' });
    }
    if (!box) this.lastSize = -1;
    if (box && seen[who] !== logs[who].length) this.setState({ seen: { ...seen, [who]: logs[who].length } });
  }

  later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    this.timers.push(id);
    return id;
  };

  awake() {
    this.lastMove = Date.now();
    this.idle = false;
    if (this.state.asleep) this.setState({ asleep: false, mood: 'calm', say: lines.woke[this.state.who] });
  }

  // The next line from a list, in turn. Some lines are functions that use what we know.
  nextLine(key, list) {
    const n = this.spoken[key] || 0;
    this.spoken[key] = n + 1;
    const line = list[n % list.length];
    return typeof line === 'function' ? line(this.stats()) : line;
  }

  // Runs every second. Small signs of life: glances, remarks, and falling asleep.
  // The creature may speak up. The chat never does: it only answers.
  heartbeat() {
    const { who, asleep, mood, logs, tick, touch, phone } = this.state;
    if (document.hidden || this.busy) return;
    // a tab left open for days still forgets on time
    const old = ['me', 'os'].filter((id) => Date.now() > (memory.until(logs[id]) || Infinity));
    old.forEach((id) => this.wipe(id));
    if (old.includes(who)) return this.send(who, hello[who]({}));
    if (asleep) return;
    this.makeRoom();
    const order = this.order();
    if (order[order.length - 1] === 'services' && (!phone || this.state.deep)) {
      const { name } = services[this.state.service];
      this.looked[name] = (this.looked[name] || 0) + 1;
    }
    if ((touch || phone) && tick % 4 === 3 && !isTyping()) this.glance();
    const quietFor = Date.now() - this.lastMove;
    if (quietFor > 75000 && mood === 'calm') return this.setState({ asleep: true, mood: 'shut', say: lines.asleep[who] });
    if (quietFor > 25000 && !this.idle) {
      this.idle = true;
      return this.setState({ say: lines.idle[who] });
    }
    if (!this.idle && mood === 'calm' && Date.now() - this.saidAt > 15000)
      this.setState({ say: this.nextLine('ambient' + who, lines.ambient[who]) });
  }

  // ---------------------------------------------------------------- layout
  // Under 900px wide: the phone layout. Otherwise the desk is drawn for a 1440 by 860 screen and scaled to fit.
  fit() {
    const el = this.root.current;
    if (!el) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const phone = vw < 900;
    const scale = phone ? 1 : Math.max(0.8, Math.min(1.35, vw / 1440, vh / 860));
    const width = vw / scale;
    const height = vh / scale;
    Object.assign(
      el.style,
      phone
        ? { width: '', height: '', transform: '' }
        : { width: width + 'px', height: height + 'px', transform: `scale(${scale})`, transformOrigin: '0 0' },
    );
    const small = !phone && width < 1400; // no room to drag files or show "what it knows"
    const changed = phone !== this.phone || small !== this.small;
    Object.assign(this, { width, height, phone, small });
    this.setState((s) => ({
      phone,
      small,
      files: s.files.map((f, i) => ({ ...f, ...this.filePlace(i) })),
      side: phone ? 'right' : s.side,
      windows: changed ? this.freshWindows(s.who) : mapValues(s.windows, (w, name) => ({ ...w, x: this.keepOn(name, w.x) })),
    }));
    this.keyboard();
  }

  // Files wait next to the monster: two by two, or in one row when the screen is short.
  filePlace(i) {
    const monster = this.width - Math.max(70, this.width / 2 - 760) - 430;
    if (this.height < 850) return { x: monster - 500 + i * 118, y: this.height - 204 };
    return { x: monster - 294 + (i % 2) * 130, y: this.height - 308 + Math.floor(i / 2) * 108 };
  }

  keepOn(name, x) {
    return Math.max(16, Math.min(x, this.width - WIDTHS[name] - 20));
  }

  // How much the desk is scaled, to turn mouse pixels into desk pixels.
  scale() {
    const el = this.root.current;
    return el ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1;
  }

  // Phones: the creature fills whatever room is left between the words above it and the dock.
  measure() {
    const el = this.root.current;
    if (!el || !this.phone) return;
    const above = el.querySelector('.win:not(.full):not(.out-x)') || el.querySelector('.home');
    const dock = el.querySelector('.dock');
    if (!above || !dock) return;
    const floor = dock.offsetHeight ? dock.offsetTop : el.offsetHeight; // the dock is hidden while typing
    const sideways = el.offsetHeight <= 480 && el.offsetWidth >= 540; // the words are next to it, not above
    const free = Math.max(0, floor - (sideways ? 50 : above.offsetTop + above.offsetHeight));
    if (Math.abs(free - (this.free || 0)) < 2) return;
    this.free = free;
    el.style.setProperty('--free', free + 'px');
    el.toggleAttribute('data-tight', free < 90);
    this.hugAgain();
  }

  // Bubbles are measured when they appear. New room or a new font means measuring again.
  hugAgain() {
    const el = this.root.current;
    if (el) el.querySelectorAll('.say, .msg').forEach(hug);
  }

  // Phones: when the keyboard comes up, shrink the desk to the part you can still see.
  keyboard = () => {
    const view = window.visualViewport;
    const el = this.root.current;
    if (!view || !el || !this.phone) return;
    const typing = isTyping();
    if (!typing) this.tallest = view.height;
    const typed = typing && view.scale < 1.05 && view.height < (this.tallest || window.innerHeight) - 120;
    el.style.height = typed ? view.height + 'px' : '';
    el.style.transform = typed && view.offsetTop > 1 ? `translateY(${view.offsetTop}px)` : '';
    el.scrollTop = 0; // phones like to scroll the page to the box you type in. Ours is in view already.
    if (typed === this.state.typed) return;
    if (!typed) window.scrollTo(0, 0);
    this.setState({ typed }, () => {
      const box = this.scroll.current;
      if (box) box.scrollTop = box.scrollHeight;
    });
  };

  // stack: on phones, what was open here before, from back to front.
  freshWindows(who, stack = []) {
    const first = OPEN_FIRST[who];
    // on very big screens, the same arrangement moves toward the middle
    const right = Math.max(0, this.width - 1520) * 0.26;
    const down = Math.max(0, this.height - 860) * 0.25;
    return mapValues(PLACES[who], ([x, y], name) => ({
      x: this.keepOn(name, x + right),
      y: y + down,
      z: this.phone ? 5 + stack.indexOf(name) : 10 - first.indexOf(name),
      open: this.phone ? stack.includes(name) : first.includes(name) && !(this.small && ROOMY.includes(name)),
    }));
  }

  // ---------------------------------------------------------------- web addresses
  // Phones: everything you open is a step in the browser's history, so the back gesture closes it.
  // A step remembers { stack: open windows from back to front, deep: looking at one service }.
  step(at, url) {
    try {
      window.history.pushState(at, '', url);
    } catch (e) {
      // opened straight from disk: addresses do not work there, everything else does
    }
  }

  address(url) {
    try {
      window.history.replaceState(null, '', url);
    } catch (e) {
      // same as above
    }
  }

  // The back button or gesture on a phone: show exactly what was open at that step.
  restore({ stack = [], deep = false }) {
    this.shut(this.order().filter((name) => !stack.includes(name)));
    const missing = stack.filter((name) => this.state.windows[name] && !this.order().includes(name));
    this.setState((s) => ({
      deep,
      windows: mapValues(s.windows, (w, name) => (missing.includes(name) ? { ...w, open: true, closing: '', z: (this.topZ += 1) } : w)),
    }));
  }

  openFromAddress() {
    const [first, second] = window.location.hash.slice(1).split('/');
    const name = Object.keys(ADDRESSES).find((k) => ADDRESSES[k] === first);
    if (!name || !this.state.windows[name]) return;
    if (this.phone) this.address(window.location.pathname); // so "back" leads to the home screen
    const i = services.findIndex((s) => slug(s.name) === second);
    if (i >= 0) this.openService(i);
    else this.open(name);
  }

  // ---------------------------------------------------------------- windows
  // Names of the open windows, from back to front.
  order() {
    return Object.entries(this.state.windows)
      .filter(([, w]) => w.open && !w.closing)
      .sort((a, b) => a[1].z - b[1].z)
      .map(([name]) => name);
  }

  // Opens a window, or brings it forward. It always reacts, even if it was open already, so a click never feels lost.
  // hash: the rest of its web address. from: the dock icon it grows out of. task: what the demo should eat.
  // beside: opened from the chat, so it should not cover the chat.
  open = (name, { hash = '', from, task, beside } = {}) => {
    const { who, windows, secrets } = this.state;
    const w = windows[name];
    if (!w) return;
    const already = w.open && !w.closing;
    const order = this.order();
    const front = order[order.length - 1];
    const url = ADDRESSES[name] ? '#' + ADDRESSES[name] + hash : window.location.pathname;
    if (this.phone) {
      // A sheet opened from another sheet goes on top of it. Anything else takes the place of what was there.
      const gone = isSheet(who, front) ? [] : order.filter((n) => n !== name);
      if (front !== name) this.step({ stack: [...order.filter((n) => n !== name && !gone.includes(n)), name] }, url);
      this.shut(gone);
    } else if (ADDRESSES[name]) this.address(url);

    const intro = (lines.windows[who][name] || [])[already ? 1 : 0];
    if (intro && this.state.mood === 'calm') this.setState({ say: intro });
    if (name === 'secret' && !already) {
      if (!secrets) this.heldOut = Math.floor((Date.now() - this.arrived) / 1000);
      this.setState({ secrets: secrets + 1 });
      this.readBattery();
    }
    if (name === 'demo' && (task || !this.eating())) this.eat(task || this.sample());

    this.topZ += 1;
    const z = this.topZ;
    const zoom = !!from && !already && !this.phone;
    const way = zoom ? this.wayTo(name) : {};
    if (beside && !already) Object.assign(way, this.nextToChat(name));
    this.setState((s) => {
      const old = s.windows[name];
      return {
        opened: s.opened + (already ? 0 : 1),
        windows: {
          ...s.windows,
          [name]: already
            ? { ...old, z, nudge: task ? old.nudge : (old.nudge || 0) + 1 }
            : { ...old, ...way, z, zoom, open: true, closing: '', nudge: 0 },
        },
      };
    });
    this.later(() => {
      const el = this.root.current && this.root.current.querySelector(`[data-w="${name}"]`);
      if (!el) return;
      if (name === 'msgs' && !this.phone) el.querySelector('form input').focus({ preventScroll: true });
      else if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
    }, 30);
    this.later(() => this.makeRoom(), 500);
  };

  // The place right of the chat, if there is room for this window there.
  nextToChat(name) {
    const chat = this.state.windows.msgs;
    const x = chat.x + WIDTHS.msgs + 22;
    return x + WIDTHS[name] <= this.width - 16 ? { x, y: chat.y } : {};
  }

  // how: 'x' fades it, 'min' shrinks it into the dock.
  close(name, how = 'x') {
    const w = this.state.windows[name];
    if (!w || !w.open || w.closing) return;
    this.shut([name], how);
    const at = window.history.state;
    if (this.phone && at && at.stack) window.history.go(at.deep && name === 'services' ? -2 : -1);
    else this.address(window.location.pathname);
  }

  // Plays the goodbye, then really closes.
  shut(names, how = 'x') {
    if (!names.length) return;
    const way = how === 'min' ? this.wayTo(names[0]) : {};
    const change = (fn) => (s) => ({ windows: mapValues(s.windows, (w, name) => (names.includes(name) ? { ...w, ...fn(w) } : w)) });
    this.setState(change(() => ({ closing: how, ...way })));
    const wait = still() ? 0 : how === 'min' ? 350 : this.phone ? 300 : 170;
    this.later(() => this.setState(change((w) => (w.closing ? { open: false, closing: '', zoom: false, max: false } : {}))), wait);
  }

  closeTop() {
    if (this.phone && this.state.deep && this.order().pop() === 'services') return this.leaveService();
    this.close(this.order().pop());
  }

  // From the middle of a window to the middle of its dock icon, in desk pixels.
  wayTo(name) {
    const root = this.root.current;
    const icon = root.querySelector(`.dock [data-go="${name}"]`);
    if (!icon) return {};
    const el = root.querySelector(`[data-w="${name}"]`);
    const w = this.state.windows[name];
    const scale = this.scale();
    const base = root.getBoundingClientRect();
    const r = icon.getBoundingClientRect();
    return {
      fx: Math.round((r.left + r.width / 2 - base.left) / scale - w.x - WIDTHS[name] / 2),
      fy: Math.round((r.top + r.height / 2 - base.top) / scale - w.y - (el ? el.offsetHeight : 560) / 2),
    };
  }

  // Everything a window needs to draw and move itself.
  windowProps(name, front) {
    const w = this.state.windows[name];
    return {
      ...w,
      width: WIDTHS[name],
      phone: this.state.phone,
      full: this.state.phone && isSheet(this.state.who, name),
      key: name === front,
      close: () => this.close(name),
      minimize: () => this.close(name, 'min'),
      zoomed: (e) => {
        if (e.type === 'dblclick' && e.target.closest('button')) return;
        this.changeWindow(name, (x) => ({ max: !x.max, sizing: true }));
        this.later(() => this.changeWindow(name, () => ({ sizing: false })), 470);
      },
      raise: () => {
        if (w.z === this.topZ || this.state.phone) return;
        this.topZ += 1;
        const z = this.topZ;
        this.changeWindow(name, () => ({ z }));
      },
      grab: this.grab({ window: name }, w.x, w.y),
    };
  }

  changeWindow(name, fn) {
    this.setState((s) => (s.windows[name] ? { windows: { ...s.windows, [name]: { ...s.windows[name], ...fn(s.windows[name]) } } } : null));
  }

  // Computers show the list and the details together. Phones slide the details in.
  openService = (i) => {
    const hash = '/' + slug(services[i].name);
    const open = this.order().pop() === 'services';
    this.setState({ service: i, deep: this.phone });
    if (!this.phone) return open ? this.address('#services' + hash) : this.open('services', { hash });
    if (!open) this.open('services');
    const at = window.history.state || {};
    this.step({ stack: at.stack || ['services'], deep: true }, '#services' + hash);
  };

  leaveService = () => {
    const at = window.history.state;
    if (at && at.deep) window.history.back();
    else this.setState({ deep: false });
  };

  // ---------------------------------------------------------------- switching sites
  show = (who) => {
    if (who !== this.state.who) this.flip();
  };

  // Close the big eyelids, swap everything, open them again. The visitor's name carries over.
  flip = (fromBackButton) => {
    if (this.busy) return;
    this.busy = true;
    const who = this.state.who === 'me' ? 'os' : 'me';
    if (fromBackButton !== true) this.step({}, URLS[who]);
    this.settle();
    this.timers.forEach(clearTimeout);
    this.waiting = [];
    this.moving = this.tossing = false;
    this.setState((s) => ({ going: who, typing: false, asleep: false, toss: null, blink: s.blink === 'la' ? 'lb' : 'la' }));
    this.later(() => {
      this.lastSize = -1;
      clearTimeout(this.running);
      const { stack, deep } = (fromBackButton === true && window.history.state) || {};
      this.setState({
        who,
        going: '',
        windows: this.freshWindows(who, stack),
        run: null,
        mood: 'calm',
        say: '',
        pokes: 0,
        draft: '',
        ask: '',
        noCursor: false,
        side: 'right',
        ducking: false,
        deep: this.phone && !!deep,
        guess: { ...this.state.guess, id: '', reply: '' },
      });
      dress(who);
    }, 400);
    this.later(() => {
      this.busy = false;
      if (fromBackButton === true && !this.phone) this.openFromAddress();
      this.greet(who);
    }, 860);
  };

  greet(who) {
    if (who === 'os' && this.state.windows.demo.open) this.eat(this.sample());
    const back = this.back[who]; // they were here in the last 48 hours
    this.back[who] = false;
    const first = who === 'me' ? lines.hello.me : this.phone || this.small ? lines.hello.osSmall : lines.hello.os;
    this.setState({ say: back ? lines.back[who] : first });
    if (who === 'me' && !back && !this.hinted) {
      this.hinted = true;
      this.later(() => this.state.say === lines.hello.me && this.setState({ say: lines.hint }), 7000);
    }
    const log = this.state.logs[who];
    const last = log[log.length - 1];
    if (!last) this.send(who, hello[who](this.state));
    else if (last.me) this.respond(last.t); // they left before the answer came
  }

  // ---------------------------------------------------------------- chat
  // Messages that arrived while the chat was closed.
  unread() {
    const { who, logs, seen } = this.state;
    return logs[who].slice(seen[who]).filter((m) => !m.me).length;
  }

  // Sends lines one by one, the way a person does: a moment to read, typing dots, a message, a breath, more dots.
  send(who, list, then) {
    let wait = this.state.logs[who].length ? between(500, 1100) : 300;
    list.forEach((item, i) => {
      const message = { ...(typeof item === 'string' ? { t: item } : item), at: Date.now() };
      const line = { who, message, timers: [this.later(() => this.setState({ typing: true }), wait)] };
      wait += typingTime(message.t);
      line.timers.push(
        this.later(() => {
          this.coming = this.coming.filter((l) => l !== line);
          this.say(who, message);
          if (i < list.length - 1) return;
          if (then) then();
          if (this.waiting.length) this.respond(this.waiting.splice(0).join(' '));
        }, wait),
      );
      wait += between(250, 650);
      this.coming.push(line);
    });
  }

  say(who, message) {
    this.setState((s) => ({ typing: false, logs: { ...s.logs, [who]: [...s.logs[who], { ...message, at: Date.now() }] } }));
  }

  // The visitor moved on while something was being typed: say the rest at once.
  settle() {
    const rest = this.coming;
    this.coming = [];
    rest.forEach((line) => {
      line.timers.forEach(clearTimeout);
      this.say(line.who, line.message);
    });
  }

  // Keeps a chat for 48 hours, in the visitor's own browser. What is still being typed counts as said.
  remember(who) {
    const { logs, step, name, task } = this.state;
    const rest = this.coming.filter((line) => line.who === who).map((line) => line.message);
    memory.keep(who, { log: [...logs[who], ...rest], step: step[who], mind: this.minds[who], name, task });
  }

  // Forgets one chat, and what was learned in it.
  wipe(who) {
    this.coming.forEach((line) => line.who === who && line.timers.forEach(clearTimeout));
    this.coming = this.coming.filter((line) => line.who !== who);
    this.waiting = [];
    this.minds[who] = freshMind();
    this.lastSize = -1;
    this.setState((s) => ({
      typing: false,
      wiping: false,
      [who === 'me' ? 'name' : 'task']: '',
      logs: { ...s.logs, [who]: [] },
      seen: { ...s.seen, [who]: 0 },
      step: { ...s.step, [who]: start[who] },
    }));
  }

  // The button in the chat, or typing "start over".
  startOver = () => {
    const { who } = this.state;
    if (this.busy) return;
    this.setState({ wiping: true });
    // Not one of this.timers: switching sites must not leave it half done.
    setTimeout(
      () => {
        this.wipe(who);
        if (this.state.who === who && !this.busy) this.send(who, helloAgain[who]);
      },
      still() ? 0 : 320,
    );
  };

  fromVisitor(text, react) {
    const { who } = this.state;
    this.setState((s) => ({ draft: '', logs: { ...s.logs, [who]: [...s.logs[who], { me: true, t: text, at: Date.now() }] } }));
    if (react) this.react(react);
  }

  react(react) {
    const { who } = this.state;
    this.later(() => {
      this.setState((s) => {
        const log = s.logs[who].slice();
        const i = log.map((m) => !!m.me).lastIndexOf(true);
        if (i >= 0) log[i] = { ...log[i], react };
        return { logs: { ...s.logs, [who]: log } };
      });
    }, 800);
  }

  setStep(step) {
    this.setState((s) => ({ step: { ...s.step, [s.who]: step } }));
  }

  answer = (raw) => {
    const text = raw.trim();
    if (!text) return;
    this.fromVisitor(text);
    if (this.coming.length) this.waiting.push(text);
    else this.respond(text);
  };

  respond(text) {
    const { who, step, task, name } = this.state;
    const r = reply(who, text, { step: step[who], task, name, mind: this.minds[who], stats: this.stats() });
    if (r.restart) return this.later(r.restart === 'all' ? this.forget : this.startOver, 600);
    if (r.react) this.react(r.react);
    if (r.name) this.setState({ name: r.name });
    if (r.task) this.setState({ task: r.task });
    if (r.step) this.setStep(r.step);
    this.send(who, r.lines, () => {
      if (r.open && !this.phone) this.open(r.open, { beside: true });
      if (r.eat) this.bite(r.eat);
    });
  }

  sayHi = () => {
    const step = this.state.step.me;
    this.settle();
    this.open('msgs');
    if (step === 'any') {
      this.setStep('project');
      this.send('me', ['Hey! What are you working on?']);
    }
  };

  askAbout = (service) => {
    const name = service.name.replace('Your own', 'my own').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
    this.minds.os.service = service.name;
    this.settle();
    this.open('msgs');
    this.setStep('service');
    const waiting = service.name === 'Downloads'; // they are not ready yet
    this.fromVisitor(waiting ? 'Let me know when the downloads are ready.' : `Tell me about ${name}.`, '😈');
    this.send('os', waiting ? ['sure! what would help you the most?'] : ['ooh, good choice.', 'what would you use it for?']);
  };

  // Opens the visitor's own email app with the message filled in. Nothing is sent from this page.
  email = ({ subject, body }) => {
    const signed = body + (this.state.name ? '\n\n' + this.state.name : '');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(signed)}`;
  };

  // ---------------------------------------------------------------- the creature
  poke = () => {
    if (this.justDragged) return;
    const { who } = this.state;
    const n = this.state.pokes + 1;
    this.setState({ pokes: n });
    clearTimeout(this.calming);
    if (n % 5 === 0) {
      if (who === 'me') this.setState({ mood: 'love', say: lines.fifthPoke.me });
      else this.setState({ mood: 'chew', noCursor: !this.phone, say: this.phone ? lines.fifthPoke.osPhone : lines.fifthPoke.os });
      this.calming = this.later(() => {
        this.setState({ mood: 'calm', noCursor: false });
        if (who === 'os') this.setState({ say: this.phone ? lines.afterFifth.osPhone : lines.afterFifth.os });
      }, 2600);
      return;
    }
    this.setState({ mood: 'ouch', say: lines.pokes[who][(n - 1) % 5] });
    if (who === 'me' && n === 1 && !this.phone) this.open('watch');
    this.calming = this.later(() => this.setState({ mood: 'calm' }), 700);
  };

  // "Wait, is it watching me?" goes straight to the honest part at the end of the file.
  explain = () => {
    this.open('watch');
    this.later(() => {
      const end = this.root.current.querySelector('[data-w=watch] .punch');
      if (end) end.parentNode.scrollTo({ top: end.offsetTop - 12, behavior: still() ? 'auto' : 'smooth' });
    }, 350);
  };

  // Eyes follow the cursor: the creature's, the little monsters', and cartoon Stephen's whole head.
  lookAt(x, y, spring = FOLLOW) {
    const root = this.root.current;
    const lean = `translate(${((x / window.innerWidth - 0.5) * 5).toFixed(1)}%, ${((y / window.innerHeight - 0.5) * 3).toFixed(1)}%)`;
    root.querySelectorAll('.lean').forEach((el) => {
      el.style.transform = lean;
    });
    root.querySelectorAll('.look[data-reach]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const dx = x - r.left - r.width / 2;
      const dy = y - r.top - r.height / 2;
      const far = Math.hypot(dx, dy) || 1;
      const pull = (Math.min(1, far / 120) * el.dataset.reach) / far;
      aim(el, dx * pull, dy * pull * 0.6, spring);
    });
    const eye = this.eye.current;
    if (!eye) return;
    const r = this.creature.current.getBoundingClientRect();
    const mirrored = this.state.side === 'left';
    const dx = (x - r.left - r.width * (mirrored ? 0.54 : 0.46)) * (mirrored ? -1 : 1);
    const dy = y - r.top - r.height * 0.55;
    const far = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, far / 180) / far;
    aim(eye, dx * pull * 34, dy * pull * 13, spring);
  }

  // Press on the creature and pull: the eye comes with you, the body leans, and it all springs back when you let go.
  tug = (e) => {
    if (e.button > 0 || this.busy) return;
    this.tugging = { x: e.clientX, y: e.clientY, far: 0 };
  };

  tugTo(e) {
    const t = this.tugging;
    const { who, side, tugged } = this.state;
    t.far = Math.max(t.far, Math.hypot(e.clientX - t.x, e.clientY - t.y));
    if (t.far < 5) return; // still just a poke
    const box = this.creature.current.getBoundingClientRect();
    const unit = 300 / box.width; // from pixels to the drawing
    const { home, limit } = EYES[who];
    const across = ((e.clientX - box.left) * unit - 150) * (side === 'left' ? -1 : 1) + 150 - home[0];
    const down = (e.clientY - box.top) * unit - home[1];
    hold(this.eye.current, stretch(across, limit[0]), stretch(down, limit[1]));
    const body = this.creature.current.parentNode;
    body.style.setProperty('--lean', stretch(across, 160).toFixed(1));
    body.style.setProperty('--sink', stretch(down, 160).toFixed(1));
    if (tugged) return;
    clearTimeout(this.calming);
    this.tugs += 1;
    this.setState({ tugged: true, mood: 'calm', say: this.nextLine('tug' + who, lines.tugs[who]) });
  }

  // Returns true if it was a pull and not a poke.
  letGo() {
    const t = this.tugging;
    this.tugging = null;
    if (!t || t.far < 5) return false;
    aim(this.eye.current, 0, 0, WOBBLE);
    const { who } = this.state;
    this.setState({ tugged: false, say: this.nextLine('freed' + who, lines.freed[who]) });
    return true;
  }

  // The click that follows a drag should do nothing.
  skipClick() {
    this.justDragged = true;
    this.later(() => {
      this.justDragged = false;
    }, 60);
  }

  // Phones have no cursor to follow, so now and then they look around on their own.
  glance() {
    if (this.tugging) return;
    this.lookAt(window.innerWidth * (0.05 + Math.random() * 0.9), window.innerHeight * (0.1 + Math.random() * 0.8), GLANCE);
  }

  // ---------------------------------------------------------------- feeding
  // A page flies from wherever the task was picked into the monster's mouth.
  feed = (task, from) => {
    const el = this.creature.current;
    if (this.tossing) return;
    if (still() || !el.offsetWidth || this.root.current.hasAttribute('data-tight')) return this.bite(task);
    this.tossing = true;
    const base = this.root.current.getBoundingClientRect();
    const scale = this.scale();
    const at = (x, y) => ({ x: (x - base.left) / scale, y: (y - base.top) / scale });
    const a = from.getBoundingClientRect();
    const mouth = this.mouth();
    this.setState({ mood: 'hungry', toss: { ...at(a.left + a.width / 2, a.top + a.height / 2), go: false } });
    this.later(() => this.setState({ toss: { ...at(mouth.x, mouth.y), go: true } }), 90);
    this.later(() => {
      this.tossing = false;
      this.setState({ toss: null });
      this.bite(task);
    }, 600);
  };

  // Where the mouth is on the screen.
  mouth() {
    const r = this.creature.current.getBoundingClientRect();
    return { x: r.left + r.width * (this.state.side === 'left' ? 0.57 : 0.43), y: r.top + r.height * 0.8 };
  }

  feedTyped = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const task = this.state.ask.trim();
    if (!task) {
      form.classList.remove('no');
      void form.offsetWidth; // so it can shake again
      form.classList.add('no');
      form.querySelector('input').focus();
      return this.setState({ say: lines.empty });
    }
    form.querySelector('input').blur(); // puts the keyboard away
    this.setState({ ask: '', task });
    this.later(() => this.feed(task, form), this.state.typed ? 320 : 0);
  };

  bite = (task) => {
    this.setState((s) => ({ mood: 'chew', fed: s.fed + 1, say: lines.chewing(task, s.fed) }));
    this.later(() => this.setState({ mood: 'calm' }), 1500);
    // on a phone the demo covers part of the monster, so let people see the chewing first
    const wait = this.phone && !this.order().includes('demo') ? 800 : 0;
    this.later(() => this.open('demo', { task }), wait);
  };

  // A different example each time.
  sample() {
    this.sampled = (this.sampled || 0) + 1;
    return demo.tasks[(this.sampled - 1) % demo.tasks.length];
  }

  eating() {
    const { run } = this.state;
    return !!run && run.n < stepsFor(run.t).length;
  }

  // Plays the pretend steps for a task, always from the first one.
  eat(task) {
    const total = stepsFor(task).length;
    this.runs += 1;
    const id = this.runs;
    const go = (n) => {
      const pace = n < total ? PACE[n % PACE.length] : 250;
      this.setState({ run: { id, t: task, n, pace, ok: false } });
      if (n < total) this.running = setTimeout(() => go(n + 1), pace);
      else if (this.state.who === 'os') this.setState({ say: lines.ready });
    };
    clearTimeout(this.running);
    this.setState({ run: { id, t: task, n: -1, pace: 0, ok: false } });
    this.running = setTimeout(() => go(0), 520);
  }

  approve = () => this.setState((s) => ({ run: { ...s.run, ok: true }, say: lines.approved }));

  // ---------------------------------------------------------------- what it knows
  stats() {
    const s = this.state;
    const now = new Date();
    const seconds = Math.floor((Date.now() - this.arrived) / 1000);
    const kept = Math.max(memory.until(s.logs.me), memory.until(s.logs.os)); // when the last chat is forgotten
    const longest = Object.entries(this.looked).sort((a, b) => b[1] - a[1])[0];
    return {
      time: Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'),
      seconds,
      clock: clock(),
      name: s.name,
      task: s.task,
      feet: Math.round(this.mousePixels / 96 / 12), // 96 pixels to an inch
      taps: this.taps,
      windows: s.opened,
      fed: s.fed,
      pokes: s.pokes,
      phone: s.phone,
      late: now.getHours() >= 18 || now.getHours() < 6,
      weekend: now.getDay() === 0 || now.getDay() === 6,
      until: kept && soon(kept),
      hour: now.getHours(),
      today: now.toLocaleDateString('en-US', { weekday: 'long' }),
      often: this.minds.os.often,
      folder: s.secrets,
      tugs: this.tugs,
      deleted: this.deleted,
      left: this.left,
      away: this.away,
      looked: longest && { name: longest[0], seconds: longest[1] },
      from: cameFrom(),
      back: this.cameBack,
    };
  }

  // Typing, in either box. Counts what gets deleted, but never keeps it.
  type = (box, text) => {
    this.deleted += Math.max(0, this.state[box].length - text.length);
    this.setState({ [box]: text });
  };

  // ---------------------------------------------------------------- the monster's guesses: see content/file.js
  // Picks a guess when there is none. It stays until it is answered, even if better ones come along.
  think() {
    const { who, windows, guess } = this.state;
    if (who !== 'os' || !windows.watch.open || guess.id || guess.over) return;
    const asked = Object.keys(guess.done).length;
    const open = asked < guess.limit ? openGuesses(this.stats(), guess.done) : [];
    this.setState({ guess: { ...guess, id: open[0] || '', of: Math.min(guess.limit, asked + open.length), over: !open.length } });
  }

  answerGuess = (yes) => {
    const { guess } = this.state;
    if (!guess.id || guess.reply) return;
    const reply = guessById(guess.id)[yes ? 'yes' : 'no'];
    this.setState({ guess: { ...guess, reply, right: yes, done: { ...guess.done, [guess.id]: yes } }, mood: yes ? 'hungry' : 'ouch' });
    if (!this.phone) this.setState({ say: reply });
    clearTimeout(this.calming);
    this.calming = this.later(() => this.setState({ mood: 'calm' }), 900);
    this.later(() => this.setState((s) => ({ guess: { ...s.guess, id: '', reply: '' } })), 1900);
  };

  canGuess = () => openGuesses(this.stats(), this.state.guess.done).length > 0;

  guessMore = () => this.setState((s) => ({ guess: { ...s.guess, over: false, limit: s.guess.limit + ROUND } }));

  forget = () => {
    const { who } = this.state;
    this.mousePixels = 0;
    this.taps = 0;
    this.heldOut = 0;
    this.arrived = Date.now();
    Object.assign(this, { tugs: 0, deleted: 0, left: 0, away: 0, looked: {}, cameBack: false });
    this.wipe('me');
    this.wipe('os');
    this.setState({
      pokes: 0,
      opened: 0,
      fed: 0,
      secrets: who === 'me' ? 1 : 0, // the folder may be open right now
      net: null,
      guess: { id: '', done: {}, limit: ROUND, reply: '' },
      mood: 'shut',
      say: lines.forgot,
    });
    this.later(() => this.setState({ mood: 'calm' }), 1600);
    this.later(() => !this.state.logs[who].length && this.send(who, helloAgain[who]), 1700);
  };

  // The one outside request on the site. Only ever runs when a visitor presses the button that says so.
  lookUp = () => {
    this.setState({ net: 'asking' });
    fetch(LOOKUP, { credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then((r) => r.json())
      .then((net) => this.setState({ net: net.ip ? net : 'failed' }))
      .catch(() => this.setState({ net: 'failed' }));
  };

  // Some browsers share this, some do not. No permission is asked and nothing is sent.
  readBattery() {
    if (!navigator.getBattery) return;
    navigator
      .getBattery()
      .then((b) => this.setState({ battery: { level: Math.round(b.level * 100), charging: b.charging } }))
      .catch(() => {});
  }

  // ---------------------------------------------------------------- getting out of the way
  // How much of the creature would be hidden by windows on this side, from 0 to 1.
  hidden(side) {
    const boxes = [...this.root.current.querySelectorAll('.win:not(.out-x):not(.out-min)')].map((el) => [
      el.offsetLeft,
      el.offsetTop,
      el.offsetWidth,
      el.offsetHeight,
    ]);
    const el = this.root.current.querySelector('.creature');
    const size = el.offsetWidth;
    const gap = this.state.side === 'right' ? this.width - el.offsetLeft - size : el.offsetLeft;
    const left = side === 'right' ? this.width - gap - size : gap;
    let covered = 0;
    for (let i = 0; i < 100; i += 1) {
      const x = left + size * (0.07 + ((i % 10) + 0.5) * 0.086);
      const y = this.height - size * (1.02 - (Math.floor(i / 10) + 0.5) * 0.093);
      if (boxes.some(([bx, by, bw, bh]) => x > bx && x < bx + bw && y > by && y < by + bh)) covered += 1;
    }
    return covered / 100;
  }

  // Covered by a window? Duck down, come up on the other side, if there is more room there.
  makeRoom() {
    const { side, mood, who } = this.state;
    if (this.phone || this.moving || this.busy || mood !== 'calm' || Date.now() - this.movedAt < 2200) return;
    const other = side === 'right' ? 'left' : 'right';
    const now = this.hidden(side);
    if (now < 0.35 || this.hidden(other) > now - 0.25) return;
    this.moving = true;
    this.setState({ ducking: true });
    this.later(() => this.setState({ side: other }), 340);
    this.later(() => {
      this.moving = false;
      this.movedAt = Date.now();
      this.setState({ ducking: false, say: this.nextLine('moved' + who, lines.moved[who]) });
    }, 400);
  }

  // ---------------------------------------------------------------- dragging
  // Windows move by their title bar. On phones, sheets are pulled down to close. Files can be dragged onto the monster, or just clicked.
  grab(what, x, y) {
    return (e) => {
      if (what.window && (e.button > 0 || e.target.closest('button'))) return;
      const el = what.window && e.currentTarget.closest('.win');
      this.drag = { ...what, el, x, y, startX: e.clientX, startY: e.clientY };
    };
  }

  onMove(e) {
    this.awake();
    const scale = this.scale();
    if (e.pointerType !== 'touch') {
      if (this.lastPoint) this.mousePixels += Math.hypot(e.clientX - this.lastPoint[0], e.clientY - this.lastPoint[1]) / scale;
      this.lastPoint = [e.clientX, e.clientY];
    }
    if (this.tugging) return this.tugTo(e);
    this.lookAt(e.clientX, e.clientY);
    const d = this.drag;
    if (!d) return;
    if (d.window && this.phone) return this.pull(d, e);
    const x = d.x + (e.clientX - d.startX) / scale;
    const y = d.y + (e.clientY - d.startY) / scale;
    if (Math.hypot(x - d.x, y - d.y) > 4) d.moved = true;
    if (!d.moved) return;
    if (d.window) {
      // Moved directly, without redrawing everything, so it sticks to the cursor. Saved when you let go.
      if (this.state.windows[d.window].max) {
        d.x = e.clientX / scale - WIDTHS[d.window] / 2 - (e.clientX - d.startX) / scale;
        return this.changeWindow(d.window, () => ({ max: false, x: d.x }));
      }
      d.at = { x, y: Math.max(48, y) };
      Object.assign(d.el.style, { left: d.at.x + 'px', top: d.at.y + 'px' });
      return this.makeRoom();
    }
    const over = this.overMonster(e);
    this.setState((s) => ({
      files: s.files.map((f, i) => (i === d.file ? { ...f, x, y } : f)),
      mood: 'hungry',
      say: over ? lines.drag.over : lines.drag.near,
    }));
  }

  // A sheet follows your finger down, and leaves if you mean it.
  pull(d, e) {
    const far = e.clientY - d.startY;
    d.speed = d.last ? (e.clientY - d.last[0]) / Math.max(1, e.timeStamp - d.last[1]) : 0;
    d.last = [e.clientY, e.timeStamp];
    d.far = far > 0 ? far : far / 9;
    Object.assign(d.el.style, { transition: 'none', transform: `translateY(${d.far}px)` });
  }

  onUp(e) {
    const d = this.drag;
    this.drag = null;
    if (this.letGo()) return this.skipClick();
    if (!d) return;
    if (d.window && this.phone) {
      if (!d.far) return;
      d.el.style.setProperty('--from', d.far + 'px');
      if (d.far > 130 || (d.speed > 0.5 && d.far > 20)) return this.close(d.window);
      Object.assign(d.el.style, { transition: 'transform 0.5s var(--snappy)', transform: '' });
      return;
    }
    if (d.window) return d.at && this.changeWindow(d.window, () => d.at);
    if (!d.moved) return;
    this.skipClick();
    if (this.overMonster(e)) this.eatFile(d.file);
    else this.setState({ mood: 'calm', say: lines.drag.dropped });
  }

  overMonster(e) {
    const r = this.creature.current.getBoundingClientRect();
    return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top;
  }

  changeFile(i, change) {
    this.setState((s) => ({ files: s.files.map((f, j) => (j === i ? { ...f, ...change } : f)) }));
  }

  eatFile(i) {
    const file = this.state.files[i];
    if (file.s) return;
    const scale = this.scale();
    const base = this.root.current.getBoundingClientRect();
    const mouth = this.mouth();
    this.setState({ mood: 'hungry' });
    this.changeFile(i, { s: 'fly', x: (mouth.x - base.left) / scale - 58, y: (mouth.y - base.top) / scale - 48 });
    this.later(() => {
      this.changeFile(i, { s: 'gone' });
      this.bite(file.t);
    }, 560);
    this.later(() => {
      if (!this.state.files.every((f) => f.s === 'gone')) return;
      this.setState({ say: lines.allDone });
      this.later(
        () =>
          this.setState({
            say: lines.moreWork,
            files: moreFiles.map((t, j) => ({ t, ...this.filePlace(j), s: '' })),
          }),
        6000,
      );
    }, 2200);
  }

  // ---------------------------------------------------------------- drawing
  render() {
    const s = this.state;
    const me = s.who === 'me';
    const front = this.order().pop();
    const classes = [
      'desk',
      !me && 'os',
      s.phone && 'ph',
      s.small && 'mid',
      s.touch && 'touch',
      s.typed && 'kb',
      s.phone && front && !isSheet(s.who, front) && 'busy', // a card is open
      s.boot && 'boot',
      s.noCursor && 'nocur',
      s.side === 'left' && 'lf',
      s.ducking && 'duck',
      s.asleep && 'zzz',
    ];
    return (
      <div ref={this.root} class={classes.filter(Boolean).join(' ')}>
        {s.phone && <Home key={s.who} desk={this} state={s} />}
        {s.phone && !me && <HomeButton desk={this} />}
        <MenuBar who={s.who} going={s.going} clock={clock()} day={today()} phone={s.phone} desk={this} />
        {me && !s.phone && (
          <button class="folder" onClick={() => this.open('secret')}>
            <FolderIcon />
            {s.secrets === 0 ? 'Do not open' : s.secrets === 1 ? 'You opened it' : 'Again? Really?'}
          </button>
        )}
        <Dock who={s.who} desk={this} state={s} />
        <div class={'creature ' + s.mood + (s.tugged ? ' tugged' : '')}>
          <button
            ref={this.creature}
            class="mon"
            aria-label={me ? 'Poke the robot' : 'Poke the monster'}
            onPointerDown={this.tug}
            onClick={this.poke}
          >
            <svg aria-hidden="true" width="100%" viewBox="0 0 300 380">
              <defs>
                <linearGradient id="gm" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="420">
                  <stop offset="0" stop-color="#FF7A90" />
                  <stop offset="1" stop-color="#F0325A" />
                </linearGradient>
                <linearGradient id="gr" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="420">
                  <stop offset="0" stop-color="#6BA2FF" />
                  <stop offset="1" stop-color="#2560F2" />
                </linearGradient>
                <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#2E2A4A" />
                  <stop offset="1" stop-color="#0E0B1E" />
                </linearGradient>
              </defs>
              <g class="bod">{me ? <Robot eye={this.eye} /> : <Monster eye={this.eye} />}</g>
            </svg>
          </button>
          <div aria-live="polite">
            {s.say && (
              <p key={s.say} ref={hug} class="say new">
                {s.say}
              </p>
            )}
          </div>
        </div>
        {Object.entries(WINDOWS).map(([name, Win]) =>
          s.windows[name] && s.windows[name].open ? <Win key={name} w={this.windowProps(name, front)} desk={this} state={s} /> : null,
        )}
        <div class={'lids ' + s.blink}>
          <i />
          <i />
        </div>
        {!me &&
          !s.phone &&
          !s.small &&
          s.files.map((f, i) => (
            <button
              key={i}
              class={'file ' + f.s}
              aria-label={`Feed ${f.t} to the monster`}
              onPointerDown={this.grab({ file: i }, f.x, f.y)}
              onClick={() => !this.justDragged && this.eatFile(i)}
              style={`left: ${f.x}px; top: ${f.y}px`}
            >
              <FileIcon />
              {f.t}
            </button>
          ))}
        {s.toss && (
          <div class={s.toss.go ? 'toss fly' : 'toss'} style={`left: ${s.toss.x}px; top: ${s.toss.y}px`}>
            <FileIcon />
          </div>
        )}
      </div>
    );
  }
}
