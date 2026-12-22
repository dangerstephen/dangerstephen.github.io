import { h, Component } from 'preact';
import { URLS, dress, slug, whoFromUrl } from './site.js';
import { EMAIL, stephen } from './content/stephen.js';
import { services, files, moreFiles, stepsFor } from './content/dangeros.js';
import { reply, hello, helloAgain, quiet, start, freshMind } from './content/chat.js';
import { LOOKUP } from './content/context.js';
import { lines } from './content/characters.js';
import { WIDTHS, PLACES, OPEN_FIRST, ROOMY, ADDRESSES } from './windows/index.js';
import { MenuBar } from './ui/MenuBar.jsx';
import { Dock } from './ui/Dock.jsx';
import { FileIcon, FolderIcon } from './ui/Icons.jsx';
import { Robot } from './characters/Robot.jsx';
import { Monster } from './characters/Monster.jsx';
import { About } from './windows/About.jsx';
import { Experience } from './windows/Experience.jsx';
import { Projects } from './windows/Projects.jsx';
import { Secret } from './windows/Secret.jsx';
import { Start } from './windows/Start.jsx';
import { Jobs } from './windows/Jobs.jsx';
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
  jobs: Jobs,
  services: Services,
  watch: Watching,
  msgs: Messages,
};

const mapValues = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v, k)]));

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
    this.phone = false;
    this.small = false;
    this.timers = [];
    this.topZ = 10;
    this.arrived = this.lastMove = Date.now();
    this.mousePixels = 0;
    this.taps = 0;
    this.minds = { me: freshMind(), os: freshMind() }; // what the chat has already said
    this.waiting = []; // messages sent while the other side is typing
    this.spoken = {}; // how far along each list of lines is
    this.saidAt = this.movedAt = Date.now();
    this.heldOut = 0;
    const who = whoFromUrl();
    this.state = {
      who, // 'me' is Stephen, 'os' is dangerOS
      phone: false,
      small: false,
      windows: this.freshWindows(who),
      logs: { me: [], os: [] },
      step: { ...start },
      typing: false,
      draft: '',
      name: '',
      task: '',
      mood: 'calm', // calm, hungry, chew, ouch, shut, love
      say: '',
      files: files.map(([t, x, y]) => ({ t, x, y, s: '' })),
      fed: 0,
      pokes: 0,
      opened: 0,
      explain: false,
      blink: '',
      ask: '',
      run: null, // the task being eaten: { t: name, n: steps done, ok: approved }
      began: '',
      service: 0,
      noCursor: false,
      side: 'right', // where the creature stands
      ducking: false,
      asleep: false,
      secrets: 0, // times the folder was opened
      net: null, // the IP lookup: null, 'asking', 'failed' or the answer
      battery: null,
      real: false, // the photo on the About page: cartoon or real
      tick: 0,
    };
  }

  // ---------------------------------------------------------------- life cycle
  componentDidMount() {
    this.fit();
    this.setState({ began: this.clock() });
    this.second = setInterval(() => {
      this.setState((s) => ({ tick: s.tick + 1 }));
      this.heartbeat();
    }, 1000);
    this.listeners = {
      resize: () => this.fit(),
      pointermove: (e) => this.onMove(e),
      pointerup: (e) => this.onUp(e),
      pointerdown: () => {
        this.taps += 1;
        this.awake();
      },
      keydown: (e) => {
        this.awake();
        if (e.key === 'Escape') this.closeTop();
      },
      popstate: () => {
        if (whoFromUrl() !== this.state.who) this.flip(true);
      },
    };
    Object.entries(this.listeners).forEach(([name, fn]) => window.addEventListener(name, fn));
    this.openFromAddress();
    this.greet(this.state.who);
  }

  componentWillUnmount() {
    clearInterval(this.second);
    clearInterval(this.running);
    this.timers.forEach(clearTimeout);
    Object.entries(this.listeners).forEach(([name, fn]) => window.removeEventListener(name, fn));
  }

  // Keep the chat scrolled to the newest message.
  componentDidUpdate(_, before) {
    if (before.say !== this.state.say) this.saidAt = Date.now();
    const box = this.scroll.current;
    const size = this.state.logs[this.state.who].length + (this.state.typing ? 0.5 : 0);
    if (box && size !== this.lastSize) {
      this.lastSize = size;
      box.scrollTop = box.scrollHeight;
    }
  }

  later(fn, ms) {
    const id = setTimeout(fn, ms);
    this.timers.push(id);
    return id;
  }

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

  // Runs every second. Small signs of life: remarks, a nudge in a quiet chat, and falling asleep.
  heartbeat() {
    const { who, asleep, mood, typing, windows, draft, logs } = this.state;
    if (document.hidden || asleep || this.busy) return;
    this.makeRoom();
    const still = Date.now() - this.lastMove;
    if (still > 75000 && mood === 'calm') return this.setState({ asleep: true, mood: 'shut', say: lines.asleep[who] });
    if (still > 25000 && !this.idle) {
      this.idle = true;
      return this.setState({ say: lines.idle[who] });
    }
    const mind = this.minds[who];
    if (still > 14000 && windows.msgs.open && !typing && !draft && !mind.nudged && logs[who].some((m) => m.me)) {
      mind.nudged = true;
      return this.send(who, quiet[who]);
    }
    if (!this.idle && mood === 'calm' && Date.now() - this.saidAt > 15000)
      this.setState({ say: this.nextLine('ambient' + who, lines.ambient[who]) });
  }

  clock() {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  // ---------------------------------------------------------------- layout
  // Under 900px wide: the phone layout. Otherwise the desk is drawn for a 1440 by 860 screen and scaled to fit.
  fit() {
    const el = this.root.current;
    if (!el) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const phone = vw < 900;
    const scale = phone ? 1 : Math.max(0.8, Math.min(1.25, vw / 1440, vh / 860));
    const width = vw / scale;
    const height = vh / scale;
    Object.assign(
      el.style,
      phone
        ? { width: '', height: '', transform: '' }
        : { width: width + 'px', height: height + 'px', transform: `scale(${scale})`, transformOrigin: '0 0' },
    );
    const small = !phone && width < 1400; // no room to drag files or show "watching you"
    const changed = phone !== this.phone || small !== this.small;
    const dx = width - this.width;
    const dy = height - this.height;
    Object.assign(this, { width, height, phone, small });
    this.setState((s) => ({
      phone,
      small,
      files: s.files.map((f) => ({ ...f, x: f.x + dx, y: f.y + dy })),
      side: phone ? 'right' : s.side,
      windows: changed ? this.freshWindows(s.who) : mapValues(s.windows, (w, name) => ({ ...w, x: this.keepOn(name, w.x) })),
    }));
  }

  keepOn(name, x) {
    return Math.max(16, Math.min(x, this.width - WIDTHS[name] - 20));
  }

  // How much the desk is scaled, to turn mouse pixels into desk pixels.
  scale() {
    const el = this.root.current;
    return el ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1;
  }

  freshWindows(who) {
    const first = OPEN_FIRST[who];
    return mapValues(PLACES[who], ([x, y], name) => ({
      x: this.keepOn(name, x),
      y,
      z: 10 - first.indexOf(name),
      open: this.phone ? name === first[0] : first.includes(name) && !(this.small && ROOMY.includes(name)),
    }));
  }

  // ---------------------------------------------------------------- windows
  open = (name, extra = '') => {
    this.topZ += 1;
    const z = this.topZ;
    if (ADDRESSES[name]) this.address('#' + ADDRESSES[name] + extra, true);
    this.later(() => {
      const el = this.root.current && this.root.current.querySelector(`[data-w="${name}"]`);
      if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
    }, 30);
    // Always react, even if it was open already, so a click never looks broken.
    const { who, windows, secrets } = this.state;
    const already = windows[name].open;
    const intro = (lines.windows[who][name] || [])[already ? 1 : 0];
    if (name === 'secret' && !already) {
      if (!secrets) this.heldOut = Math.floor((Date.now() - this.arrived) / 1000);
      this.setState({ secrets: secrets + 1 });
      this.readBattery();
    }
    if (intro && this.state.mood === 'calm') this.setState({ say: intro });
    if (name === 'msgs' && !this.phone)
      this.later(() => this.root.current.querySelector('[data-w=msgs] form input').focus({ preventScroll: true }), 60);
    this.later(() => this.makeRoom(), 500);
    this.setState((s) => ({
      opened: s.opened + (s.windows[name].open ? 0 : 1),
      windows: {
        ...(this.phone ? mapValues(s.windows, (w) => ({ ...w, open: false })) : s.windows),
        [name]: { ...s.windows[name], open: true, z, nudge: already ? (s.windows[name].nudge || 0) + 1 : 0 },
      },
    }));
  };

  // On a phone, dangerOS always goes back to its start window. Stephen goes back to the robot.
  close(name) {
    this.address(window.location.pathname, true);
    this.setState((s) => {
      const home = this.phone && s.who === 'os';
      const windows = { ...s.windows, [name]: { ...s.windows[name], open: false } };
      if (home) windows.start = { ...windows.start, open: true };
      return { windows };
    });
  }

  closeTop() {
    const [top] = Object.entries(this.state.windows)
      .filter(([, w]) => w.open)
      .sort((a, b) => b[1].z - a[1].z);
    if (top && !(this.phone && top[0] === 'start')) this.close(top[0]);
  }

  // Everything a window needs to draw and move itself.
  windowProps(name) {
    const w = this.state.windows[name];
    return {
      ...w,
      width: WIDTHS[name],
      close: () => this.close(name),
      zoom: () => this.changeWindow(name, (x) => ({ max: !x.max })),
      raise: () => {
        if (w.z === this.topZ) return;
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

  address(url, replace) {
    try {
      window.history[replace ? 'replaceState' : 'pushState']({}, '', url);
    } catch (e) {
      // opened straight from disk: addresses do not work there, everything else does
    }
  }

  openFromAddress() {
    const [first, second] = window.location.hash.slice(1).split('/');
    const name = Object.keys(ADDRESSES).find((k) => ADDRESSES[k] === first);
    if (!name || !this.state.windows[name]) return;
    const i = services.findIndex((s) => slug(s.name) === second);
    if (i >= 0) this.openService(i);
    else this.open(name);
  }

  openService = (i) => {
    this.setState({ service: i });
    this.open('services', '/' + slug(services[i].name));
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
    if (fromBackButton !== true) this.address(URLS[who]);
    this.timers.forEach(clearTimeout);
    this.waiting = [];
    this.moving = false;
    this.setState((s) => ({ typing: false, asleep: false, blink: s.blink === 'la' ? 'lb' : 'la' }));
    this.later(() => {
      this.lastSize = -1;
      this.setState({
        who,
        windows: this.freshWindows(who),
        mood: 'calm',
        pokes: 0,
        draft: '',
        ask: '',
        explain: false,
        noCursor: false,
        side: 'right',
        ducking: false,
      });
      dress(who);
    }, 400);
    this.later(() => {
      this.busy = false;
      this.greet(who);
    }, 860);
  };

  greet(who) {
    if (who === 'os' && !this.state.run) this.eatStep('monday meeting prep', true);
    this.setState({ say: who === 'me' ? lines.hello.me : this.phone || this.small ? lines.hello.osSmall : lines.hello.os });
    if (who === 'me' && !this.hinted) {
      this.hinted = true;
      this.later(() => this.state.say === lines.hello.me && this.setState({ say: lines.hint }), 7000);
    }
    if (!this.state.logs[who].length) this.send(who, hello[who](this.state));
  }

  // ---------------------------------------------------------------- chat
  // Sends lines one by one, with typing dots in between. Longer lines take longer to type.
  send(who, list, then) {
    let at = 0;
    this.setState({ typing: true });
    list.forEach((item, i) => {
      const last = i === list.length - 1;
      at += typeof item === 'string' ? Math.min(1900, 520 + item.length * 13) : 550;
      this.later(() => {
        const message = typeof item === 'string' ? { t: item } : item;
        this.setState((s) => ({ typing: !last, logs: { ...s.logs, [who]: [...s.logs[who], message] } }));
        if (!last) return;
        if (then) then();
        if (this.waiting.length) this.respond(this.waiting.splice(0).join(' '));
      }, at);
    });
  }

  fromVisitor(text, react) {
    const { who } = this.state;
    this.setState((s) => ({ draft: '', logs: { ...s.logs, [who]: [...s.logs[who], { me: true, t: text, at: this.clock() }] } }));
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
    if (this.state.typing) this.waiting.push(text);
    else this.respond(text);
  };

  respond(text) {
    const { who, step, task, name } = this.state;
    const r = reply(who, text, { step: step[who], task, name, asked: this.asked, mind: this.minds[who], stats: this.stats() });
    if (r.react) this.react(r.react);
    if (r.name) this.setState({ name: r.name });
    if (r.task) this.setState({ task: r.task });
    if (r.step) this.setStep(r.step);
    this.send(who, r.lines, () => {
      if (r.open && !this.phone) this.open(r.open);
      if (r.eat) this.bite(r.eat);
    });
  }

  sayHi = () => {
    const step = this.state.step.me;
    this.open('msgs');
    if (step === 'any') {
      this.setStep('project');
      this.send('me', ['What are you working on?']);
    }
  };

  askAbout = (service) => {
    const name = service.name.replace('Your own', 'my own').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
    this.asked = service.name;
    this.open('msgs');
    this.setStep('service');
    this.fromVisitor(service.name === 'Downloads' ? 'Tell me when the downloads are ready.' : `Tell me about ${name}.`, '😈');
    this.send('os', ['ooh. good choice.', 'what would you use it for?']);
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
    if (who === 'me' && n === 1) this.open('watch');
    this.calming = this.later(() => this.setState({ mood: 'calm' }), 700);
  };

  bite = (task) => {
    this.setState((s) => ({ mood: 'chew', fed: s.fed + 1, say: lines.chewing(task, s.fed) }));
    this.eatStep(task);
    this.later(() => this.setState({ mood: 'calm' }), 1500);
  };

  // Plays the pretend steps for a task. quiet: do not open the window.
  eatStep(task, quiet) {
    const total = stepsFor(task).length;
    clearInterval(this.running);
    this.setState({ run: { t: task, n: 0, ok: false } });
    if (!quiet) this.open('jobs');
    this.running = setInterval(
      () =>
        this.setState((s) => {
          if (!s.run || s.run.n >= total) {
            clearInterval(this.running);
            return null;
          }
          return { run: { ...s.run, n: s.run.n + 1 } };
        }),
      quiet ? 1700 : 950,
    );
  }

  feedTyped = (e) => {
    e.preventDefault();
    const task = this.state.ask.trim().slice(0, 40);
    if (!task) return this.setState({ say: lines.empty });
    this.setState({ ask: '', task });
    this.bite(task);
  };

  approve = () => this.setState((s) => ({ run: { ...s.run, ok: true }, say: lines.approved }));

  explain = () => {
    this.setState({ explain: true });
    this.open('watch');
  };

  // ---------------------------------------------------------------- watching you
  stats() {
    const s = this.state;
    const now = new Date();
    const seconds = Math.floor((Date.now() - this.arrived) / 1000);
    return {
      time: Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'),
      clock: this.clock(),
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
    };
  }

  forget = () => {
    const { who } = this.state;
    this.mousePixels = 0;
    this.taps = 0;
    this.minds = { me: freshMind(), os: freshMind() };
    this.waiting = [];
    this.heldOut = 0;
    this.arrived = Date.now();
    this.asked = '';
    this.setState({
      name: '',
      task: '',
      pokes: 0,
      opened: 0,
      fed: 0,
      logs: { me: [], os: [] },
      step: { ...start },
      secrets: 1,
      net: null,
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
    const boxes = [...this.root.current.querySelectorAll('[data-w]')].map((el) => [
      el.offsetLeft,
      el.offsetTop,
      el.offsetWidth,
      el.offsetHeight,
    ]);
    const left = side === 'right' ? this.width - 470 : 100;
    const top = this.height - 440;
    let covered = 0;
    for (let i = 0; i < 100; i += 1) {
      const x = left + ((i % 10) + 0.5) * 37;
      const y = top + (Math.floor(i / 10) + 0.5) * 40;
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
  // Windows move by their title bar. Files can be dragged onto the monster, or just clicked.
  grab(what, x, y) {
    return (e) => {
      if (what.window && e.target.closest('button')) return; // the close, minimize and zoom buttons
      this.drag = { ...what, x, y, startX: e.clientX, startY: e.clientY };
    };
  }

  onMove(e) {
    this.awake();
    const scale = this.scale();
    if (this.lastPoint) this.mousePixels += Math.hypot(e.clientX - this.lastPoint[0], e.clientY - this.lastPoint[1]) / scale;
    this.lastPoint = [e.clientX, e.clientY];
    this.lookAt(e);
    const d = this.drag;
    if (!d) return;
    const x = d.x + (e.clientX - d.startX) / scale;
    const y = d.y + (e.clientY - d.startY) / scale;
    if (Math.hypot(x - d.x, y - d.y) > 6) d.moved = true;
    if (d.window) {
      this.changeWindow(d.window, () => ({ x, y: Math.max(50, y), max: false }));
      return this.makeRoom();
    }
    const over = this.overMonster(e);
    this.setState((s) => ({
      files: s.files.map((f, i) => (i === d.file ? { ...f, x, y } : f)),
      mood: d.moved ? 'hungry' : s.mood,
      say: d.moved ? (over ? lines.drag.over : lines.drag.near) : s.say,
    }));
  }

  onUp(e) {
    const d = this.drag;
    this.drag = null;
    if (!d || d.window || !d.moved) return;
    this.justDragged = true; // so the click that follows does nothing
    this.later(() => {
      this.justDragged = false;
    }, 60);
    if (this.overMonster(e)) this.eatFile(d.file);
    else this.setState({ mood: 'calm', say: lines.drag.dropped });
  }

  overMonster(e) {
    const r = this.creature.current.getBoundingClientRect();
    return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top;
  }

  lookAt(e) {
    const lean = `translate(${((e.clientX / window.innerWidth - 0.5) * 5).toFixed(1)}%, ${((e.clientY / window.innerHeight - 0.5) * 3).toFixed(1)}%)`;
    this.root.current.querySelectorAll('.lean').forEach((el) => {
      el.style.transform = lean;
    });
    const eye = this.eye.current;
    if (!eye) return;
    const r = this.creature.current.getBoundingClientRect();
    const mirrored = this.state.side === 'left';
    const dx = (e.clientX - r.left - r.width * (mirrored ? 0.54 : 0.46)) * (mirrored ? -1 : 1);
    const dy = e.clientY - r.top - r.height * 0.55;
    const far = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, far / 180);
    eye.setAttribute('transform', `translate(${((dx / far) * pull * 34).toFixed(1)} ${((dy / far) * pull * 13).toFixed(1)})`);
  }

  changeFile(i, change) {
    this.setState((s) => ({ files: s.files.map((f, j) => (j === i ? { ...f, ...change } : f)) }));
  }

  eatFile(i) {
    const file = this.state.files[i];
    if (file.s) return;
    const scale = this.scale();
    const desk = this.root.current.getBoundingClientRect();
    const r = this.creature.current.getBoundingClientRect();
    this.setState({ mood: 'hungry' });
    this.changeFile(i, {
      s: 'fly',
      x: (r.left - desk.left + r.width * (this.state.side === 'left' ? 0.54 : 0.46)) / scale - 56,
      y: (r.top - desk.top + r.height * 0.78) / scale - 50,
    });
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
            files: files.map(([, x, y], j) => ({ t: moreFiles[j], x: x + this.width - 1440, y: y + this.height - 900, s: '' })),
          }),
        6000,
      );
    }, 2200);
  }

  // ---------------------------------------------------------------- drawing
  render() {
    const s = this.state;
    const me = s.who === 'me';
    const empty = !Object.values(s.windows).some((w) => w.open);
    const classes = [
      'desk live',
      !me && 'os',
      s.phone && 'ph',
      s.small && 'mid',
      s.noCursor && 'nocur',
      s.side === 'left' && 'lf',
      s.ducking && 'duck',
      s.asleep && 'zzz',
      s.phone && empty && 'bare', // phone home screen
    ];
    return (
      <div ref={this.root} class={classes.filter(Boolean).join(' ')}>
        {me && s.phone && empty && (
          <div style="position: absolute; left: 22px; right: 22px; top: 88px">
            <p style="margin: 0; font-size: 58px; line-height: 0.94; letter-spacing: -0.045em; font-weight: 700">Hi, I'm Stephen.</p>
            <p style="margin: 14px 0 0; font-size: 20px; line-height: 1.35">{stephen.phoneLine}</p>
          </div>
        )}
        <MenuBar who={s.who} clock={this.clock()} desk={this} />
        {me && (
          <button class="dico wide" onClick={() => this.open('secret')}>
            <FolderIcon />
            {s.secrets === 0 ? 'Do not open' : s.secrets === 1 ? 'You opened it' : 'Again? Really?'}
          </button>
        )}
        <Dock who={s.who} desk={this} state={s} />
        <div class={s.mood}>
          <button ref={this.creature} class="mon" aria-label={me ? 'Poke the robot' : 'Poke the monster'} onClick={this.poke}>
            <svg aria-hidden="true" width="100%" viewBox="0 0 300 380" style="display: block; overflow: visible">
              <defs>
                <linearGradient id="gm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#FF7A90"></stop>
                  <stop offset="1" stop-color="#F0325A"></stop>
                </linearGradient>
                <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#6BA2FF"></stop>
                  <stop offset="1" stop-color="#2560F2"></stop>
                </linearGradient>
                <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#2E2A4A"></stop>
                  <stop offset="1" stop-color="#0E0B1E"></stop>
                </linearGradient>
              </defs>
              <g class="bod">{me ? <Robot eye={this.eye} /> : <Monster eye={this.eye} />}</g>
            </svg>
          </button>
        </div>
        <p class="say" aria-live="polite" style="margin: 0">
          {s.say}
        </p>
        {Object.entries(WINDOWS).map(([name, Win]) =>
          s.windows[name] && s.windows[name].open ? <Win key={name} w={this.windowProps(name)} desk={this} state={s} /> : null,
        )}
        <div class={'lids ' + s.blink}>
          <i />
          <i />
        </div>
        {!me &&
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
      </div>
    );
  }
}
