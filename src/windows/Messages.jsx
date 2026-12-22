import { h } from 'preact';
import { Lights } from './Window.jsx';
import { MonsterMark } from '../characters/Marks.jsx';
import { chips } from '../content/chat.js';
import { stephen } from '../content/stephen.js';
import { PHOTO } from '../site.js';

const cut = 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis';
const round = (size) => `width: ${size}px; height: ${size}px; border-radius: 50%; flex: none; display: grid; place-items: center`;

const Photo = ({ size, alt = '' }) => (
  <img
    src={PHOTO}
    alt={alt}
    width={size}
    height={size}
    draggable={false}
    style="border-radius: 50%; object-fit: cover; flex: none; background: #D7E4FF"
  />
);
const MonsterFace = ({ size }) => (
  <span style={round(size) + '; background: #1B1036'}>
    <MonsterMark size={size * 0.52} />
  </span>
);

const Row = ({ face, name, last }) => [
  face,
  <span style="min-width: 0; line-height: 1.25">
    <strong style="display: block; font-size: 16px">{name}</strong>
    <span style={'display: block; font-size: 14px; color: var(--dim); ' + cut}>{last}</span>
  </span>,
];

const lastText = (log, fallback) => (log.filter((m) => m.t).slice(-1)[0] || { t: fallback }).t;

// One bubble or card, with its tail, reaction and "Read" line worked out from its neighbors.
const Message = ({ m, prev, next, isLastMine, typing, desk }) => {
  if (m.t) {
    const tail = !next || !!next.me !== !!m.me || !next.t;
    const gap = (prev && !!prev.me !== !!m.me) || m.react;
    return [
      <div class={['msg', m.me ? 'mine' : 'them', tail && 'tail', gap && 'gap'].filter(Boolean).join(' ')}>
        {m.t}
        {m.react && <span class="tap">{m.react}</span>}
      </div>,
      isLastMine && (
        <p style="margin: 2px 4px 4px; align-self: flex-end; font-size: 13px; color: var(--dim)">
          {typing || next ? 'Read ' + m.at : 'Delivered'}
        </p>
      ),
    ];
  }
  if (m.studio)
    return (
      <button class="card gap" onClick={desk.flip}>
        <span style="display: grid; place-items: center; height: 128px; background: #1B1036">
          <MonsterMark size={72} />
        </span>
        <span style="display: block; padding: 10px 15px 12px">
          <strong style="display: block; font-weight: 600">dangerOS Studios</strong>
          <span style="font-size: 14px; color: var(--dim)">Open</span>
        </span>
      </button>
    );
  return (
    <button class="card gap" onClick={() => (m.email ? desk.email(m.email) : desk.open(m.open))}>
      <span style="display: flex; align-items: center; gap: 12px; padding: 13px 15px">
        <svg aria-hidden="true" width="34" height="42" viewBox="0 0 34 42">
          <path d="M3 1 H22 L32 11 V41 H3 Z" fill="#fff" stroke="#8A8A94" stroke-width="1.5" />
          <path d="M9 18 H26 M9 25 H26 M9 32 H19" stroke="#0A6FEA" stroke-width="2.5" stroke-linecap="round" />
        </svg>
        <span>
          <strong style="display: block; font-weight: 600">{m.email ? m.email.title : m.title}</strong>
          <span style="font-size: 14px; color: var(--dim)">Open</span>
        </span>
      </span>
    </button>
  );
};

export const Messages = ({ w, desk, state }) => {
  const { who, logs, typing } = state;
  const me = who === 'me';
  const log = logs[who];
  const lastMine = log.map((m) => !!m.me).lastIndexOf(true);
  const suggestions = log.length && !typing ? chips[who][state.step[who]] || [] : [];
  return (
    <section
      data-w="msgs"
      tabindex="-1"
      class={'win full im' + (w.max ? ' max' : '')}
      aria-label="Messages"
      onPointerDown={w.raise}
      style={`left: ${w.x}px; top: ${w.y}px; z-index: ${w.z}; width: ${w.width}px; height: ${me ? 700 : 650}px`}
    >
      <div
        class="side"
        style="width: 262px; flex: none; box-sizing: border-box; background: var(--side); border-right: 1px solid var(--line); padding: 0 10px"
      >
        <div
          onPointerDown={w.grab}
          style="cursor: grab; touch-action: none; user-select: none; padding: 48px 10px 10px; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; position: relative"
        >
          <Lights w={w} style="top: 17px; left: 8px" />
          Messages
        </div>
        <button class={me ? 'row sel' : 'row'} onClick={() => desk.show('me')}>
          <Row face={<Photo size={44} />} name="Stephen" last={lastText(logs.me, 'Oh, hi! 👋🏼')} />
        </button>
        <button class={me ? 'row' : 'row sel'} onClick={() => desk.show('os')}>
          <Row face={<MonsterFace size={44} />} name="the monster" last={lastText(logs.os, 'i can see you.')} />
        </button>
        <div class="row">
          <Row
            face={<span style={round(44) + '; background: #BDBDC7; color: #111114; font-weight: 700'}>YB</span>}
            name="Your busywork"
            last="was eaten."
          />
        </div>
      </div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column">
        <div
          onPointerDown={w.grab}
          style="position: relative; cursor: grab; touch-action: none; user-select: none; display: flex; flex-direction: column; align-items: center; padding: 11px 50px 9px; border-bottom: 1px solid var(--line); text-align: center"
        >
          {me ? <Photo size={54} alt="Stephen" /> : <MonsterFace size={54} />}
          <h1 style="margin: 5px 0 0; font-size: 16px; line-height: 1.2; font-weight: 600">{me ? stephen.name : 'the monster'}</h1>
          <p style="margin: 1px 0 0; font-size: 14px; color: var(--dim)">{me ? stephen.role : 'always watching. in a nice way.'}</p>
          <button class="back phonly" aria-label="Back to home" onClick={w.close}>
            <svg aria-hidden="true" width="14" height="24" viewBox="0 0 14 24">
              <path
                d="M12 2 L2 12 L12 22"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
        <div
          ref={desk.scroll}
          role="log"
          style="flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 12px 20px 8px; display: flex; flex-direction: column; gap: 3px"
        >
          <p style="margin: 0 0 6px; text-align: center; font-size: 13px; color: var(--dim)">
            <strong style="font-weight: 600">Today</strong> {state.began}
          </p>
          {log.map((m, i) => (
            <Message key={i} m={m} prev={log[i - 1]} next={log[i + 1]} isLastMine={i === lastMine} typing={typing} desk={desk} />
          ))}
          {typing && (
            <div class="msg them dots tail gap" aria-label="typing">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 7px; padding: 4px 16px 10px">
          {suggestions.map((text) => (
            <button class="sug" onClick={() => desk.answer(text)} style="font-size: 15px">
              {text}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            desk.answer(state.draft);
          }}
          style="position: relative; padding: 0 16px 16px"
        >
          <input
            aria-label="Message"
            autocomplete="off"
            placeholder={state.step[who] === 'name' ? 'Your name' : 'Message'}
            value={state.draft}
            onInput={(e) => desk.setState({ draft: e.target.value })}
            style="font: inherit; font-size: 17px; width: 100%; height: 42px; box-sizing: border-box; border: 1px solid var(--line); border-radius: 21px; padding: 0 48px 0 17px; color: var(--ink); background: var(--bg)"
          />
          <button
            aria-label="Send"
            type="submit"
            style="position: absolute; right: 21px; top: 5px; width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--mine); color: #fff; font-size: 19px; line-height: 1; font-weight: 700"
          >
            ↑
          </button>
        </form>
      </div>
    </section>
  );
};
