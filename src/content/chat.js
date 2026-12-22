import { kindOf } from './tasks.js';
import { count, times } from './characters.js';

// What each side of the chat says back. No AI here: it finds the topic, then picks an answer it has not used yet.
// If a visitor asks whether this is AI, it tells the truth. Keep that.
//
// A topic holds:
//   id     its name
//   when   words that point to it. The topic with the most matches wins, and a tie goes to the higher one.
//   say    answers, used in turn so nobody hears the same one twice in a row. Each is a list of bubbles and cards,
//          or a function of what we know: { name, task, stats, text }
//   next   suggested questions to show afterwards
//   open   window to open afterwards (computers only)
//
// Cards: { open: 'about', title } opens a window, { email: { title, subject, body } } writes an email,
//        { studio: true } is the big dangerOS card

export const start = { me: 'name', os: 'task' };
// What the chat keeps in mind. Saved with the chat for 48 hours, so plain values only.
export const freshMind = () => ({ used: {}, asked: [], last: '', next: null, often: '', service: '' });

const email = (title, subject, body) => ({ email: { title, subject, body } });
const morning = () => {
  const h = new Date().getHours();
  return h < 5 ? 'late' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
};

export const hello = {
  me: () => ["Hey, I'm Stephen 👋🏼", "I'm a VP of Product at Entrata and the founder of dangerOS Studios.", "What's your name?"],
  os: ({ name }) =>
    name
      ? ['hey, ' + name + '.', 'stephen told me your name. we share everything.', "what's a task you hate doing?"]
      : ['hey.', "what's a task you hate doing?"],
};

// After "Start over" and "Forget me".
export const helloAgain = {
  me: ['Hey 👋🏼', 'Have we met?', "What's your name?"],
  os: ['hey, stranger.', "what's a task you hate doing?"],
};

// Suggested questions. By step first, then these pools, skipping what was already asked.
const steps = {
  me: { name: ["I'd rather just look around", 'What do you do?'], project: ['A product question', 'An AI idea', 'Some advice'] },
  os: {
    task: ['my weekly report', 'answering the same emails', 'what are you?'],
    often: ['every day', 'every week', 'all the time'],
    look: ['yes', 'not yet'],
  },
};
const pool = {
  me: [
    'Tell me about yourself',
    'Where have you worked?',
    'What have you built?',
    'Can you help my team?',
    'Where should I start with AI?',
    'What makes a good product leader?',
    'What do teams get wrong about AI?',
    "What's dangerOS?",
    'What do you know about me?',
    'Tell me a joke',
  ],
  os: [
    'what can you do?',
    'is my data safe?',
    'where do i start?',
    "what's an AI agent?",
    'will AI take my job?',
    'what does it cost?',
    'does AI make things up?',
    'what do you know about me?',
    'tell me a joke',
  ],
};

export function chips(who, step, mind) {
  if (steps[who][step]) return steps[who][step];
  const fresh = (t) => !mind.asked.includes(t.toLowerCase());
  const list = [...(mind.next || []), ...pool[who]].filter((t, i, all) => fresh(t) && all.indexOf(t) === i);
  return list.slice(0, who === 'me' ? 4 : 3);
}

// Both sides step out of character for this one.
const crisis = /suicid|kill (myself|me)|want to die|end my life|hurt myself|self.?harm/;
const crisisLines = [
  "I'm dropping the act for this one. I'm only a website with written answers, so I'm not the right help, but you deserve some.",
  'Please talk to a person now. In the US you can call or text 988, any time. If you are in danger, call 911 or your local emergency number.',
];

// ------------------------------------------------------------------ Stephen
const stephenTopics = [
  {
    id: 'real',
    when: [
      /are you (an? )?(ai|bot|robot|real|human|chatgpt|claude|llm|person|script)/,
      /(is this|am i talking to|talking to) (an? )?(ai|bot|real|human|person|stephen)/,
      /real stephen/,
    ],
    say: [
      [
        "Honestly? I'm the cartoon version. My answers were written ahead of time.",
        'If you want the real me, email works best.',
        email('Email the real me', 'Hi from your website', ''),
      ],
      ['Still the cartoon. The hair is accurate, though.'],
    ],
    next: ["What's dangerOS?", 'Where should I start with AI?'],
  },
  {
    id: 'contact',
    when: [/e-?mail|contact|reach|linkedin|get in touch|phone number/, /\bcall\b/],
    say: [
      ['Email is the best way to reach me.', email('Email me', 'Hi from your website', '')],
      ['Same as before. It goes straight to my inbox.', email('Email me', 'Hi from your website', '')],
    ],
  },
  {
    id: 'knows',
    when: [/know about me|what do you know|remember me|watching me|tracking/],
    say: [
      ({ name, stats }) => [
        (name ? "You're " + name + ", and you've" : "You've") + ' been here for ' + stats.time + '.',
        stats.phone
          ? "You've tapped the screen " + times(stats.taps) + '.'
          : 'Your mouse has traveled about ' + count(stats.feet, 'foot', 'feet') + '.',
        stats.phone
          ? 'One of my icons says "Keep out." It knows a lot more than I do.'
          : "There's a folder on my desktop that knows a lot more. It does say do not open, though.",
      ],
      [
        "I also remember this chat for 48 hours, so you can come back to it. It's only saved on your device.",
        'If you want to clear it, just type "start over."',
      ],
    ],
    next: ["What's dangerOS?", 'Why does context matter?'],
  },
  {
    id: 'context',
    when: [/context/, /why does (it|that) matter/],
    say: [
      [
        "AI without context is like a smart stranger. It's fast and polite, but it's guessing.",
        'Once it has your files and knows how you like things done, it gets a lot better.',
      ],
      ['When AI gives you a bad answer, it was usually missing information. It rarely needs a smarter model.'],
    ],
    next: ['Where should I start with AI?', "What's dangerOS?"],
  },
  {
    id: 'start',
    when: [/where (do|should|can|would) (we|i|you|a team)( \w+)? (start|begin)/, /start with ai|get started|first step|roll ?out|adopt/],
    say: [
      [
        "I'd pick one task that comes up every week, that people complain about, and that's easy to check.",
        "It doesn't have to be your biggest problem. Small and annoying is perfect.",
        'Then write down how it really gets done today. You usually learn the most from that step.',
      ],
      [
        'Talk to the people who do the work first. They already know where it breaks.',
        "Then build something small, so it's no big deal if you throw it away.",
      ],
      ["Decide how you'll know it worked before you build anything. It could be hours saved or fewer mistakes. Just pick one."],
    ],
    next: ['What do teams get wrong about AI?', 'Can you help my team?'],
  },
  {
    id: 'wrong',
    when: [/(get|getting|do|go|goes) wrong|mistake|fail|biggest problem|overhyped|hype/],
    say: [
      [
        'A lot of teams add AI on top of a broken process, and then they have a broken process that runs faster.',
        "I'd fix the process first, then automate it.",
      ],
      ['They start with the tool. "We need an agent" isn\'t really a problem. "It takes us nine days to close the month" is.'],
      ["They forget to plan for someone to check the work. People won't trust it until they've seen it be right a few times."],
    ],
    next: ['Where should I start with AI?', "What's an AI agent?"],
  },
  {
    id: 'agents',
    when: [/agent|automation|automate|workflow/],
    say: [
      [
        'A chatbot answers questions. An agent does things for you. You give it a goal, it uses tools, checks its work, and comes back.',
        'A good one also knows when to stop and ask.',
      ],
      ["I ask myself if I'd let a new hire do it on day one. If the answer is no, a person should approve it."],
    ],
    next: ['What do teams get wrong about AI?', 'Why does context matter?'],
  },
  {
    id: 'jobs',
    when: [/(take|replace|lose|steal).*(job|people|us|pm|work)|future of/],
    say: [
      [
        'I think it takes over tasks more than whole jobs. Most jobs have a pile of work nobody enjoys.',
        "That's the part I'd hand over first.",
      ],
      [
        "I'd bet on people who understand the technology, the product, and how the work really gets done. That mix keeps getting more useful.",
      ],
    ],
    next: ['What makes a good product leader?', 'Where should I start with AI?'],
  },
  {
    id: 'leader',
    when: [/product (leader|manager|management|sense|person)|good (pm|leader)|leadership|\bpms?\b|become a/, /career|advice/],
    say: [
      [
        'The best ones I know understand the technology, the product, and how the work actually gets done.',
        'Most people are strong in one or two of those. I try to keep getting better at all three.',
      ],
      ['Go sit with your support team for a week. I used to run one, and nothing taught me a product faster.'],
      [
        'It helps to have done a few different jobs. I went from engineering to support to platform to operations, and I still use all of it.',
      ],
    ],
    next: ['Where have you worked?', 'What do teams get wrong about AI?'],
  },
  {
    id: 'roadmap',
    when: [/roadmap|priorit|strategy|say no|backlog/],
    say: [
      [
        'I think of a roadmap as a list of bets, and you should be able to say why you made each one.',
        'My favorite question is: what happens if we never do this?',
      ],
      ["Look at what you've said no to lately. If you can't think of anything, the list is probably too long."],
    ],
  },
  {
    id: 'studio',
    when: [/danger|studio|monster|bite|side (project|business|hustle)|fang/],
    say: [
      [
        "That's my studio. We build AI that learns how you work and takes over the boring parts.",
        "The mascot is a monster. It's friendlier than it looks.",
        { studio: true },
      ],
      [
        '"Danger" is from my last name, and "OS" is because we build operating systems for work.',
        "The idea is that you get so good at your job, you're a little dangerous.",
        { studio: true },
      ],
    ],
    next: ['Can you help my team?', 'What have you built?'],
  },
  {
    id: 'who',
    when: [/who (are|is)|about (you\b|yourself)|yourself|your (story|background)|what do you do/],
    say: [
      [
        "I'm a product and operational leader. I've been an engineer, run a support team, and led product operations.",
        'These days I mostly build systems that help teams get more done, without everyone having to become an expert first.',
        { open: 'about', title: 'About me' },
      ],
      ['I like the messy part between a good idea and something people actually use.', { open: 'about', title: 'About me' }],
    ],
    open: 'about',
    next: ['Where have you worked?', 'What makes a good product leader?'],
  },
  {
    id: 'built',
    when: [/built|build|made|project|portfolio|shipped/],
    say: [
      [
        'At Podium, I built a plugin in my free time that turned a 10 minute setup into 20 seconds.',
        { open: 'projects', title: 'Things I made' },
        'My newest project is a monster.',
        { studio: true },
      ],
      [
        'I also made a phone number checker, and a tool that turns recipe links into clean cards.',
        { open: 'projects', title: 'Things I made' },
      ],
      ["This website counts too. You're looking at one of my projects right now."],
    ],
    next: ["What's dangerOS?", 'Where have you worked?'],
  },
  {
    id: 'podium',
    when: [/podium|support team|csat|satisfaction/],
    say: [
      [
        'I ran technical support there while our users more than tripled.',
        'Customer satisfaction went from 89% to 97%, because we automated a lot and fixed the process behind it.',
      ],
      [
        'After support, I led the platform. Those are the APIs and integrations that partners and customers built on.',
        { open: 'resume', title: 'My experience' },
      ],
    ],
    next: ['What have you built?', 'What makes a good product leader?'],
  },
  {
    id: 'entrata',
    when: [/entrata|property|real estate|homie/],
    say: [
      [
        "I'm a VP of Product there. I joined in December 2021, and I'm helping lead our shift to AI.",
        { open: 'resume', title: 'My experience' },
      ],
      [
        "That's about all the cartoon version can say about work. Email me if you'd like to talk more.",
        email('Email me', 'Hi from your website', ''),
      ],
    ],
  },
  {
    id: 'resume',
    when: [/work(ed)?\b|job|role|resume|\bcv\b|recruit|hiring|hire you|experience|open to/],
    say: [
      ["I'm at Entrata now. Before that, I was at Homie and Podium.", { open: 'resume', title: 'My experience' }],
      ['I started in engineering, then moved to support, platform, operations and product.', { open: 'resume', title: 'My experience' }],
    ],
    open: 'resume',
    next: ['What have you built?', 'What makes a good product leader?'],
  },
  {
    id: 'help',
    when: [/help|hire|advis|consult|work with you|work together/],
    say: [['Maybe! What are you working on?'], ["I'd love to hear about it. What are you working on?"]],
    step: 'project',
  },
  {
    id: 'place',
    when: [/salt lake|utah|where (do|are) you (live|from|based)|\bski|mountain/],
    say: [["Salt Lake City. It's hard to beat the mountains. 🏔"], ['Still Salt Lake City!']],
  },
  {
    id: 'fun',
    when: [/hobb|for fun|free time|weekend|outside (of )?work|travel|trip|food/],
    say: [['I plan too many trips, and I love trying new food, crafts and ideas.'], ['Lately? Making a website that talks back.']],
  },
  {
    id: 'site',
    when: [/(this|your) (site|website|page)|how did you (make|build)|design/],
    say: [
      ({ stats }) => [
        "It works like a little computer with two accounts, mine and the monster's. The switch is up top.",
        stats.phone ? 'Try grabbing the robot by the eyes.' : 'Try dragging a window over the robot, or grab it by the eyes.',
      ],
      ['There are no cookies or trackers. This chat is only saved on your device, and it clears after 48 hours.'],
    ],
    next: ['What do you know about me?', "What's dangerOS?"],
  },
  {
    id: 'ai',
    when: [/\bai\b|llm|gpt|claude|gemini|copilot|model|prompt/],
    say: [
      [
        'I treat AI as part of the operating system underneath the work, not a feature you add on top.',
        'People worry a lot about which model to use. I care more about what it knows about your work.',
      ],
      ['The models keep changing, so I try to build things in a way that lets me swap them out.'],
      ['A good prompt is really just a good brief. Say what you want, what it needs to know, and what a good answer looks like.'],
    ],
    next: ['Where should I start with AI?', "What's an AI agent?", 'What do teams get wrong about AI?'],
  },
  {
    id: 'secret',
    when: [/secret|do not open|folder|easter|hidden|keep out/],
    say: [
      ["It says do not open. I don't know how else to say it. 😅"],
      ({ stats }) => [
        "Fine. It's " + (stats.phone ? 'the last icon at the bottom' : 'in the top right corner') + ". You didn't hear it from me.",
      ],
    ],
  },
  {
    id: 'joke',
    when: [/joke|funny|laugh/],
    say: [
      ['A product manager walks into a bar.', 'He orders whatever tested best with the other customers.'],
      ['I asked the robot to be more human.', "Now it's ten minutes late to everything."],
      ['My roadmap and my weekend plans have one thing in common.', 'They both say "tentative."'],
    ],
  },
  {
    id: 'private',
    when: [/how old|your age|married|dating|girlfriend|boyfriend|single|salary|how much do you make|politic|religio|address/],
    say: [["I keep that stuff offline, but I'm happy to talk about work, trips or robots."], ['Nice try. 🙂']],
  },
  {
    id: 'howareyou',
    when: [/how are you|how's it going|how is it going|what's up|sup\b/],
    say: [['Good, thanks! Being a cartoon is pretty low stress.', 'How about you?'], ['Still good! Thanks for asking again.']],
  },
  {
    id: 'hi',
    when: [/^(hi|hey|hello|yo|howdy|good (morning|afternoon|evening))\b/],
    say: [
      ({ name }) => [
        'Hey' + (name ? ', ' + name : '') + '! ' + (morning() === 'late' ? "You're up late." : 'Good ' + morning() + '.'),
        'What are you curious about?',
      ],
      ['Hey again. 👋🏼'],
    ],
  },
  { id: 'thanks', when: [/thank|thx|appreciate/], say: [['Any time! 🙌🏼'], ['Happy to help.']] },
  {
    id: 'nice',
    when: [/cool|love (it|this)|awesome|amazing|great|nice|wow|haha|lol|😂|❤️/],
    say: [
      ["You just made the robot's day. Go poke it and see."],
      ['Thank you! Send it to a friend.'],
      ["I'm going to pretend to be humble about that."],
    ],
  },
  {
    id: 'rude',
    when: [/stupid|dumb|suck|boring|hate (you|this)|ugly|idiot|\bf+u+c+k|shit/],
    say: [['Fair enough. What would make it better?'], ["Noted. I'll break it to the robot gently."]],
  },
  { id: 'bye', when: [/\bbye|see (you|ya)|goodnight|gotta go|\blater\b/], say: [['See you around!'], ['Take care out there.']] },
  {
    id: 'look',
    when: [/look(ing)? around|browse|just looking|rather not/],
    say: [
      ({ stats }) => [
        'No problem, look around all you want. Nothing bites.',
        stats.phone
          ? "Well, one thing does. It's behind the switch up top."
          : "Well, one thing does. It's behind the switch in the top right.",
      ],
      ["Go for it. Just don't open the one that says do not open."],
    ],
  },
  {
    id: 'yesno',
    when: [/^(yes|yeah|yep|no|nope|not (yet|really|now)|ok|okay|sure|maybe)[.! ]*$/],
    say: [['Good, I like a clear answer.', 'What else do you want to know?'], ["Got it! What's next?"]],
  },
];

const stephenLost = [
  ({ text }) => [
    'Good question. You should get that answer from the real me.',
    email('Email this to me', 'A question from your website', text),
  ],
  ({ text }) => [
    "I don't have a good answer for that one, and I don't want to make something up.",
    email('Ask the real me', 'A question from your website', text),
  ],
  ({ text }) => [
    "You've found the edge of what I know. The real me can help, though.",
    email('Email this to me', 'A question from your website', text),
  ],
  ({ text }) => [
    "Hmm. Want to try asking it a different way? Or send it over, and I'll write back.",
    email('Email this to me', 'A question from your website', text),
  ],
];

// ------------------------------------------------------------------ the monster
const monsterTopics = [
  {
    id: 'real',
    when: [
      /are you (an? )?(ai|bot|robot|real|human|chatgpt|claude|llm|person|script|alive)/,
      /(is this|am i talking to|talking to) (an? )?(ai|bot|real|human|person)/,
    ],
    say: [
      [
        "honestly? i'm just written answers in a monster costume.",
        'the ones we build for you are real AI, and they read your actual work.',
        'they have fewer teeth, too.',
      ],
      ["still just a costume. it's a good one, though."],
    ],
    next: ['what can you do?', 'is my data safe?'],
  },
  {
    id: 'what',
    when: [/what (are|is) (you|this|dangeros)|who are you|what (can|do) (you|dangeros)( \w+)? do|how does (it|this) work|explain/],
    say: [
      [
        'we build AI that learns how you work and does the boring parts for you.',
        'you show it the job once, it does the work, and you approve it at the end.',
        { open: 'services', title: 'Everything we do' },
      ],
      ["think about that task you keep putting off until friday. that's my favorite kind.", { open: 'demo', title: 'Watch a demo' }],
    ],
    next: ['is my data safe?', 'what does it cost?', 'where do i start?'],
  },
  {
    id: 'knows',
    when: [/know about me|what do you know|watching me|tracking|creepy|spy/],
    say: [
      ({ name, task, stats }) => [
        (name ? "you're " + name + ", and you've" : "you've") + ' been here for ' + stats.time + '.',
        stats.phone
          ? "you've tapped the screen " + times(stats.taps) + '.'
          : 'your mouse has traveled ' + count(stats.feet, 'foot', 'feet') + '.',
        task ? 'and you hate this: ' + task + '.' : "you haven't told me what you hate yet.",
        { open: 'watch', title: 'See your whole file' },
      ],
      [
        'the same as before, plus you keep asking about it.',
        "it's only saved on your device. press forget me and it's gone.",
        { open: 'watch', title: 'See your whole file' },
      ],
    ],
    next: ['is my data safe?', 'why does context matter?'],
  },
  {
    id: 'context',
    when: [/context|memory|remember/],
    say: [
      [
        'an AI with no context is a stranger with good grammar.',
        'give it your notes, your rules and a few examples, and it gets useful fast.',
      ],
      ["a good memory helps more than a bigger brain. and you should always be able to see what's in it."],
      [
        "take this chat. i'll remember it for 48 hours, but only on your device.",
        'type "start over" and i forget the whole thing. it should always be that easy.',
      ],
    ],
    next: ['is my data safe?', 'can i run my own LLM?'],
  },
  {
    id: 'safe',
    when: [/data|privacy|private|secur|safe|confidential|leak|train(ed|ing)? on/],
    say: [
      [
        'good question. you should ask everyone that.',
        'find out where your files go, who can read them, and if they get used for training.',
        'if nothing can leave the building, we can set up a private AI on your own computer.',
      ],
      [
        "only give an AI access to what it needs for the job. you'd do the same with a new hire.",
        'and nothing should go out until you say so.',
      ],
    ],
    next: ['can i run my own LLM?', 'does AI make things up?'],
  },
  {
    id: 'local',
    when: [/own llm|local|on my (computer|machine|laptop)|offline|self.?host|open.?source|ollama/],
    say: [
      [
        'yes! we can set up a private AI on your computer that knows your files.',
        "it's slower and not quite as smart as the big ones, but nothing leaves your machine.",
        { open: 'services', title: 'See the services' },
      ],
      ['you need a decent computer with plenty of memory.', 'we set it up, and you keep it.'],
    ],
    next: ['is my data safe?', 'what does it cost?'],
  },
  {
    id: 'wrong',
    when: [/make (things|stuff|it) up|hallucinat|lie|wrong|mistake|accura|trust|reliable/],
    say: [
      [
        'yes, sometimes, and it sounds very sure of itself.',
        'so we keep the job small, make it show its sources, and have a person check at the end.',
      ],
      ['treat it like a fast intern. it does great work, but you still check the numbers.'],
      ["the fix is boring. test it on work you've already done, and compare."],
    ],
    next: ["what's an AI agent?", 'where do i start?'],
  },
  {
    id: 'agent',
    when: [/agent|automat|zapier|workflow|mcp/],
    say: [
      [
        'a chatbot talks. an agent does things. it opens the file, fills in the form, and checks its own work.',
        "a good one stops and asks when it isn't sure.",
        { open: 'demo', title: 'Watch a demo' },
      ],
      [
        "if the steps never change, you don't need AI. plain old automation is cheaper.",
        "if every one is a little different, that's when you want an agent.",
      ],
      ['start with one helper doing one job. you can always add more.'],
    ],
    next: ['does AI make things up?', 'where do i start?'],
  },
  {
    id: 'job',
    when: [/(take|replace|lose|steal).*(job|people|me|us|work)|future/],
    say: [
      ['i eat tasks, not people. people are too chewy.', 'give me the boring half, and you get to keep the good half.'],
      ["you've got the judgment. i've got the copy and paste."],
    ],
    next: ['where do i start?', "what's an AI agent?"],
  },
  {
    id: 'cost',
    when: [/cost|price|pricing|how much|expensive|budget|rate|afford/],
    say: [
      [
        'it depends on the job. stephen gives you a number before any work starts.',
        'send him the task and how often you do it.',
        email('Ask about price', 'dangerOS Studios: what would this cost?', 'The task: \nHow often it happens: '),
      ],
      [
        'downloads will be the cheapest way to start. then workshops. custom work costs the most.',
        { open: 'services', title: 'See the services' },
      ],
    ],
    next: ['how long does it take?', 'where do i start?'],
  },
  {
    id: 'time',
    when: [/how long|when can|timeline|how fast|how soon/],
    say: [
      [
        'we start with something small and useful, then build from there.',
        "if anyone says it'll be six months before you see something, run.",
      ],
      ['it depends on the task. tell me what it is, and stephen can give you an idea.'],
    ],
  },
  {
    id: 'model',
    when: [/chatgpt|gpt|claude|gemini|copilot|which (model|ai|tool)|best (model|ai|tool)|llama|prompt/],
    say: [
      ['the best one changes every few months, so we build things that can switch.', "pick whichever one is good at the job you've got."],
      [
        'a good prompt is just a good brief. tell it what you want, what it should know, and what a good answer looks like.',
        'then give it an example.',
      ],
      ['if you already pay for one, start there. most people only use a little of what it can do.'],
    ],
    next: ['why does context matter?', 'does AI make things up?'],
  },
  {
    id: 'start',
    when: [/where (do|should|can|would) (i|we)( \w+)? (start|begin)|start|begin|first step|beginner|learn/],
    say: [
      ['pick the task you complain about every week. something small that repeats and is easy to check.', 'so, what is it?'],
      [
        "write down how you do it, step by step. you'll probably find a step nobody needs.",
        'then we build something that does the rest. so, what is it?',
      ],
    ],
    next: ['my weekly report', 'answering the same emails', "what's an AI agent?"],
    step: 'task',
  },
  {
    id: 'team',
    when: [/team|company|enterprise|employees|staff|workshop|consult|training/],
    say: [
      [
        'there are two good ways to start. in a workshop, your team brings a task and we build something that does it.',
        "with consulting, we work out where AI will help and where it won't.",
        { open: 'services', title: 'See the services' },
      ],
      ["start with whoever complains the most. they're usually right."],
    ],
    next: ['what does it cost?', 'where do i start?'],
  },
  {
    id: 'services',
    when: [/service|offer|sell|buy|download|personal os|custom/],
    say: [
      ["here's everything we do.", { open: 'services', title: 'See the services' }],
      ['same six as before.', { open: 'services', title: 'See the services' }],
    ],
    open: 'services',
    next: ['what does it cost?', 'how long does it take?'],
  },
  {
    id: 'stephen',
    when: [/stephen|founder|owner|who (made|built|runs|owns)|your boss/],
    say: [
      [
        "that's stephen dangerfield. he started in engineering, then went to support, platform, and now product.",
        'he does the paperwork. i do the biting.',
        'his side is in the switch up top.',
      ],
      ["he's the nice one."],
    ],
    next: ['what can you do?', 'what does it cost?'],
  },
  {
    id: 'contact',
    when: [/e-?mail (stephen|you|him)|contact|talk to (a )?(human|person|someone)|reach|book a/],
    say: [
      ['this goes straight to stephen.', email('Email Stephen', 'dangerOS Studios: hello', '')],
      ['same address as before. he reads them himself.', email('Email Stephen', 'dangerOS Studios: hello', '')],
    ],
  },
  {
    id: 'name',
    when: [/your name|name\?|called/],
    say: [
      ["i don't have one yet. stephen's still thinking about it.", "he's been thinking about it for a while."],
      [
        'still no name. if you have a good one, send it to stephen.',
        email('Name the monster', 'A name for the monster', 'I think it should be called '),
      ],
    ],
  },
  {
    id: 'joke',
    when: [/joke|funny|laugh/],
    say: [
      ['why did the AI cross the road?', 'because somebody asked it to summarize the chicken.'],
      ['i ate a spreadsheet once.', 'it went straight to my cells.'],
      ['knock knock.', "never mind, i already know who's there."],
      ["i'd tell you a joke about meetings,", "but it could've been an email."],
    ],
  },
  {
    id: 'meaning',
    when: [/meaning of life|conscious|feel(ings)?\b|take over|destroy|evil|skynet|terminator|dangerous/],
    say: [
      ["i only want one thing, and it's your friday reports.", 'taking over the world has too many meetings.'],
      ["you're the dangerous one. that's the whole idea."],
    ],
  },
  {
    id: 'howareyou',
    when: [/how are you|how's it going|what's up|sup\b/],
    say: [['hungry. how are you?'], ['still hungry. thanks for asking.']],
  },
  {
    id: 'hi',
    when: [/^(hi|hey|hello|yo|howdy|good (morning|afternoon|evening))\b/],
    say: [
      ({ name }) => [
        'hey' +
          (name ? ', ' + name : '') +
          '. ' +
          (morning() === 'late' ? "it's really late. go to bed." : "how's your " + morning() + ' going?'),
      ],
      ['hey again.'],
    ],
  },
  { id: 'thanks', when: [/thank|thx/], say: [["you're welcome. feed me again sometime."], ['good manners. i wrote that down.']] },
  {
    id: 'nice',
    when: [/cool|love (it|this|you)|awesome|amazing|great|nice|wow|cute|haha|lol|😂|❤️/],
    say: [['i know.'], ['say that again, but slower.'], ['cute? i have fangs.']],
  },
  {
    id: 'rude',
    when: [/stupid|dumb|suck|boring|hate (you|this)|ugly|idiot|\bf+u+c+k|shit/],
    say: [["i've eaten worse comments than that."], ["rude. i'd still do your reports, though."]],
  },
  {
    id: 'bye',
    when: [/\bbye|see (you|ya)|goodnight|gotta go|\blater\b/],
    say: [["go outside. i'll be here."], ['okay. leave the snacks.']],
  },
];

const monsterLost = [
  ({ text }) => ["i don't know that one. stephen might.", email('Ask Stephen', 'dangerOS Studios: a question', text)],
  () => ['can you say that a simpler way? or just tell me a task you hate.'],
  ({ text }) => ["i don't know, and i'd rather say so than make something up.", email('Ask Stephen', 'dangerOS Studios: a question', text)],
  ({ text }) => ["that's a good one for a human. i know one.", email('Ask Stephen', 'dangerOS Studios: a question', text)],
];

const notYet = [
  ['no problem. ask me something else if you want.'],
  ['no pressure. the task will still be there on monday.', "that's kind of the problem."],
  ["okay. here's a free tip: next time you do it, write down every step.", 'half the work is just knowing the steps.'],
];

// ------------------------------------------------------------------ choosing an answer
const plain = (text) => text.toLowerCase().replace(/[’‘]/g, "'").trim();

function findTopic(topics, low) {
  let best = null;
  let top = 0;
  topics.forEach((t) => {
    const score = t.when.filter((r) => r.test(low)).length;
    if (score > top) [best, top] = [t, score];
  });
  return best;
}

// Uses each answer in turn. Says so when it has run out and starts over.
function take(mind, id, list, know) {
  const n = mind.used[id] || 0;
  mind.used[id] = n + 1;
  const item = list[n % list.length];
  return { lines: typeof item === 'function' ? item(know) : item, rerun: n >= list.length && list.length > 1 };
}

function fromTopic(topic, mind, know, rerunLine) {
  const { lines, rerun } = take(mind, topic.id, topic.say, know);
  mind.last = topic.id;
  mind.next = topic.next || null;
  return { lines: rerun ? [rerunLine, ...lines] : lines, open: topic.open, step: topic.step };
}

const isMore = (low) =>
  /^(tell me more|more|go on|and|why|how|how so|really|what else|anything else|say more|explain|keep going)\b[?.! ]*$/.test(low);
const isQuestion = (low) => /\?$|^(who|what|where|when|why|how|is|are|can|could|do|does|will|would|should|tell me)\b/.test(low);

function toName(text) {
  const name = text
    .replace(/^(hi|hey|hello)[,!. ]*/i, '')
    .replace(/^(i'?m|i am|my name is|it'?s|call me|this is)\s+/i, '')
    .replace(/[.!,]+.*$/, '')
    .trim()
    .slice(0, 24);
  return name && name.split(/\s+/).length <= 3 ? name : '';
}

function stephenReply(text, { step, mind, ...know }) {
  const low = plain(text);
  know.text = text;
  const topic = findTopic(stephenTopics, low);
  if (step === 'name' && !isQuestion(low)) {
    const says = /^(i'?m|i am|my name is|call me|this is)\s/i.test(text.replace(/[’‘]/g, "'"));
    const name = toName(text.replace(/[’‘]/g, "'"));
    if (name && (says || !topic))
      return {
        lines: ['Nice to meet you, ' + name + '! 🙌🏼', 'Ask me anything, or pick a question below.'],
        step: 'any',
        name,
        react: '❤️',
      };
  }
  if (step === 'project' && !isQuestion(low))
    return {
      lines: ["I'd love to hear more. Send it over, and I'll write back.", email('Email this to me', 'Hi from your website', text)],
      step: 'any',
    };
  const last = stephenTopics.find((t) => t.id === mind.last);
  if (last && isMore(low))
    return { step: 'any', ...clean(fromTopic(last, mind, know, "That's all I've got on that one, so here it is again.")) };
  if (topic) return { step: 'any', ...clean(fromTopic(topic, mind, know, "We've talked about this one, but I'm happy to go again.")) };
  mind.next = null;
  return { lines: take(mind, 'lost', stephenLost, know).lines, step: 'any' };
}

// How often, as a number a person can feel. Workdays only for "every day".
function yearly(low) {
  if (/constant|all (day|the time)|hour|always/.test(low)) return ["that's not a number, that's a cry for help."];
  if (/twice a day/.test(low)) return ["so about 520 times a year. that's basically a hobby."];
  if (/week ?day|every ?day|daily|each day/.test(low)) return ["so about 260 times a year. that's a lot."];
  if (/(twice|two times|2 ?x?) (a|per) week/.test(low)) return ["so about 104 times a year. that's a lot."];
  if (/week/.test(low)) return ["so 52 times a year. that's a lot of the same thing."];
  if (/month/.test(low)) return ['so 12 times a year. just long enough in between to forget how you did it.'];
  if (/quarter/.test(low)) return ['so four times a year, and i bet every one of them hurts.'];
  if (/year/.test(low)) return ['only once a year? i might just hold your hand for that one.'];
  if (/rare|never|not often|sometimes/.test(low))
    return ["if it's that rare, ask if you need to do it at all. that's the best fix there is."];
  return ["that's too often."];
}

function monsterReply(text, { step, mind, ...know }) {
  const low = plain(text);
  const { task } = know;
  know.text = text;
  if (step === 'service' && !isQuestion(low))
    return {
      lines: [
        "got it. send that to stephen, and he'll take it from there.",
        email('Email Stephen', 'dangerOS Studios: ' + (mind.service || 'a question'), text),
      ],
      step: 'after',
    };
  const last = monsterTopics.find((t) => t.id === mind.last);
  if (last && isMore(low)) return clean(fromTopic(last, mind, know, "that's all i've got on that one, so here it is again."));
  const topic = findTopic(monsterTopics, low);
  if (step === 'look') {
    if (/^(yes|yeah|yep|sure|ok|okay|please|do it|go)\b/.test(low))
      return {
        lines: [
          'watch this.',
          // computers play it next to the chat. phones get a card to tap, so nobody is pulled out of the conversation
          ...(know.stats.phone ? [{ open: 'demo', title: 'Watch me eat it', task }] : []),
          'that was just a demo. for the real thing, email stephen. i already filled it in for you.',
          email(
            'Email Stephen',
            'dangerOS: a task I hate',
            'The task I hate most: ' + task + (mind.often ? '\nHow often: ' + mind.often : ''),
          ),
        ],
        step: 'after',
        eat: know.stats.phone ? undefined : task || 'your task',
      };
    if (/^(no|nope|not|nah|later|maybe)\b/.test(low)) return { lines: take(mind, 'notyet', notYet, know).lines, step: 'after' };
  }
  // Questions, greetings and small talk get an answer. Anything else in the "task" step is a task.
  const chat = topic && (isQuestion(low) || ['hi', 'thanks', 'nice', 'rude', 'bye', 'joke', 'contact', 'real', 'knows'].includes(topic.id));
  if (step === 'often' && !chat) {
    mind.often = text.slice(0, 60);
    return { lines: [...yearly(low), ...kindOf(task).plan, 'want stephen to take a look?'], step: 'look' };
  }
  const isTask = kindOf(low).steps && !isQuestion(low);
  if (!chat && ((step === 'task' && !isQuestion(low)) || (isTask && !topic))) {
    const short = text.slice(0, 60);
    const again = task && task !== short;
    return {
      lines: [(again ? 'ooh, another one. ' : 'mmm, ') + '"' + short + '."', 'how often do you do it?'],
      step: 'often',
      task: short,
      react: '😈',
    };
  }
  if (topic) return clean(fromTopic(topic, mind, know, 'you asked me that already, but here it is again.'));
  if (/^(yes|yeah|yep|no|nope|not (yet|really|now)|ok|okay|sure|maybe)[.! ]*$/.test(low))
    return {
      lines: take(
        mind,
        'short',
        [["you don't say much. ask me something hard."], ['mysterious. i like it.'], ["i'll take that as a yes. ask me anything."]],
        know,
      ).lines,
    };
  mind.next = null;
  return { lines: take(mind, 'lost', monsterLost, know).lines };
}

const clean = (r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined));

// Wiping the chat, in the visitor's own words.
const wipeChat =
  /^(please )?(start (over|again)|restart|reset|(clear|delete|erase|wipe) (this|the|my|our)?( ?)(chat|conversation|messages)|new (chat|conversation))( please)?[.! ]*$/;
const wipeAll = /^(please )?forget (me|this|it|everything|all of (it|this)|about me)( please)?[.! ]*$/;

export function reply(who, text, memory) {
  if (crisis.test(plain(text))) return { lines: crisisLines };
  if (wipeChat.test(plain(text))) return { restart: 'chat' };
  if (wipeAll.test(plain(text))) return { restart: 'all' };
  const answer = (who === 'me' ? stephenReply : monsterReply)(text, memory);
  memory.mind.asked.push(plain(text));
  return answer;
}
