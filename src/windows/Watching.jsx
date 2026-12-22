import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { watching, notices } from '../content/characters.js';
import { file, rows, readGuess, score, scoreText, soFar } from '../content/file.js';
import { services } from '../content/dangeros.js';
import { Beast } from '../characters/Beasts.jsx';

// The monster guesses, you say if it is right. On phones a small monster sits in the card, on computers the big one is next to it.
const Guess = ({ desk, state, stats }) => {
  const { id, done, of, reply, right, over } = state.guess;
  const asked = Object.keys(done).length;
  const hits = Object.values(done).filter(Boolean).length;
  const me = services[0]; // the main monster
  const now = !over && id && readGuess(id, stats);
  return (
    <div class={['guess', reply && (right ? 'hit' : 'miss')].filter(Boolean).join(' ')} aria-live="polite">
      <p class="small">{over ? 'my guesses' : `guess ${asked + (reply ? 0 : 1)} of ${of}`}</p>
      {over && (
        <div key="over" class="guess-text">
          <h2>{score(hits, asked)}</h2>
          <p>{scoreText}</p>
        </div>
      )}
      {now && (
        <div key={id + reply} class="guess-text">
          <h2>{!reply ? now.say : state.phone ? reply : soFar(right, hits, asked)[0]}</h2>
          <p>{reply ? soFar(right, hits, asked)[1] : now.why}</p>
        </div>
      )}
      <div class="row">
        {over ? (
          [
            <button class="btn main" onClick={() => desk.open('services')}>
              {file.button}
            </button>,
            desk.canGuess() && (
              <button class="btn" onClick={desk.guessMore}>
                {file.more}
              </button>
            ),
          ]
        ) : (
          <span class="row" inert={!!reply}>
            <button class="btn main" onClick={() => desk.answerGuess(true)}>
              {file.yes}
            </button>
            <button class="btn" onClick={() => desk.answerGuess(false)}>
              {file.no}
            </button>
          </span>
        )}
      </div>
      {state.phone && <Beast kind={me.beast} fangs={me.danger} tone={me.tone} id="file-" />}
    </div>
  );
};

const Row = ({ row: [label, value, comment, look], desk, net }) => (
  <div>
    <dt>{label}</dt>
    <dd>
      <strong>{value}</strong> <span>{net === 'failed' && look ? file.lookFailed : comment}</span>
      {look && net !== 'failed' && (
        <span class="look-up">
          <button class="chip" onClick={desk.lookUp} disabled={net === 'asking'}>
            {net === 'asking' ? file.looking : file.look}
          </button>
          <span>{file.lookNote}</span>
        </span>
      )}
    </dd>
  </div>
);

// dangerOS: the whole file. It opens on a guess, and everything the monster knows is below it.
const File = ({ w, desk, state }) => {
  const stats = desk.stats();
  return (
    <Window name="watch" title={file.title} action={{ title: file.wipe, go: desk.forget }} w={w} height={366} kind="os-file">
      <Page>
        <Guess desk={desk} state={state} stats={stats} />
        {rows(stats, state).map((group) => (
          <div>
            <h3 class="t3">{group.title}</h3>
            <dl class="dossier">
              {group.rows.map((row) => (
                <Row key={row[0]} row={row} desk={desk} net={state.net} />
              ))}
            </dl>
          </div>
        ))}
        <div class="punch">
          <h3 class="t3">{file.endTitle}</h3>
          <p>{file.endText}</p>
          <div class="row under">
            <button class="btn main" onClick={() => desk.open('services')}>
              {file.button}
            </button>
            <button class="btn" onClick={desk.forget}>
              {file.wipe}
            </button>
          </div>
          <p class="small">{file.promise}</p>
        </div>
      </Page>
    </Window>
  );
};

// Stephen: the robot's small list, an easter egg. Nothing in either one is ever sent, and only the chats are kept: see memory.js
const List = ({ w, desk }) => (
  <Window name="watch" title={watching.title} w={w}>
    <Page>
      <ul class="facts">
        {notices(desk.stats()).map((text) => (
          <li>{text}</li>
        ))}
      </ul>
      <p>
        <strong>{watching.bold}</strong> {watching.text}
      </p>
      <div class="row">
        <button class="btn" onClick={desk.forget}>
          {file.wipe}
        </button>
      </div>
    </Page>
  </Window>
);

export const Watching = (props) => (props.state.who === 'me' ? <List {...props} /> : <File {...props} />);
