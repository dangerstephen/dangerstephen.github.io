import { h, Component } from 'preact';
import { frame, Lights, CloseButton } from './Window.jsx';
import { Avatar } from '../characters/Avatar.jsx';
import { MonsterMark } from '../characters/Marks.jsx';
import { AppIcon, Sign } from '../ui/Icons.jsx';
import { hug } from '../ui/hug.js';
import { clock, dayOf } from '../time.js';
import { chips } from '../content/chat.js';
import { stephen } from '../content/stephen.js';

// Pressing a button should not put the keyboard away: things would move before the press lands.
export const keepFocus = (e) => e.preventDefault();

const MonsterFace = ({ size }) => (
  <span class="dot-face" style={`width: ${size}px; height: ${size}px`}>
    <MonsterMark size={size * 0.5} />
  </span>
);

const Person = ({ face, name, last }) => [
  face,
  <span>
    <strong>{name}</strong>
    <span>{last}</span>
  </span>,
];

const lastText = (log, fallback) => (log.filter((m) => m.t).slice(-1)[0] || { t: fallback }).t;

// A new time goes above a message when it comes more than an hour after the one before it.
const HOUR = 3600000;
const apart = (a, b) => !!a && !!b && b.at - a.at > HOUR;
const isNew = (m) => Date.now() - m.at < 1200; // older ones were here when the chat opened, so they do not bounce in

const Stamp = ({ at }) => (
  <p class="log-day">
    <strong>{dayOf(at)}</strong> {clock(at)}
  </p>
);

// Wipes the chat. The first tap asks, the second one does it, so nobody loses a chat by accident.
class StartOver extends Component {
  tap = () => {
    clearTimeout(this.wait);
    const sure = !this.state.sure;
    this.setState({ sure });
    if (sure) this.wait = setTimeout(() => this.setState({ sure: false }), 4000);
    else this.props.go();
  };

  componentWillUnmount() {
    clearTimeout(this.wait);
  }

  render(_, { sure }) {
    return (
      <button
        class={sure ? 'again sure' : 'again'}
        title="Start over"
        aria-label={sure ? 'Start over? Press again to wipe this chat' : 'Start over'}
        onClick={this.tap}
      >
        <Sign name="again" size={18} width={2} />
        <span>Start over?</span>
      </button>
    );
  }
}

// Which dock icon a card shows.
const PICTURES = { about: 'about', resume: 'work', projects: 'projects', services: 'services', demo: 'demo', watch: 'eye' };

const Card = ({ m, desk, who }) => (
  <button
    class={isNew(m) ? 'card gap new' : 'card gap'}
    onClick={() => (m.email ? desk.email(m.email) : m.studio ? desk.flip() : desk.open(m.open, { task: m.task, beside: true }))}
  >
    {m.studio && (
      <span class="card-art">
        <MonsterMark size={66} />
      </span>
    )}
    <span class="card-text">
      {!m.studio && (
        <span class="app">
          <AppIcon name={m.email ? (who === 'me' ? 'messages' : 'growl') : PICTURES[m.open]} />
        </span>
      )}
      <span>
        <strong>{m.studio ? 'dangerOS Studios' : m.email ? m.email.title : m.title}</strong>
        <span class="small">{m.email ? 'Opens your email' : m.studio ? 'Switch sites' : 'Open'}</span>
      </span>
      <Sign name="next" size={16} width={2.4} />
    </span>
  </button>
);

// One bubble or card, with its time, tail, reaction and "Read" line worked out from its neighbors.
const Message = ({ m, prev, next, isLastMine, typing, desk, who }) => {
  const stamp = (!prev || apart(prev, m)) && <Stamp at={m.at} />;
  if (!m.t) return [stamp, <Card m={m} desk={desk} who={who} />];
  const tail = !next || !!next.me !== !!m.me || !next.t || apart(m, next);
  const gap = (prev && (!!prev.me !== !!m.me || !prev.t)) || m.react;
  const day = dayOf(m.at);
  return [
    stamp,
    <div ref={hug} class={['msg', m.me ? 'mine' : 'them', tail && 'tail', gap && 'gap', isNew(m) && 'new'].filter(Boolean).join(' ')}>
      {m.t}
      {m.react && <span class="react">{m.react}</span>}
    </div>,
    isLastMine && <p class="log-read">{typing || next ? 'Read ' + (day === 'Today' ? clock(m.at) : day) : 'Delivered'}</p>,
  ];
};

export const Messages = ({ w, desk, state }) => {
  const { who, logs, typing, wiping } = state;
  const me = who === 'me';
  const log = logs[who];
  const step = state.step[who];
  const lastMine = log.map((m) => !!m.me).lastIndexOf(true);
  const busy = desk.coming.length > 0; // still answering
  const asks = log.length && !busy ? chips(who, step, desk.minds[who]) || [] : [];
  const ready = !!state.draft.trim();
  const shape = frame('msgs', w, me ? 700 : 660);
  return (
    <section {...shape} class={shape.class + ' im'} aria-label="Messages">
      {!w.phone && (
        <div class="side">
          <div class="side-top" onPointerDown={w.grab} onDblClick={w.zoomed}>
            <Lights w={w} />
            Messages
          </div>
          <button class={me ? 'who sel' : 'who'} onClick={() => desk.show('me')}>
            <Person face={<Avatar size={44} />} name="Stephen" last={lastText(logs.me, 'Oh, hi! 👋🏼')} />
          </button>
          <button class={me ? 'who' : 'who sel'} onClick={() => desk.show('os')}>
            <Person face={<MonsterFace size={44} />} name="the monster" last={lastText(logs.os, 'i can see you.')} />
          </button>
          <div class="who">
            <Person
              face={
                <span class="dot-face plain" style="width: 44px; height: 44px">
                  YB
                </span>
              }
              name="Your busywork"
              last="was eaten."
            />
          </div>
        </div>
      )}
      <div class="talk">
        <div class="talk-top" onPointerDown={w.grab} onDblClick={w.phone ? undefined : w.zoomed}>
          {me ? <Avatar size={w.phone ? 48 : 56} busy={busy} alt="Cartoon of Stephen" /> : <MonsterFace size={w.phone ? 48 : 56} />}
          <h1>{me ? stephen.name : 'the monster'}</h1>
          <p class="small">{me ? stephen.role : 'always watching. in a nice way.'}</p>
          {lastMine >= 0 && <StartOver key={who} go={desk.startOver} />}
          <CloseButton w={w} />
        </div>
        <div ref={desk.scroll} class={wiping ? 'log wiping' : 'log'} role="log">
          <p class="log-keep">This chat stays on your device for 48 hours</p>
          {!log.length && <Stamp at={state.began} />}
          {log.map((m, i) => (
            <Message
              key={who + i}
              m={m}
              prev={log[i - 1]}
              next={log[i + 1]}
              isLastMine={i === lastMine}
              typing={typing}
              desk={desk}
              who={who}
            />
          ))}
          {typing && (
            <div class="msg them dots tail gap new" aria-label="typing">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
        <div class="asks">
          {asks.map((text, i) => (
            <button
              key={text}
              class="chip"
              onMouseDown={keepFocus}
              onClick={() => desk.answer(text)}
              style={`animation-delay: ${i * 0.05}s`}
            >
              {text}
            </button>
          ))}
        </div>
        <form
          class="compose"
          onSubmit={(e) => {
            e.preventDefault();
            desk.answer(state.draft);
          }}
        >
          <input
            aria-label="Message"
            autocomplete="off"
            enterkeyhint="send"
            placeholder={step === 'name' ? 'Your name' : 'Message'}
            value={state.draft}
            onInput={(e) => desk.setState({ draft: e.target.value })}
          />
          <button class={ready ? '' : 'empty'} aria-label="Send" type="submit" onMouseDown={keepFocus}>
            <Sign name="up" size={18} width={2.6} />
          </button>
        </form>
      </div>
    </section>
  );
};
