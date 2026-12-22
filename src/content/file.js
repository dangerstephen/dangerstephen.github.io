// "What it knows": the file dangerOS keeps on whoever is visiting. First it guesses, then it shows everything it has.
// It is the point of the studio in one window: pay attention, show what you know, forget when asked.
// Every row must be true for the visitor reading it, and nothing in here leaves their device. The monster is talking, so lowercase.
import { count, times } from './characters.js';
import { browser } from './context.js';
import { kindOf } from './tasks.js';

export const file = {
  title: 'What it knows',
  yes: 'yep',
  no: 'nope',
  wipe: 'Forget me',
  // rows that offer something
  look: 'look closer',
  looking: 'looking…',
  lookNote: 'this asks an outside service, GeoJS',
  lookFailed: 'something blocked it. good for you.',
  // the point of all this
  endTitle: 'creepy? a little.',
  endText:
    "but this is how good AI should work. it pays attention so you don't have to repeat yourself, it shows you everything it knows, and it forgets when you ask.",
  button: 'See what we build',
  more: 'guess again',
  promise: 'none of this leaves your device. only our chat is saved, for 48 hours.',
};

// ------------------------------------------------------------------ guesses
// Simple rules, not AI. The first ones that fit are asked first, five at a time.
//   fits     when to ask it, from what we know: see stats() in desk.jsx
//   say      the guess        why   what gave it away: "because ..."
//   yes, no  what it says back
export const ROUND = 5;

const day = (s) => s.hour >= 9 && s.hour < 17 && !s.weekend;
const told = (s, words) => s.task && words.test(s.task.toLowerCase());
const hates = (s) => 'you told me about "' + s.task + '"';
const wants = {
  'Personal OS': 'a personal OS',
  Workshops: 'a workshop',
  'Your own LLM': 'your own private AI',
  Consulting: 'some help for your team',
  Downloads: 'the downloads',
  'Custom work': 'something custom',
};

export const guesses = [
  {
    id: 'bed',
    fits: (s) => s.phone && (s.hour >= 21 || s.hour < 5),
    say: "you're in bed right now.",
    why: (s) => "it's " + s.clock + " and you're on your phone",
    yes: 'i knew it. put me down soon.',
    no: 'the couch, then.',
  },
  {
    id: 'late',
    fits: (s) => !s.phone && (s.hour >= 20 || s.hour < 5),
    say: "you said you'd stop working an hour ago.",
    why: (s) => "it's " + s.clock + " and you're at a computer",
    yes: "close the laptop. i'll wait.",
    no: 'good. i was worried.',
  },
  {
    id: 'folder',
    fits: (s) => s.folder > 0,
    say: "you don't like being told what to do.",
    why: () => 'you opened a folder that says do not open',
    yes: 'me neither.',
    no: 'and yet, you opened it.',
  },
  {
    id: 'deleted',
    fits: (s) => s.deleted >= 6,
    say: 'you almost said something else.',
    why: (s) => 'you typed ' + count(s.deleted, 'letter', 'letters') + ' and then deleted them',
    yes: 'you can tell me.',
    no: 'sure. it was a typo.',
  },
  {
    id: 'wants',
    fits: (s) => s.looked && s.looked.seconds >= 8 && wants[s.looked.name],
    say: (s) => "you're thinking about " + wants[s.looked.name] + '.',
    why: (s) => 'you looked at it for ' + s.looked.seconds + ' seconds',
    yes: 'good taste. ask me about it.',
    no: 'just looking. got it.',
  },
  {
    id: 'inbox',
    fits: (s) => told(s, /mail|inbox/),
    say: 'you have more than 1,000 unread emails.',
    why: hates,
    yes: 'i could eat for weeks.',
    no: 'show-off.',
  },
  {
    id: 'report',
    fits: (s) => told(s, /report|status|update|deck|slides/),
    say: 'half the people who get it never read it.',
    why: hates,
    yes: 'then why are you still writing it?',
    no: 'good. then it matters.',
  },
  {
    id: 'meeting',
    fits: (s) => told(s, /meeting|agenda|standup/),
    say: "one of your meetings this week could've been an email.",
    why: hates,
    yes: "it's always at least one.",
    no: 'lucky.',
  },
  {
    id: 'dates',
    fits: (s) => told(s, /hinge|tinder|bumble|grindr|dating/),
    say: "you've rewritten your bio at least three times.",
    why: hates,
    yes: 'the second one was better.',
    no: 'confident. i like it.',
  },
  {
    id: 'putoff',
    fits: (s) => s.task && !told(s, /mail|inbox|report|status|update|deck|slides|meeting|agenda|standup|hinge|tinder|bumble|grindr|dating/),
    say: (s) => "you've been putting off " + s.task + ' all week.',
    why: () => 'you told me you hate it',
    yes: 'give it to me.',
    no: 'look at you.',
  },
  {
    id: 'meeting-now',
    fits: (s) => s.phone && day(s),
    say: "you're in a meeting right now.",
    why: (s) => "it's " + s.clock + ' on a ' + s.today + " and you're on your phone",
    yes: 'quick, look up and nod.',
    no: "then what's your excuse?",
  },
  {
    id: 'working',
    fits: (s) => !s.phone && day(s),
    say: "you're supposed to be working right now.",
    why: (s) => "it's " + s.clock + ' on a ' + s.today,
    yes: "i won't tell anyone.",
    no: 'lucky.',
  },
  {
    id: 'coffee',
    fits: (s) => s.hour >= 5 && s.hour < 9,
    say: "you haven't had your coffee yet.",
    why: (s) => "it's " + s.clock,
    yes: "go get it. i'll be here.",
    no: 'impressive.',
  },
  {
    id: 'lunch',
    fits: (s) => s.hour === 12,
    say: "you're eating right now.",
    why: (s) => "it's " + s.clock,
    yes: 'what are we having?',
    no: 'go eat something.',
  },
  {
    id: 'tv',
    fits: (s) => s.phone && s.hour >= 18 && s.hour < 21,
    say: "the TV is on, and you're not really watching it.",
    why: (s) => "it's " + s.clock + " and you're on your phone",
    yes: "what's on?",
    no: 'even better.',
  },
  {
    id: 'weekend',
    fits: (s) => s.weekend,
    say: "you told yourself you wouldn't work this weekend.",
    why: (s) => "it's " + s.today + " and you're on a work website",
    yes: "your secret's safe with me.",
    no: 'good. keep it that way.',
  },
  {
    id: 'linkedin',
    fits: (s) => s.from === 'LinkedIn',
    say: 'you already know stephen.',
    why: () => 'LinkedIn sent you here',
    yes: 'tell him i said hi.',
    no: 'you will.',
  },
  {
    id: 'left',
    fits: (s) => s.left > 0,
    say: 'you got a text while you were here.',
    why: (s) => 'you left for ' + count(s.away, 'second', 'seconds') + ' and came back',
    yes: 'who was it?',
    no: 'you just missed me.',
  },
  {
    id: 'buttons',
    fits: (s) => s.windows >= 5,
    say: 'you were the kid who pressed every button in the elevator.',
    why: (s) => "you've opened " + s.windows + ' windows',
    yes: 'i like that about you.',
    no: "hmm. i've been watching you, though.",
  },
  {
    id: 'stick',
    fits: (s) => s.tugs > 0 || s.pokes > 1,
    say: 'you were the kid who poked things with a stick.',
    why: (s) => (s.tugs ? 'you pulled my eye' : 'you poked my eye ' + times(s.pokes)),
    yes: 'you still are.',
    no: 'are you sure?',
  },
  {
    id: 'back',
    fits: (s) => s.back,
    say: 'you told somebody about me.',
    why: () => 'you came back',
    yes: 'what did you say?',
    no: 'you can. i like the attention.',
  },
  {
    id: 'cores',
    fits: (s) => !s.phone && navigator.hardwareConcurrency >= 8,
    say: 'your computer could run its own private AI.',
    why: () => 'it has at least 8 cores',
    yes: 'want help setting it up?',
    no: 'you might be surprised.',
  },
  {
    id: 'tabs',
    fits: () => true,
    say: 'you have way too many tabs open.',
    why: () => 'everybody does',
    yes: 'close one. not this one.',
    no: "i don't believe you.",
  },
  {
    id: 'waiting',
    fits: () => true,
    say: "there's something you should be doing instead of this.",
    why: () => 'there always is',
    yes: "it'll keep for five minutes.",
    no: 'must be nice.',
  },
  {
    id: 'cup',
    fits: () => true,
    say: "there's a cup of something next to you.",
    why: () => 'there usually is',
    yes: 'is it still warm?',
    no: 'go drink some water.',
  },
  {
    id: 'share',
    fits: () => true,
    say: "you're going to send this to somebody.",
    why: () => "you're still here",
    yes: 'tell them i said hi.',
    no: "you're thinking about it now, though.",
  },
];

const text = (part, s) => (typeof part === 'function' ? part(s) : part);
export const guessById = (id) => guesses.find((g) => g.id === id);
export const readGuess = (id, s) => {
  const g = guessById(id);
  return { say: text(g.say, s), why: 'because ' + text(g.why, s) };
};
// The ones it has not asked yet, best first.
export const openGuesses = (s, done) => guesses.filter((g) => !(g.id in done) && g.fits(s)).map((g) => g.id);

export function score(right, asked) {
  const line = right + ' out of ' + asked + '. ';
  if (right === asked) return line + "i'm good at this.";
  if (right / asked >= 0.6) return line + 'not bad for a stranger.';
  return line + "you're hard to read. i like that.";
}
export const scoreText = 'now imagine if i knew your work.';
// computers: the big monster says the reply, so the window keeps score
export const soFar = (yes, right, asked) => [yes ? 'got it right.' : 'got it wrong.', "that's " + right + ' out of ' + asked + ' so far'];

// ------------------------------------------------------------------ everything it knows
const language = () => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(navigator.language);
  } catch (e) {
    return ''; // older browsers cannot name it
  }
};
const zone = () => (Intl.DateTimeFormat().resolvedOptions().timeZone || '').split('/').pop().replace(/_/g, ' ');

// Groups of rows. Each row: [label, what we know, a comment on it]
export function rows(s, { net, battery }) {
  const found = net && net.ip;
  const place = found && [net.city, net.region].filter((p, i, all) => p && all.indexOf(p) === i).join(', ');
  const late = s.hour >= 22 || s.hour < 5;
  return [
    {
      title: 'what you told me',
      rows: [
        ['your name', s.name || "i don't know yet", s.name ? "it's a good one." : 'you could just tell me.'],
        s.task && ['you hate', s.task, kindOf(s.task).steps ? 'i can help with that.' : 'that one might be out of my league.'],
        s.often && ['how often', s.often, "that's too often."],
        s.until && ['i forget it', s.until, 'unless you write again, or tell me to forget it sooner.'],
      ],
    },
    {
      title: 'what i noticed',
      rows: [
        [
          'time here',
          s.time,
          s.seconds < 60
            ? 'you just got here.'
            : s.seconds < 180
              ? 'getting comfortable.'
              : s.seconds < 900
                ? 'longer than most meetings need to be.'
                : 'do you live here now?',
        ],
        s.phone
          ? ['taps', String(s.taps), s.taps === 1 ? 'i felt it.' : 'i felt every one.']
          : ['your mouse', count(s.feet, 'foot', 'feet'), s.feet < 30 ? "it's just warming up." : 'it could use a break.'],
        s.windows && [
          'opened',
          count(s.windows, 'window', 'windows'),
          s.windows < 3 ? "you're taking your time." : s.windows < 7 ? "so you're curious." : "so you're nosy. i like that.",
        ],
        s.folder && ['broke a rule', times(s.folder), 'it said do not open.'],
        s.looked && s.looked.seconds > 4 && ['looked at', s.looked.name, 'for ' + s.looked.seconds + ' seconds. want to talk about it?'],
        s.deleted && ['deleted', count(s.deleted, 'letter', 'letters'), 'what were you going to say?'],
        s.left && ['left me', times(s.left), 'you came back, though.'],
        s.fed && ['fed me', count(s.fed, 'thing', 'things'), s.fed < 3 ? 'thank you.' : "you're my favorite."],
        s.pokes && ['poked me', times(s.pokes), 'rude.'],
        s.tugs && ['pulled my eye', times(s.tugs), "it's attached, you know."],
      ],
    },
    {
      title: s.phone ? 'what your phone told me' : 'what your computer told me',
      rows: [
        [
          'your clock',
          s.clock + ', ' + s.today,
          late
            ? "shouldn't you be asleep?"
            : s.weekend
              ? 'enjoy your weekend.'
              : s.hour < 9
                ? "you're up early."
                : day(s)
                  ? "shouldn't you be working?"
                  : 'long day?',
        ],
        found
          ? ['near', place || net.country || 'somewhere', "okay, that one's a little creepy."]
          : ['near', zone() || 'somewhere', "that's only a guess from your clock.", 'look'],
        found && ['your IP', net.ip, 'every website you visit can see this.'],
        found && net.organization_name && ['internet by', net.organization_name, 'they know a lot more than i do.'],
        ['using', browser(navigator.userAgent), 'good choice.'],
        s.from && ['came from', s.from, "i'll thank them later."],
        language() && ['language', language(), 'i speak a little too.'],
        window.matchMedia('(prefers-color-scheme: dark)').matches && ['you like', 'dark mode', 'same.'],
        !s.phone && navigator.hardwareConcurrency >= 8 && ['your computer', 'fast', 'it could run its own private AI.'],
        battery && ['battery', battery.level + '%', battery.level < 25 && !battery.charging ? "go plug in. i'll wait." : 'looking good.'],
        navigator.globalPrivacyControl && ['you asked for', 'privacy', "good. i don't track anyone."],
      ],
    },
  ].map((group) => ({ ...group, rows: group.rows.filter(Boolean) }));
}
