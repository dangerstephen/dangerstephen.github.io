// What each side of the chat says back. No AI here: it matches words and picks a reply.
// A reply can hold:
//   lines   what to send. A string is a bubble. An object is a card:
//           { open: 'about', title } opens a window, { email: { title, subject, body } } writes an email,
//           { studio: true } is the big dangerOS card
//   step    where the conversation goes next
//   react   emoji put on the visitor's message
//   open    window to open afterwards (computers only)
//   name, task   things to remember
//   eat     task for the monster to eat afterwards

export const start = { me: 'name', os: 'task' };

export const hello = {
  me: () => ['Oh, hi! 👋🏼', "I'm Stephen, a VP of Product in Salt Lake City. 🏔", "What's your name?"],
  os: ({ name }) =>
    name
      ? ['hello, ' + name + '.', 'yes, i know your name. you told Stephen.', 'what task do you hate most?']
      : ['hello.', 'what task do you hate most?'],
};

// After "Forget me".
export const helloAgain = {
  me: ['Oh, hi! 👋🏼', 'Have we met?', "What's your name?"],
  os: ['hello, stranger.', 'what task do you hate most?'],
};

// Suggested answers under the chat, by step.
export const chips = {
  me: {
    name: ["Sorry, I'd rather not chat"],
    any: ['Who are you?', 'Where have you worked?', 'What have you built?', 'Can you help us?'],
  },
  os: {
    task: ['my weekly report', 'answering the same email', 'scheduling'],
    often: ['every day', 'every week', 'constantly'],
    look: ['yes', 'not yet'],
  },
};

const email = (title, subject, body) => ({ email: { title, subject, body } });

function toName(text) {
  const name = text
    .replace(/^(hi|hey|hello)[,!. ]*/i, '')
    .replace(/^(i'?m|i am|my name is|it'?s)\s+/i, '')
    .replace(/[.!]+$/, '')
    .slice(0, 24);
  return name || 'friend';
}

// Stephen's answers. The first rule that matches wins, so keep narrow ones on top.
const stephenRules = [
  {
    when: /email|contact|reach|call|linkedin/,
    say: () => ({ lines: ['Email is best.', email('Email me', 'Hi from your website', '')] }),
  },
  {
    when: /who are/,
    say: () => ({
      lines: [
        "I'm a product and operational leader. I've written the code, run the support team, and owned the roadmap.",
        'These days I build systems that help teams scale without everyone becoming an expert first.',
        { open: 'about', title: 'About me' },
      ],
      open: 'about',
    }),
  },
  {
    when: /built|made|project/,
    say: () => ({
      lines: [
        'At Podium, I built a plugin in my free time. It turned a 10 minute setup into 20 seconds.',
        { open: 'projects', title: 'Things I made' },
        'My newest one bites.',
        { studio: true },
      ],
    }),
  },
  { when: /help/, say: () => ({ lines: ['Maybe! What are you working on?'], step: 'project' }) },
  {
    when: /work|hir|job|role|resume|cv|recruit/,
    say: () => ({
      lines: ['Entrata now. Homie and Podium before that.', { open: 'resume', title: 'My experience' }],
      open: 'resume',
    }),
  },
  {
    when: /\bai\b|danger|studio|monster|bite/,
    say: () => ({ lines: ["That's my studio. It lives on the same computer, and it bites.", { studio: true }] }),
  },
  { when: /bye|later|thanks/, say: () => ({ lines: ['Until we meet again.'] }) },
  {
    when: /look/,
    say: () => ({ lines: ["Look around all you want. Just don't open the file that says do not open."] }),
  },
];

function stephenReply(text, { step }) {
  const low = text.toLowerCase();
  if (/rather not/.test(low)) return { lines: ['Fair. Have a look around, nothing bites.', 'Well. One thing bites.'], step: 'any' };
  if (step === 'name') {
    const name = toName(text);
    return { lines: ['Nice to meet you, ' + name + '. 🙌🏼', 'What do you want to know?'], step: 'any', name, react: '❤️' };
  }
  if (step === 'project')
    return {
      lines: ['Love that. Send it over and I will write back.', email('Email this to me', 'Hi from your website', text)],
      step: 'any',
    };
  const rule = stephenRules.find((r) => r.when.test(low));
  if (rule) return rule.say();
  return {
    lines: ['Good one. That deserves a real answer from me.', email('Email this to me', 'A question from your website', text)],
  };
}

function monsterReply(text, { step, task, asked }) {
  const low = text.toLowerCase();
  if (step === 'service')
    return {
      lines: [
        'noted. now tell Stephen. he does the paperwork.',
        email('Email Stephen', 'dangerOS Studios: ' + (asked || 'a question'), text),
      ],
      step: 'task',
    };
  if (step === 'task') {
    const short = text.slice(0, 60);
    return { lines: ['mm. "' + short + '."', 'how often do you do it?'], step: 'often', task: short, react: '😈' };
  }
  if (step === 'often')
    return {
      lines: ['that is too often.', "show me how you do it, and i'll learn it.", 'want Stephen to take a look?'],
      step: 'look',
    };
  if (/yes|sure|ok|please/.test(low))
    return {
      lines: [
        'watch this.',
        'that was a demo. for the real thing, tell Stephen.',
        email('Email Stephen', 'dangerOS: a task I hate', 'The task I hate most: ' + task),
      ],
      step: 'after',
      eat: task || 'your task',
    };
  return { lines: ["fine. i'll be here. watching."] };
}

export const reply = (who, text, memory) => (who === 'me' ? stephenReply : monsterReply)(text, memory);
