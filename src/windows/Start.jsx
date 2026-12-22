import { h } from 'preact';
import { Window, Page } from './Window.jsx';
import { Feed } from '../ui/Feed.jsx';
import { Sign } from '../ui/Icons.jsx';
import { landing, services, demo } from '../content/dangeros.js';

// The dangerOS landing window, on computers. Phones show the same thing without a window: see ui/Home.jsx.
export const Start = ({ w, desk, state }) => (
  <Window name="start" title="dangerOS Studios" w={w}>
    <Page>
      <h1 class="hero">
        Become{' '}
        <span class="wm">
          danger<span>OS</span>.
        </span>
      </h1>
      <p class="lead">{landing.text}</p>
      <Feed desk={desk} state={state} />
      {/* small laptops have no room for files to drag, so they click these */}
      {state.small && (
        <div class="row tight">
          {demo.tasks.slice(0, 3).map((task) => (
            <button class="chip" onClick={(e) => desk.feed(task, e.currentTarget)}>
              {task}
            </button>
          ))}
        </div>
      )}
      <div class="offers">
        <p class="small">What we build</p>
        <div class="row tight">
          {services.map((s, i) => (
            <button class="chip" onClick={() => desk.openService(i)}>
              {s.name}
              <Sign name="next" size={12} width={2.6} />
            </button>
          ))}
        </div>
      </div>
      <button class="more" onClick={desk.explain}>
        Wait, is it watching me?
      </button>
    </Page>
  </Window>
);
