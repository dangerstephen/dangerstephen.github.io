// Every window: how wide it is, and where it opens on a 1440 by 860 screen.
// Keep them clear of the right side, where the creature stands. It has things to say about them.
// To add one, see "Add a window" in AGENTS.md.
export const WIDTHS = { msgs: 760, about: 500, resume: 520, projects: 500, secret: 540, watch: 380, demo: 390, start: 520, services: 920 };

export const PLACES = {
  me: { msgs: [64, 66], about: [470, 80], resume: [450, 80], projects: [470, 80], secret: [430, 76], watch: [620, 90] },
  os: { demo: [612, 66], watch: [1030, 66], start: [64, 66], services: [58, 74], msgs: [196, 82] },
};

// Open when you arrive, on computers. "roomy" windows need a wide screen. Phones start on the home screen: see ui/Home.jsx.
export const OPEN_FIRST = { me: ['msgs'], os: ['start', 'demo', 'watch'] };
export const ROOMY = ['watch'];

// On phones these cover the whole screen. The others are cards, with the creature below them.
const SHEETS = { me: ['msgs', 'about', 'resume', 'projects', 'secret'], os: ['msgs', 'services', 'watch'] };
export const isSheet = (who, name) => SHEETS[who].includes(name);

// Windows with their own web address, like /#experience
export const ADDRESSES = { about: 'about', resume: 'experience', projects: 'projects', services: 'services', msgs: 'messages' };
