// The "Do not open" folder: everything a browser gives away without being asked.
// Every line must be true for the visitor reading it. Nothing in the list is saved.
import { count } from './characters.js';

export const LOOKUP = 'https://get.geojs.io/v1/ip/geo.json';

export const secret = {
  title: 'Of course you did.',
  text: "It said do not open. That already tells me something about you. And as we know, context matters. So here's yours.",
  ask: 'Do my IP and location',
  asking: 'Asking around…',
  askNote: 'This asks GeoJS, an outside service, so it waits for your click.',
  failed: 'Something blocked it. A good ad blocker, probably. Nicely done.',
  endTitle: "And that's just metadata.",
  endText:
    'It knows your battery, not your business. Want AI that really knows you? Your files, your work, the way you like things done. And it asks first.',
  button: 'Meet dangerOS Studios',
  forget: 'Forget all of this',
  promise: 'This list is never saved. Our chat is, on your device, for 48 hours.',
};

function browser(ua) {
  const name = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox|FxiOS/.test(ua)
        ? 'Firefox'
        : /Chrome|CriOS/.test(ua)
          ? 'Chrome'
          : /Safari/.test(ua)
            ? 'Safari'
            : 'A browser';
  const on = /iPhone/.test(ua)
    ? 'an iPhone'
    : /iPad/.test(ua)
      ? 'an iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /Mac/.test(ua)
          ? 'a Mac'
          : /Windows/.test(ua)
            ? 'Windows'
            : /Linux|CrOS/.test(ua)
              ? 'Linux'
              : 'something mysterious';
  return name + ' on ' + on;
}

const say = (seconds) =>
  seconds < 60 ? seconds + (seconds === 1 ? ' second' : ' seconds') : Math.floor(seconds / 60) + ' min ' + (seconds % 60) + ' sec';

// Each row: [label, what we know, a comment on it]
export function dossier({ stats, heldOut, times, battery, net }) {
  const rows = [
    [
      'Willpower',
      times > 1 ? 'Opened ' + times + ' times' : 'Lasted ' + say(heldOut),
      times > 1 ? 'It has not changed. You have not either.' : heldOut < 20 ? 'Barely tried.' : heldOut < 90 ? 'Respectable.' : 'So close.',
    ],
    ['Time here', stats.time, 'Still counting.'],
    stats.phone
      ? ['Thumb work', count(stats.taps, 'tap', 'taps'), stats.taps === 1 ? 'I felt it.' : 'I felt every one.']
      : [
          'Mouse travel',
          count(stats.feet, 'foot', 'feet'),
          stats.feet < 30 ? 'Warming up.' : stats.feet < 150 ? 'That is a walk to the fridge.' : 'It has earned a rest.',
        ],
    stats.phone ? null : ['Clicks', String(stats.taps), stats.taps < 10 ? 'Careful. I like it.' : 'You press things. Clearly.'],
    ['Using', browser(navigator.userAgent), 'No judgment.'],
    [
      'Screen',
      window.screen.width + ' by ' + window.screen.height,
      window.innerWidth < window.screen.width * 0.9 && !stats.phone ? 'And I do not have all of it. Who else is there?' : 'All mine.',
    ],
    [
      'Your clock',
      stats.clock + ', ' + Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' ') + ' time',
      stats.late ? 'Go home.' : 'Working hard, I see.',
    ],
  ];
  try {
    rows.push(['Speaks', new Intl.DisplayNames(['en'], { type: 'language' }).of(navigator.language), 'Your browser told me.']);
  } catch (e) {
    // older browsers cannot name the language
  }
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) rows.push(['Prefers', 'Dark mode', 'You will like my other account.']);
  if (battery)
    rows.push([
      'Battery',
      battery.level + '%' + (battery.charging ? ', plugged in' : ''),
      battery.level < 25 && !battery.charging ? 'Go. I will wait.' : 'Plenty of time to hire me.',
    ]);
  if (net && net.ip) {
    const found = [['IP address', net.ip, 'Every site you visit sees this one.']];
    const place = [net.city, net.region, net.country].filter((p, i, all) => p && all.indexOf(p) === i).join(', ');
    if (place) found.push(['Roughly in', place, 'If that is wrong, blame your internet provider.']);
    if (net.organization_name) found.push(['Internet by', net.organization_name, 'They know much more than I do.']);
    rows.unshift(...found); // on top, where the visitor is looking
  }
  return rows.filter(Boolean);
}
