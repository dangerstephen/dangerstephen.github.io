import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { BASE } from '../site.js';
import { stephen, experience } from '../content/stephen.js';

export const Experience = ({ w, desk }) => (
  <Window name="resume" title="experience" w={w} height={720} full>
    <Page>
      <div>
        <h2 style="margin: 0; font-size: 36px; line-height: 1.05; letter-spacing: -0.03em">{stephen.name}</h2>
        <p style="margin: 6px 0 0; font-size: 19px">{experience.line}</p>
      </div>
      {experience.jobs.map((job) => (
        <div>
          <h3 style="margin: 0; font-size: 21px; line-height: 1.2">{job.company}</h3>
          {job.detail && <p style="margin: 1px 0 0; color: var(--dim)">{job.detail}</p>}
          <p style="margin: 5px 0 0">{job.text}</p>
        </div>
      ))}
      <div style="display: flex; flex-wrap: wrap; gap: 10px">
        <a class="pill dark" href={BASE + 'resume.pdf'} target="_blank" rel="noopener">
          Get my resume
        </a>
        <button class="pill" onClick={desk.sayHi}>
          Say hi
        </button>
      </div>
    </Page>
  </Window>
);
