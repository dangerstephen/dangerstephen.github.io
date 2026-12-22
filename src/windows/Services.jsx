import { h } from 'preact';
import { Window } from './Window.jsx';
import { services } from '../content/dangeros.js';

const Fang = ({ width, color }) => (
  <svg aria-hidden="true" width={width} height={width * 1.18} viewBox="0 0 22 26" style="flex: none">
    <path d="M1 1 H21 L11 25 Z" fill={color} />
  </svg>
);

const Details = ({ service, desk }) => [
  <p style="margin: 0; font-size: 21px; line-height: 1.35">{service.line}</p>,
  <div style="display: flex; flex-direction: column; gap: 9px">
    {service.points.map((point) => (
      <p style="margin: 0; display: flex; gap: 11px; align-items: baseline">
        <Fang width={12} color="#D3264C" />
        {point}
      </p>
    ))}
  </div>,
  <div style="display: flex; align-items: center; gap: 4px" role="img" aria-label={`Danger level ${service.danger} of 5`}>
    <span style="margin-right: 8px; font-weight: 600">Danger level</span>
    {[1, 2, 3, 4, 5].map((n) => (
      <Fang width={22} color={n <= service.danger ? '#FF4D6D' : 'rgba(150,140,175,.35)'} />
    ))}
  </div>,
  <button class="pill dark" onClick={() => desk.askAbout(service)} style="align-self: flex-start">
    {service.name === 'Downloads' ? "Tell me when they're ready" : 'Ask about this'}
  </button>,
];

// Computers: list on the left, details on the right. Phones: details open under each name.
export const Services = ({ w, desk, state }) => {
  const picked = services[Math.max(0, state.service)];
  return (
    <Window name="services" title="services" w={w} height={600} full>
      <div class="svc" style="flex: 1; min-height: 0; display: flex">
        <div
          class="svl"
          style="width: 290px; flex: none; box-sizing: border-box; background: var(--fill); border-right: 1px solid var(--line); padding: 14px; overflow: auto; display: flex; flex-direction: column; gap: 4px"
        >
          {services.map((s, i) => {
            const on = state.service === i;
            return (
              <div>
                <button
                  class={on ? 'sv on' : 'sv'}
                  aria-expanded={on}
                  onClick={() => desk.setState({ service: state.phone && on ? -1 : i })}
                >
                  <strong style="display: block; font-size: 20px; font-weight: 600; line-height: 1.2">{s.name}</strong>
                  <span class="svf">{s.who}</span>
                </button>
                {state.phone && on && (
                  <div style="padding: 12px 14px 20px; display: flex; flex-direction: column; gap: 16px">
                    <Details service={s} desk={desk} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div
          class="svd"
          style="flex: 1; min-width: 0; padding: 34px 38px; overflow: auto; display: flex; flex-direction: column; gap: 22px"
        >
          <h2 style="margin: 0; font-size: 54px; line-height: 0.95; letter-spacing: -0.045em">{picked.name}</h2>
          <Details service={picked} desk={desk} />
        </div>
      </div>
    </Window>
  );
};
