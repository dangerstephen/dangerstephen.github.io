import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { TwoFaces } from '../characters/Avatar.jsx';
import { about, links } from '../content/stephen.js';

export const About = ({ w, desk, state }) => (
  <Window name="about" title="About me" w={w} height={700}>
    <Page>
      <div class="about-top">
        <h2 class="t1">{about.title}</h2>
        <TwoFaces size={state.phone ? 108 : 124} real={state.real} onFlip={() => desk.setState({ real: !state.real })} />
      </div>
      {about.intro.map((text, i) => (
        <p class={i ? '' : 'lead'}>{text}</p>
      ))}
      {about.sections.map((s) => (
        <div>
          <h3 class="t3">{s.title}</h3>
          <p class="under">{s.text}</p>
        </div>
      ))}
      <div class="row under">
        <button class="btn main" onClick={desk.sayHi}>
          Say hi
        </button>
        <button class="btn" onClick={() => desk.open('resume')}>
          Where I've worked
        </button>
      </div>
      <div class="row">
        {links.map((l) => (
          <a class="chip" href={l.url} target="_blank" rel="noopener">
            {l.title}
          </a>
        ))}
      </div>
    </Page>
  </Window>
);
