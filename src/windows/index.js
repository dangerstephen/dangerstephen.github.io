// Every window: how wide it is, and where it opens on a 1440 by 900 screen.
// To add one, see "Add a window" in AGENTS.md.
export const WIDTHS = { msgs: 760, about: 500, resume: 500, projects: 500, secret: 400, watch: 350, jobs: 390, start: 520, services: 880 };

export const PLACES = {
  me: { msgs: [64, 66], about: [848, 66], resume: [848, 66], projects: [848, 66], secret: [880, 120], watch: [900, 66] },
  os: { jobs: [612, 66], watch: [1032, 66], start: [64, 66], services: [250, 96], msgs: [320, 90] },
};

// Open when you arrive. Phones show only the first one. "roomy" windows need a wide screen.
export const OPEN_FIRST = { me: ['msgs'], os: ['start', 'jobs', 'watch'] };
export const ROOMY = ['watch'];

// Windows with their own web address, like /#experience
export const ADDRESSES = { about: 'about', resume: 'experience', projects: 'projects', services: 'services', msgs: 'messages' };
