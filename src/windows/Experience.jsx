import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { BASE } from '../site.js';
import { stephen, experience } from '../content/stephen.js';

export const Experience = ({ w, desk }) => (
  <Window name="resume" title="Experience" w={w} height={720}>
    <Page>
      <div>
        <h2 class="t1">{stephen.name}</h2>
        <p class="lead under">{experience.line}</p>
      </div>
      <div class="row">
        <a class="btn main" href={BASE + 'resume/'} target="_blank" rel="noopener">
          Get my resume
        </a>
        <button class="btn" onClick={desk.sayHi}>
          Say hi
        </button>
      </div>
      <ul class="jobs under">
        {experience.jobs.map((job) => (
          <li>
            <div class="job-top">
              <h3 class="t3">{job.company}</h3>
              {job.when && <span class="small">{job.when}</span>}
            </div>
            {job.role && <p class="dim">{job.role}</p>}
            <p>{job.text}</p>
          </li>
        ))}
      </ul>
    </Page>
  </Window>
);
