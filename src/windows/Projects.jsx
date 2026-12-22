import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { MonsterMark } from '../characters/Marks.jsx';
import { projects } from '../content/stephen.js';

export const Projects = ({ w, desk }) => (
  <Window name="projects" title="things i made" label="things I made" w={w} height={620} full>
    <Page>
      <h2 style="margin: 0; font-size: 38px; line-height: 1; letter-spacing: -0.035em">{projects.title}</h2>
      <button
        onClick={desk.flip}
        style="border: 0; border-radius: 18px; background: #1B1036; color: #fff; padding: 18px 20px; display: flex; gap: 18px; align-items: center; text-align: left"
      >
        <MonsterMark size={50} />
        <span>
          <strong style="display: block; font-size: 21px">dangerOS Studios</strong>
          {projects.studio}
        </span>
      </button>
      {projects.list.map((p) => (
        <div>
          <h3 style="margin: 0; font-size: 21px; line-height: 1.2">{p.title}</h3>
          <p style="margin: 5px 0 0">{p.text}</p>
        </div>
      ))}
    </Page>
  </Window>
);
