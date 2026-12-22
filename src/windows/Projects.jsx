import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { MonsterMark } from '../characters/Marks.jsx';
import { Sign } from '../ui/Icons.jsx';
import { projects } from '../content/stephen.js';

export const Projects = ({ w, desk }) => (
  <Window name="projects" title="Things I made" w={w} height={620}>
    <Page>
      <h2 class="t1">{projects.title}</h2>
      <button class="studio" onClick={desk.flip}>
        <MonsterMark size={46} />
        <span>
          <strong class="t3">dangerOS Studios</strong>
          <br />
          {projects.studio}
        </span>
        <Sign name="next" />
      </button>
      <ul class="made under">
        {projects.list.map((p) => (
          <li>
            <h3 class="t3">{p.title}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ul>
    </Page>
  </Window>
);
