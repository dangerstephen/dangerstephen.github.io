// Everything the site says about Stephen. Plain words only. Facts must be true: see AGENTS.md in this folder.
export const EMAIL = 'me@stephendangerfield.com';

export const stephen = {
  name: 'Stephen Dangerfield',
  // Shown at the top of the chat. No company name up there: Entrata belongs in his own words and his job history.
  role: 'VP of Product',
  // The robot is his sidekick, not him. Never call Stephen a robot.
  phoneLine: 'VP of Product in Salt Lake City.',
};

export const about = {
  title: "Hi, I'm Stephen.",
  intro: [
    "I'm a product and operational leader. I've been an engineer, run a support team, and led product operations. Today I'm a VP of Product at Entrata, where I help lead our AI-native transformation, and the founder of dangerOS Studios.",
    'After doing all of those jobs, I think the best product leaders understand three things: the technology, the product, and how the work actually gets done.',
    'I treat AI as part of the operating system underneath the work, not a feature you add on top. I like building systems that help teams move faster and make better decisions, without everyone having to become an expert first.',
  ],
  sections: [
    {
      title: 'Outside of work',
      text: 'I plan too many trips, and I love trying new food, crafts and ideas.',
    },
    {
      title: 'Want to talk?',
      text: "I'm always up for a conversation about product teams, getting real use out of AI, or career advice.",
    },
  ],
};

export const links = [
  { title: 'LinkedIn', url: 'https://www.linkedin.com/in/stephen-dangerfield/' },
  { title: 'GitHub', url: 'https://github.com/dangerstephen' },
  { title: 'Instagram', url: 'https://www.instagram.com/dangerstephen/' },
];

export const experience = {
  line: "I've worked across engineering, support, operations and product.",
  jobs: [
    {
      company: 'Entrata',
      role: 'VP of Product',
      when: 'Since December 2021',
      text: 'I started in product operations, building the foundation our product teams run on. Then I led products across vertical markets and accounting. Now I help lead our AI-native transformation, from AI agents to how we build software.',
    },
    {
      company: 'Homie',
      role: 'Senior Product Manager, Fintech',
      when: '2021',
      text: 'I worked on making it easier to buy a home, by connecting the real estate, financing and technology sides.',
    },
    {
      company: 'Podium',
      role: 'Technical lead, then support, then platform',
      when: '2017 to 2021',
      text: 'I ran technical support as we grew from 30,000 to 100,000 users. Customer satisfaction went from 89% to 97% because we automated a lot and fixed the process behind it. Then I led the platform that partners and customers built on.',
    },
    {
      company: 'Before that',
      text: 'I was the lead product manager at Square One Labs, a software engineer at General Assembly, and ran technical operations at Fluent Home.',
    },
  ],
};

export const projects = {
  title: "A few things I've made",
  studio: 'My studio. We build AI that learns how you work and takes over the boring parts.',
  list: [
    {
      title: 'Podium for WordPress',
      text: 'It took about 10 minutes to set up Podium on a website. I built a plugin in my free time that does it in under 20 seconds.',
    },
    { title: 'Phone number checker', text: 'Upload a list of phone numbers and see the carrier, type and owner of each one.' },
    { title: 'Recipe cards', text: 'Paste a link to a recipe and get a clean card back.' },
  ],
};
