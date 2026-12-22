import { kindOf } from './tasks.js';

// Everything dangerOS Studios says and sells.
export const landing = {
  text: "dangerOS Studios builds AI that learns how you work and eats the boring parts. You get so good at your job, it's a little dangerous.",
  // phones already say the name twice on the same screen
  phoneText: "AI that learns how you work and eats the boring parts. You get so good at your job, it's a little dangerous.",
  box: 'A task you hate',
  button: 'Feed it',
};

export const servicesHint = 'Six ways to feed it. Tap one.';
export const dangerHint = 'More fangs, bigger job.';

// danger: 1 to 5. More fangs means a bigger job, and the little monster really has that many.
// beast: which monster, from characters/Beasts.jsx. tone: its light, main and dark color. ask: words on the button, if not "Ask about this".
// Order here is the order on the site. The web address of each is its name, like /dangeros/#services/personal-os
export const services = [
  {
    name: 'Personal OS',
    who: 'for you',
    line: 'An operating system underneath your work, not one more app on top. It is a set of AI helpers built around you.',
    points: [
      'We look at how your week really goes',
      'We set up helpers for the parts you repeat',
      'You approve anything before it goes out',
    ],
    danger: 3,
    beast: 'os',
    tone: ['#FF8296', '#F4365C', '#C81E43'],
  },
  {
    name: 'Workshops',
    who: 'for you or your team',
    line: 'Bring one task. Leave without it.',
    points: ['Bring the job you dread every week', 'We build the thing that does it, together', 'You take it home with you'],
    danger: 2,
    beast: 'workshop',
    tone: ['#FFDD78', '#FFBE1A', '#F08C00'],
  },
  {
    name: 'Your own LLM',
    who: 'for you',
    line: 'A private AI that knows your files and lives on your computer.',
    points: ['Runs on your machine, not ours', 'Answers from your notes and documents', 'Yours to keep'],
    danger: 4,
    beast: 'llm',
    tone: ['#86B4FF', '#3F82FA', '#1F55C8'],
  },
  {
    name: 'Consulting',
    who: 'for teams',
    line: 'Find out where AI helps, and where it really does not.',
    points: ['A clear look at how the work gets done today', 'A short list of what to fix first', 'Someone to call when it gets weird'],
    danger: 3,
    beast: 'consult',
    tone: ['#7FEFC0', '#2BCB8D', '#129A68'],
  },
  {
    name: 'Downloads',
    who: 'for anyone',
    line: 'Templates and starter kits. Some free, some paid.',
    points: ['Start tonight, on your own', 'Try a free one first', 'Pay for the ones that do more'],
    danger: 1,
    beast: 'download',
    tone: ['#CDB8FF', '#A485FA', '#7450D6'],
    ask: "Tell me when they're ready",
  },
  {
    name: 'Custom work',
    who: 'for the strange stuff',
    line: 'Something nobody sells? Good. Tell us.',
    points: ['You describe the job', 'We say honestly if AI is the right tool', 'If it is, we build it'],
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
  'monday meeting prep': ["read last week's notes", 'found 3 loose ends', 'wrote the agenda', 'made a one-page brief'],
  'weekly report': [
    'opened your last 6 reports',
    "pulled this week's numbers",
    'wrote it the way you do',
    'flagged 1 number that looks off',
  ],
  'inbox (4,812)': ['read all 4,812', 'threw out the noise', 'drafted 23 replies', 'left 3 that need you'],
  'status update': ['checked what actually shipped', "skipped what didn't", 'wrote five honest lines', 'lined up who gets it'],
  'copy paste': ['watched you do it once', 'matched every column', 'moved 640 rows', 'checked them twice'],
};
const anyDemo = ['learned how you do it', 'made a plan', 'did the boring part', 'checked its own work'];

export const stepsFor = (task) => demos[task] || kindOf(task).steps || anyDemo;
