import { h } from 'preact';
import { Window } from './Window.jsx';
import { Beast } from '../characters/Beasts.jsx';
import { Sign } from '../ui/Icons.jsx';
import { services, servicesHint, dangerHint } from '../content/dangeros.js';

const Fang = ({ size, class: name }) => (
  <svg class={name} aria-hidden="true" width={size} height={size * 1.2} viewBox="0 0 20 24">
    <path d="M2.500 2.500 H17.500 L10 21 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
  </svg>
);

const Tile = ({ service, on, phone, pick }) => (
  <button class={on ? 'tile on' : 'tile'} style={`--tone: ${service.tone[1]}`} aria-pressed={phone ? undefined : on} onClick={pick}>
    <span class="tile-name">{service.name}</span>
    <span class="tile-who">{service.who}</span>
    <span class="tile-go">
      <Sign name={phone || on ? 'next' : 'plus'} size={13} width={2.8} />
    </span>
    <Beast kind={service.beast} fangs={service.danger} tone={service.tone} />
  </button>
);

const Details = ({ service, desk }) => (
  <div class="svc-more" style={`--tone: ${service.tone[1]}`}>
    <div class="svc-hero">
      <h2 class="t1">{service.name}</h2>
      <p>{service.who}</p>
      <Beast key={service.name} kind={service.beast} fangs={service.danger} tone={service.tone} id="big-" />
    </div>
    <div class="svc-body">
      <p class="lead">{service.line}</p>
      <ul class="points">
        {service.points.map((point) => (
          <li>
            <Fang size={10} />
            {point}
          </li>
        ))}
      </ul>
      <div class="danger">
        <strong>Danger level</strong>
        <span class="fangs" role="img" aria-label={`${service.danger} of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Fang size={17} class={n <= service.danger ? '' : 'no'} />
          ))}
        </span>
        <span class="small">{dangerHint}</span>
      </div>
    </div>
    <div class="svc-ask">
      <button class="btn main" onClick={() => desk.askAbout(service)}>
        {service.ask || 'Ask about this'}
      </button>
    </div>
  </div>
);

export const Services = ({ w, desk, state }) => {
  const deep = state.phone && state.deep;
  return (
    <Window name="services" title={deep ? '' : 'Services'} back={deep && { title: 'Services', go: desk.leaveService }} w={w} height={640}>
      <div class={deep ? 'svc deep' : 'svc'}>
        <div class="tiles" inert={deep}>
          {state.phone && <p class="tiles-top small">{servicesHint}</p>}
          {services.map((s, i) => (
            <Tile service={s} phone={state.phone} on={!state.phone && state.service === i} pick={() => desk.openService(i)} />
          ))}
        </div>
        <Details service={services[state.service]} desk={desk} />
      </div>
    </Window>
  );
};
