import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { TwoFaces } from '../characters/Avatar.jsx';
import { about, links } from '../content/stephen.js';

export const About = ({ w, desk, state }) => (
  <Window name="about" title="about me" w={w} height={700} full>
    <Page>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 18px; padding-top: 10px">
        <h2 style="margin: 0; font-size: 42px; line-height: 1; letter-spacing: -0.035em">{about.title}</h2>
        <TwoFaces size={124} real={state.real} onFlip={() => desk.setState({ real: !state.real })} />
      </div>
      {about.intro.map((text) => (
        <p style="margin: 0; font-size: 19px">{text}</p>
      ))}
      {about.sections.map((s) => (
        <div>
          <h3 style="margin: 0; font-size: 21px">{s.title}</h3>
          <p style="margin: 5px 0 0">{s.text}</p>
        </div>
      ))}
      <div style="display: flex; flex-wrap: wrap; gap: 10px">
        <button class="pill dark" onClick={desk.sayHi}>
          Say hi
        </button>
        <button class="pill" onClick={() => desk.open('resume')}>
          Where I've worked
        </button>
      </div>
      <p style="margin: 0; display: flex; gap: 18px">
        {links.map((l) => (
          <a class="lk" href={l.url} target="_blank" rel="noopener">
            {l.title}
          </a>
        ))}
      </p>
    </Page>
  </Window>
);
