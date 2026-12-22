import { kindOf } from './tasks.js';

// Everything dangerOS Studios says and sells.
export const landing = {
  text: 'We build AI that learns how you work and eats the boring parts, so you can get dangerously good at the rest.',
  box: 'A task you hate',
  button: 'Feed me',
};

export const servicesHint = 'Pick one to see how it works.';
export const dangerHint = 'More fangs means a bigger job.';

// danger: 1 to 5. More fangs means a bigger job, and the little monster really has that many.
// beast: which monster, from characters/Beasts.jsx. tone: its light, main and dark color. ask: words on the button, if not "Ask about this".
// Order here is the order on the site. The web address of each is its name, like /dangeros/#services/personal-os
export const services = [
  {
    name: 'Personal OS',
    who: 'for you',
    line: "A set of AI helpers built around how you work. They take care of the things you do over and over, so you don't have to.",
    points: ['We go through your week together', 'We set up helpers for the parts that repeat', 'Nothing goes out until you approve it'],
    danger: 3,
    beast: 'os',
    tone: ['#FF8296', '#F4365C', '#C81E43'],
  },
  {
    name: 'Workshops',
    who: 'for you or your team',
    line: 'Bring a task you dread, and leave with something that does it for you.',
    points: ['For one person or a whole team', 'We build it together, step by step', 'You take it home and keep using it'],
    danger: 2,
    beast: 'workshop',
    tone: ['#FFDD78', '#FFBE1A', '#F08C00'],
  },
  {
    name: 'Your own LLM',
    who: 'for you',
    line: 'A private AI that knows your files and runs on your own computer.',
    points: ['Your files never leave your machine', 'It answers from your notes and documents', "It's yours to keep"],
    danger: 4,
    beast: 'llm',
    tone: ['#86B4FF', '#3F82FA', '#1F55C8'],
  },
  {
    name: 'Consulting',
    who: 'for teams',
    line: "Find out where AI will actually help your team, and where it won't.",
    points: [
      'We look at how the work gets done today',
      'You get a short list of what to fix first',
      "You've got someone to call when it gets weird",
    ],
    danger: 3,
    beast: 'consult',
    tone: ['#7FEFC0', '#2BCB8D', '#129A68'],
  },
  {
    name: 'Downloads',
    who: 'for anyone',
    line: "Templates and starter kits you can set up yourself. They're coming soon.",
    points: ['Some will be free', 'Some will be paid, and do more', 'No calls or meetings, just download it'],
    danger: 1,
    beast: 'download',
    tone: ['#CDB8FF', '#A485FA', '#7450D6'],
    ask: "Tell me when they're ready",
  },
  {
    name: 'Custom work',
    who: 'for everything else',
    line: "Need something nobody sells? Tell us about it, and we'll figure it out together.",
    points: ['You tell us what you need', "We're honest if AI isn't the right tool", 'If it is, we build it for you'],
    danger: 5,
    beast: 'custom',
    tone: ['#FFB27A', '#FF7F33', '#D9560E'],
  },
];

// On the desktop, waiting to be fed. When they are all gone, the second set shows up.
export const files = ['weekly report', 'inbox (4,812)', 'status update', 'copy paste'];
export const moreFiles = ['meeting notes', 'expense receipts', 'follow-up emails', 'final_FINAL_v7'];

// The "live demo" window. It starts a fresh one of these each time someone opens it.
export const demo = {
  tasks: ['weekly report', 'inbox (4,812)', 'monday meeting prep', 'copy paste'],
  label: 'Demo with sample data',
};

// Pretend work for the desktop files. It is always labeled as a demo. Keep that label.
// Tasks a visitor types get their steps from tasks.js.
const demos = {
  'monday meeting prep': ["read last week's notes", 'found 3 things nobody finished', 'wrote the agenda', 'made a one-page brief'],
  'weekly report': [
    'opened your last 6 reports',
    "pulled this week's numbers",
    'wrote it in your style',
    'flagged 1 number that looks off',
  ],
  'inbox (4,812)': ['read all 4,812', 'threw out the junk', 'drafted 23 replies', 'left you the 3 that matter'],
  'status update': ['checked what actually shipped', "skipped what didn't", 'wrote five honest lines', 'made a list of who gets it'],
  'copy paste': ['watched you do it once', 'matched every column', 'moved 640 rows', 'checked them twice'],
};
const anyDemo = ['learned how you do it', 'made a plan', 'did the boring part', 'checked its own work'];

export const stepsFor = (task) => demos[task] || kindOf(task).steps || anyDemo;
