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
    "I'm a product and operational leader. I've written the code, run the support team, and owned the roadmap. Today I'm a VP of Product at Entrata, where I help lead its AI-native transformation, and the founder of dangerOS Studios.",
    'That path gave me one strong opinion. The best product leaders understand the technology, the product, and how the work actually gets done. Plenty have one or two. I care about all three.',
    'I see AI as the operating system underneath the work, not a feature on top. The goal is teams that move faster, decide better, and scale without everyone having to become an expert first.',
  ],
  sections: [
    {
      title: 'Outside of work',
      text: 'Planning too many trips, and trying new food, crafts and ideas.',
    },
    {
      title: 'Good reasons to say hi',
      text: "You're changing how your product team works. You want AI to do something useful. You want advice from someone who has done the job.",
    },
  ],
};

export const links = [
  { title: 'LinkedIn', url: 'https://www.linkedin.com/in/stephen-dangerfield/' },
  { title: 'GitHub', url: 'https://github.com/dangerstephen' },
  { title: 'Instagram', url: 'https://www.instagram.com/dangerstephen/' },
];

export const experience = {
  line: 'Product and operational leader. Systems thinking, technical depth, and a lot of range.',
  jobs: [
    {
      company: 'Entrata',
      role: 'VP of Product',
      when: 'Since December 2021',
      text: 'I started in product operations, building the foundation our product teams run on. Then I moved to what they build, leading products across vertical markets and accounting. Now I help lead our AI-native transformation: AI agents, and how software gets built, operated and scaled.',
    },
    {
      company: 'Homie',
      role: 'Senior Product Manager, Fintech',
      when: '2021',
      text: 'Helped bring product leadership to a company rethinking how people buy a home, moving the real estate and money sides online.',
    },
    {
      company: 'Podium',
      role: 'Technical lead, then support, then platform',
      when: '2017 to 2021',
      text: 'Ran technical support while users more than tripled, from 30,000 to 100,000, and raised customer satisfaction from 89% to 97% by automating work and fixing processes. Then led the platform: the APIs and integrations everything else depended on.',
    },
    {
      company: 'Before that',
      text: 'Lead Product Manager at Square One Labs, software engineer at General Assembly, and technical operations at Fluent Home.',
    },
  ],
};

export const projects = {
  title: 'Some new, some old.',
  studio: 'My studio. AI that learns how you work and eats the boring parts.',
  list: [
    {
      title: 'Podium for WordPress',
      text: 'Setting up Podium on a website took about 10 minutes. I built a plugin in my free time that did it in under 20 seconds.',
    },
    { title: 'Phone number checker', text: 'Upload a list of phone numbers and see the carrier, type and owner of each one.' },
    { title: 'Recipe cards', text: 'Paste a link to a recipe and get a clean card back.' },
  ],
};
