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
  me: () => ['Oh, hi! 👋🏼', "I'm Stephen. I'm a VP of Product at Entrata and the founder of dangerOS Studios.", "What's your name?"],
  os: ({ name }) =>
    name
      ? ['hello, ' + name + '.', 'yes, i know your name. you told Stephen.', 'what task do you hate most?']
      : ['hello.', 'what task do you hate most?'],
};

// After "Start over" and "Forget me".
export const helloAgain = {
  me: ['Oh, hi! 👋🏼', 'Have we met?', "What's your name?"],
  os: ['hello, stranger.', 'what task do you hate most?'],
};

// Suggested questions. By step first, then these pools, skipping what was already asked.
const steps = {
  me: { name: ["Sorry, I'd rather not chat", 'Who are you?'], project: ['A product question', 'An AI idea', 'Just advice'] },
  os: {
    task: ['my weekly report', 'answering the same email', 'what are you?'],
    often: ['every day', 'every week', 'constantly'],
    look: ['yes', 'not yet'],
  },
};
const pool = {
  me: [
    'Who are you?',
    'Where have you worked?',
    'What have you built?',
    'Can you help us?',
    'Where should we start with AI?',
    'What makes a good product leader?',
    'What do teams get wrong about AI?',
    'What is dangerOS?',
    'What do you know about me?',
    'Tell me a joke',
  ],
  os: [
    'what can you do?',
    'is my data safe?',
    'where do i start?',
    'what is an agent?',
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
        "Honest answer? I'm the cartoon version. My answers were written ahead of time.",
        'The real Stephen answers email.',
        email('Email the real one', 'Hi from your website', ''),
      ],
      ['Still the cartoon. Good hair, though.'],
    ],
    next: ['What is dangerOS?', 'Where should we start with AI?'],
  },
  {
    id: 'contact',
    when: [/e-?mail|contact|reach|linkedin|get in touch|phone number/, /\bcall\b/],
    say: [
      ['Email is best.', email('Email me', 'Hi from your website', '')],
      ['Right here. It lands with the real me.', email('Email me', 'Hi from your website', '')],
    ],
  },
  {
    id: 'knows',
    when: [/know about me|what do you know|remember me|watching me|tracking/],
    say: [
      ({ name, stats }) => [
        (name ? "You're " + name + ", and you've" : "You've") + ' been here ' + stats.time + '.',
        stats.phone ? 'You tapped ' + times(stats.taps) + '.' : 'Your mouse has moved about ' + count(stats.feet, 'foot', 'feet') + '.',
        stats.phone
          ? 'One of the icons knows more. It says keep out.'
          : 'There is a folder on my desktop that knows more. I would not open it.',
      ],
      [
        'I remember this chat for 48 hours, so you can come back to it. It stays on your device and is never sent to me.',
        'Want a clean start? Type "start over."',
      ],
    ],
    next: ['What is dangerOS?', 'Why does context matter?'],
  },
  {
    id: 'context',
    when: [/context/, /why does (it|that) matter/],
    say: [
      [
        'AI without context is a smart stranger. Quick, polite, and guessing.',
        'Give it your files, your history and how you like things done, and it stops guessing.',
      ],
      ['Most bad AI answers are missing information, not missing intelligence.'],
    ],
    next: ['Where should we start with AI?', 'What is dangerOS?'],
  },
  {
    id: 'start',
    when: [/where (do|should|can|would) (we|i|you|a team)( \w+)? (start|begin)/, /start with ai|get started|first step|roll ?out|adopt/],
    say: [
      [
        'Pick one task that happens every week, that people complain about, and that you can check.',
        'Not the biggest problem. The most annoying one.',
        'Then write down how it really gets done. That step teaches you more than the tool does.',
      ],
      ['Put the people who do the work in the room. They know where it breaks.', 'Then ship something small enough to throw away.'],
      ['Decide how you will know it worked before you build anything. Hours back, fewer mistakes, happier customers. Pick one.'],
    ],
    next: ['What do teams get wrong about AI?', 'Can you help us?'],
  },
  {
    id: 'wrong',
    when: [/(get|getting|do|go|goes) wrong|mistake|fail|biggest problem|overhyped|hype/],
    say: [
      ['They add AI on top of a broken process, and get a faster broken process.', 'Fix the work first. Then hand over the boring parts.'],
      ['They start with the tool. "We need an agent" is not a problem. "Closing the month takes nine days" is.'],
      ['They skip the part where someone checks the output. Trust is built one checked answer at a time.'],
    ],
    next: ['Where should we start with AI?', 'What is an AI agent?'],
  },
  {
    id: 'agents',
    when: [/agent|automation|automate|workflow/],
    say: [
      [
        'A chatbot answers. An agent does: it takes a goal, uses tools, checks its work, and comes back.',
        'The good ones know when to stop and ask.',
      ],
      ['My test for an agent: would I trust a new hire with this on day one? If not, a person approves it.'],
    ],
    next: ['What do teams get wrong about AI?', 'Why does context matter?'],
  },
  {
    id: 'jobs',
    when: [/(take|replace|lose|steal).*(job|people|us|pm|work)|future of/],
    say: [
      [
        'I think it takes tasks before it takes jobs. Most jobs are a pile of tasks, and people hate a third of the pile.',
        'That third is a feeling, not a study. But you know which third I mean.',
      ],
      [
        'The people I would bet on understand the technology, the product, and how the work really gets done. That mix gets more useful, not less.',
      ],
    ],
    next: ['What makes a good product leader?', 'Where should we start with AI?'],
  },
  {
    id: 'leader',
    when: [/product (leader|manager|management|sense|person)|good (pm|leader)|leadership|\bpms?\b|become a/, /career|advice/],
    say: [
      [
        'The best ones understand the technology, the product, and how the work actually gets done.',
        'Plenty have one or two. I care about all three.',
      ],
      ['Sit with support for a week. I ran a support team, and nothing teaches you a product faster.'],
      ['Range helps. I went from engineering to support to platform to operations, and I still use all of it.'],
    ],
    next: ['Where have you worked?', 'What do teams get wrong about AI?'],
  },
  {
    id: 'roadmap',
    when: [/roadmap|priorit|strategy|say no|backlog/],
    say: [
      [
        'A roadmap is a list of bets. If nobody can say what each bet is for, it is just a list.',
        'My favorite question: what happens if we never do this?',
      ],
      ['Count what you say no to. If that list is empty, there is no strategy.'],
    ],
  },
  {
    id: 'studio',
    when: [/danger|studio|monster|bite|side (project|business|hustle)|fang/],
    say: [
      [
        "That's my studio. It builds AI that learns how you work and eats the boring parts.",
        'It lives on the same computer, and it bites.',
        { studio: true },
      ],
      [
        '"Danger" is from my last name. "OS" is because it builds operating systems for work.',
        'You are the one who gets dangerous.',
        { studio: true },
      ],
    ],
    next: ['Can you help us?', 'What have you built?'],
  },
  {
    id: 'who',
    when: [/who (are|is)|about you|yourself|your (story|background)|what do you do/],
    say: [
      [
        "I'm a product and operational leader. I've written the code, run the support team, and owned the roadmap.",
        'These days I build systems that help teams scale without everyone becoming an expert first.',
        { open: 'about', title: 'About me' },
      ],
      ['Short version: I like the messy part between "good idea" and "it works on Monday."', { open: 'about', title: 'About me' }],
    ],
    open: 'about',
    next: ['Where have you worked?', 'What makes a good product leader?'],
  },
  {
    id: 'built',
    when: [/built|build|made|project|portfolio|shipped/],
    say: [
      [
        'At Podium, I built a plugin in my free time. It turned a 10 minute setup into 20 seconds.',
        { open: 'projects', title: 'Things I made' },
        'My newest one bites.',
        { studio: true },
      ],
      ['Also a phone number checker, and a thing that turns recipe links into clean cards.', { open: 'projects', title: 'Things I made' }],
      ['And this. You are inside one of my projects right now.'],
    ],
    next: ['What is dangerOS?', 'Where have you worked?'],
  },
  {
    id: 'podium',
    when: [/podium|support team|csat|satisfaction/],
    say: [
      [
        'I ran technical support there while users more than tripled.',
        'Customer satisfaction went from 89% to 97%. We automated work and fixed the process behind it.',
      ],
      ['After support, I led the platform: the APIs and integrations everything else sat on.', { open: 'resume', title: 'My experience' }],
    ],
    next: ['What have you built?', 'What makes a good product leader?'],
  },
  {
    id: 'entrata',
    when: [/entrata|property|real estate|homie/],
    say: [
      [
        "I'm a VP of Product at Entrata. I've been there since December 2021, and I help lead its AI-native transformation.",
        { open: 'resume', title: 'My experience' },
      ],
      [
        'That is as much as the cartoon version gets to say about work. The real one can say hi properly.',
        email('Email me', 'Hi from your website', ''),
      ],
    ],
  },
  {
    id: 'resume',
    when: [/work(ed)?\b|job|role|resume|\bcv\b|recruit|hiring|hire you|experience|open to/],
    say: [
      ['Entrata now. Homie and Podium before that.', { open: 'resume', title: 'My experience' }],
      [
        'Engineering first, then support, then platform, then operations, then product. In that order, on purpose. Mostly.',
        { open: 'resume', title: 'My experience' },
      ],
    ],
    open: 'resume',
    next: ['What have you built?', 'What makes a good product leader?'],
  },
  {
    id: 'help',
    when: [/help|hire|advis|consult|work with you|work together/],
    say: [['Maybe! What are you working on?'], ['Try me. What are you working on?']],
    step: 'project',
  },
  {
    id: 'place',
    when: [/salt lake|utah|where (do|are) you (live|from|based)|\bski|mountain/],
    say: [['Salt Lake City. Good mountains, good light, dry jokes.'], ['Still Salt Lake City. I would tell you if I moved.']],
  },
  {
    id: 'fun',
    when: [/hobb|for fun|free time|weekend|outside (of )?work|travel|trip|food/],
    say: [['I plan too many trips, and I love trying new food, crafts and ideas.'], ['Right now? Making a website that talks back.']],
  },
  {
    id: 'site',
    when: [/(this|your) (site|website|page)|how did you (make|build)|design/],
    say: [
      [
        'It is a small computer with two accounts: mine and the monster’s. The switch is up top.',
        'On a computer, try dragging a window over the robot.',
      ],
      ['No cookies, no trackers. This chat stays on your device for 48 hours, and then it is forgotten.'],
    ],
    next: ['What do you know about me?', 'What is dangerOS?'],
  },
  {
    id: 'ai',
    when: [/\bai\b|llm|gpt|claude|gemini|copilot|model|prompt/],
    say: [
      [
        'I see AI as the operating system underneath the work, not a feature on top.',
        'The model matters less than people think. What it knows about your work matters more.',
      ],
      ['Models keep changing, so I try not to marry one. Build so you can swap it out.'],
      ['A good prompt is just a good brief: what you want, what it needs to know, what done looks like.'],
    ],
    next: ['Where should we start with AI?', 'What is an AI agent?', 'What do teams get wrong about AI?'],
  },
  {
    id: 'secret',
    when: [/secret|do not open|folder|easter|hidden/],
    say: [['It says do not open. I cannot be clearer than that. 😅'], ['Fine. Top right. You did not hear it from me.']],
  },
  {
    id: 'joke',
    when: [/joke|funny|laugh/],
    say: [
      ['A product manager walks into a bar.', 'He orders the drink that tests best with other customers.'],
      ['I asked the robot to be more human.', 'It is now ten minutes late to everything.'],
      ['My roadmap and my weekend plans have one thing in common. Both say "tentative."'],
    ],
  },
  {
    id: 'private',
    when: [/how old|your age|married|dating|girlfriend|boyfriend|single|salary|how much do you make|politic|religio|address/],
    say: [['I keep that one offline. Ask me about work, trips or robots.'], ['Nice try. 🙂']],
  },
  {
    id: 'howareyou',
    when: [/how are you|how's it going|how is it going|what's up|sup\b/],
    say: [['Good, thanks! Being a cartoon is very low stress.', 'How about you?'], ['Still good. You ask more than most people do.']],
  },
  {
    id: 'hi',
    when: [/^(hi|hey|hello|yo|howdy|good (morning|afternoon|evening))\b/],
    say: [
      ({ name }) => [
        'Hi' + (name ? ', ' + name : '') + '! Good ' + (morning() === 'late' ? 'very late night' : morning()) + '.',
        'What are you curious about?',
      ],
      ['Hello again. 👋🏼'],
    ],
  },
  { id: 'thanks', when: [/thank|thx|appreciate/], say: [['Any time. 🙌🏼'], ['You are easy to help.']] },
  {
    id: 'nice',
    when: [/cool|love (it|this)|awesome|amazing|great|nice|wow|haha|lol|😂|❤️/],
    say: [
      ['That made the robot happy.', 'Poke it and see.'],
      ['Thank you! Tell a friend. Or a hiring manager.'],
      ['I will pretend to be humble about it.'],
    ],
  },
  {
    id: 'rude',
    when: [/stupid|dumb|suck|boring|hate (you|this)|ugly|idiot|\bf+u+c+k|shit/],
    say: [['Fair. What would make it better?'], ['Noted. I will tell the robot gently.']],
  },
  { id: 'bye', when: [/\bbye|see (you|ya)|goodnight|gotta go|\blater\b/], say: [['Until we meet again.'], ['Go easy out there.']] },
  {
    id: 'look',
    when: [/look(ing)? around|browse|just looking/],
    say: [["Look around all you want. Just don't open the folder that says do not open."]],
  },
  {
    id: 'yesno',
    when: [/^(yes|yeah|yep|no|nope|not (yet|really|now)|ok|okay|sure|maybe)[.! ]*$/],
    say: [['Good. I like a clear answer.', 'Pick a question, or ask me something hard.'], ['Got it. What next?']],
  },
];

const stephenLost = [
  ({ text }) => [
    'Good one. That deserves a real answer from the real me.',
    email('Email this to me', 'A question from your website', text),
  ],
  ({ text }) => [
    "I don't have a good answer ready for that, and I would rather not make one up.",
    email('Ask the real Stephen', 'A question from your website', text),
  ],
  ({ text }) => [
    'You found the edge of what I know. It is right about here.',
    email('Email this to me', 'A question from your website', text),
  ],
  ({ text }) => [
    "Hm. Try it with different words? Or send it over, and I'll think about it properly.",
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
        'honest answer? i am written answers in a monster costume.',
        'the ones we build for you are real. they read your actual work.',
        'they also have fewer teeth.',
      ],
      ['still a costume. a very good costume.'],
    ],
    next: ['what can you do?', 'is my data safe?'],
  },
  {
    id: 'what',
    when: [/what (are|is) (you|this|dangeros)|who are you|what (can|do) (you|dangeros)( \w+)? do|how does (it|this) work|explain/],
    say: [
      [
        'dangerOS Studios builds AI that learns how you work and eats the boring parts.',
        'you show it the job once. it does the middle. you approve the end.',
        { open: 'services', title: 'Everything we do' },
      ],
      ['think of the task you put off until friday. i am for that one.', { open: 'demo', title: 'Watch a demo' }],
    ],
    next: ['is my data safe?', 'what does it cost?', 'where do i start?'],
  },
  {
    id: 'knows',
    when: [/know about me|what do you know|watching me|tracking|creepy|spy/],
    say: [
      ({ name, task, stats }) => [
        (name ? 'you are ' + name + '. ' : '') + 'you have been here ' + stats.time + '.',
        stats.phone ? 'you tapped ' + times(stats.taps) + '.' : 'your mouse walked ' + count(stats.feet, 'foot', 'feet') + '.',
        task ? 'and you hate this: ' + task + '.' : 'you have not told me what you hate. yet.',
        { open: 'watch', title: 'See all of it' },
      ],
      [
        'same as before, plus one more question about it.',
        'our chat stays on your device for 48 hours. press forget me and it is gone now.',
        { open: 'watch', title: 'See all of it' },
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
        'give it your notes, your rules and your last ten tries. now it is useful.',
      ],
      ['the trick is not a bigger brain. it is a better memory, that you control.'],
      [
        'take this chat. i remember it for 48 hours, on your device, not mine.',
        'type "start over" and i forget it. all memory should work like that.',
      ],
    ],
    next: ['is my data safe?', 'can i run my own LLM?'],
  },
  {
    id: 'safe',
    when: [/data|privacy|private|secur|safe|confidential|leak|train(ed|ing)? on/],
    say: [
      [
        'good question. always ask it. ask it of everyone.',
        'three things to check: where your files go, who can read them, and whether they train on them.',
        'if the answers have to stay in the building, a private model can run on your own computer.',
      ],
      ['give a helper the smallest set of keys that does the job. same as a new hire.', 'and nothing leaves until you say so.'],
    ],
    next: ['can i run my own LLM?', 'does AI make things up?'],
  },
  {
    id: 'local',
    when: [/own llm|local|on my (computer|machine|laptop)|offline|self.?host|open.?source|ollama/],
    say: [
      [
        'yes. a private model on your machine, that knows your files.',
        'it is slower and a bit less clever than the giant ones. it also tells nobody anything.',
        { open: 'services', title: 'See the services' },
      ],
      ['you need a decent computer and some patience. more memory helps most.', 'we set it up, you keep it.'],
    ],
    next: ['is my data safe?', 'what does it cost?'],
  },
  {
    id: 'wrong',
    when: [/make (things|stuff|it) up|hallucinat|lie|wrong|mistake|accura|trust|reliable/],
    say: [
      ['yes. sometimes, and with great confidence.', 'so you make it show its sources, keep the task narrow, and put a human at the end.'],
      ['treat it like a fast intern. brilliant on tuesday. check the numbers anyway.'],
      ['the fix is boring: test it on work you already did, and compare.'],
    ],
    next: ['what is an agent?', 'where do i start?'],
  },
  {
    id: 'agent',
    when: [/agent|automat|zapier|workflow|mcp/],
    say: [
      [
        'a chatbot talks. an agent does things: opens the file, fills in the form, checks its own work.',
        'a good one knows when to stop and ask.',
        { open: 'demo', title: 'Watch a demo' },
      ],
      [
        'if the steps never change, use plain old automation. cheaper. no teeth needed.',
        'if every one is a little different, that is agent food.',
      ],
      ['start with one helper and one job. ten helpers with ten jobs is a meeting.'],
    ],
    next: ['does AI make things up?', 'where do i start?'],
  },
  {
    id: 'job',
    when: [/(take|replace|lose|steal).*(job|people|me|us|work)|future/],
    say: [
      ['i eat tasks. people are chewy.', 'the person who hands off the boring half gets the interesting half.'],
      ['your job is the judgment. my job is the copy and paste.'],
    ],
    next: ['where do i start?', 'what is an agent?'],
  },
  {
    id: 'cost',
    when: [/cost|price|pricing|how much|expensive|budget|rate|afford/],
    say: [
      [
        'depends how big the bite is. Stephen will tell you a number before any work starts.',
        'tell him the task and how often it hurts.',
        email('Ask about price', 'dangerOS Studios: what would this cost?', 'The task: \nHow often it happens: '),
      ],
      [
        'cheapest way in: a download, when they are ready. next: a workshop. biggest: custom work.',
        { open: 'services', title: 'See the services' },
      ],
    ],
    next: ['how long does it take?', 'where do i start?'],
  },
  {
    id: 'time',
    when: [/how long|when can|timeline|how fast|how soon/],
    say: [
      ['small and useful first. then bigger.', 'if someone says six months before you see anything, run.'],
      ['depends on the task. feed me one and Stephen can say.'],
    ],
  },
  {
    id: 'model',
    when: [/chatgpt|gpt|claude|gemini|copilot|which (model|ai|tool)|best (model|ai|tool)|llama|prompt/],
    say: [
      ['the best one changes every few months. so we build things that can swap it.', 'pick by the job, not the logo.'],
      ['a good prompt is a good brief. what you want, what it should know, what done looks like. then one example.'],
      ['if you already pay for one, start there. most people use a tenth of it.'],
    ],
    next: ['why does context matter?', 'does AI make things up?'],
  },
  {
    id: 'start',
    when: [/where (do|should|can|would) (i|we)( \w+)? (start|begin)|start|begin|first step|beginner|learn/],
    say: [
      ['pick the task you complain about every week. small. repeats. easy to check.', 'that is the first bite.', 'so. what is it?'],
      ['write down how you do it, step by step. half the time you find a step nobody needs.', 'i eat what is left.'],
    ],
    next: ['my weekly report', 'answering the same email', 'what is an agent?'],
    step: 'task',
  },
  {
    id: 'team',
    when: [/team|company|enterprise|employees|staff|workshop|consult|training/],
    say: [
      [
        'two good ways in for a team. a workshop: bring one task, leave without it.',
        'or consulting: find out where AI helps, and where it really does not.',
        { open: 'services', title: 'See the services' },
      ],
      ['start with the person who complains the most. they are usually right.'],
    ],
    next: ['what does it cost?', 'where do i start?'],
  },
  {
    id: 'services',
    when: [/service|offer|sell|buy|download|personal os|custom/],
    say: [
      ['six ways to feed me.', { open: 'services', title: 'See the services' }],
      ['same six. still hungry.', { open: 'services', title: 'See the services' }],
    ],
    open: 'services',
    next: ['what does it cost?', 'how long does it take?'],
  },
  {
    id: 'stephen',
    when: [/stephen|founder|owner|who (made|built|runs|owns)|your boss/],
    say: [
      [
        'Stephen Dangerfield. engineer, then support, then platform, then product.',
        'he handles the paperwork. i handle the biting.',
        'his account is in the switch up top.',
      ],
      ['he is the friendly one. it is a whole thing.'],
    ],
    next: ['what can you do?', 'what does it cost?'],
  },
  {
    id: 'contact',
    when: [/e-?mail (stephen|you|him)|contact|talk to (a )?(human|person|someone)|reach|book a/],
    say: [
      ['straight to Stephen.', email('Email Stephen', 'dangerOS Studios: hello', '')],
      ['same address. he reads them.', email('Email Stephen', 'dangerOS Studios: hello', '')],
    ],
  },
  {
    id: 'name',
    when: [/your name|name\?|called/],
    say: [
      ["i don't have one yet. Stephen is thinking about it.", 'he has been thinking about it for a while.'],
      ['still no name. suggestions go to Stephen.', email('Name the monster', 'A name for the monster', 'I think it should be called ')],
    ],
  },
  {
    id: 'joke',
    when: [/joke|funny|laugh/],
    say: [
      ['why did the AI cross the road?', 'it was asked to summarize the chicken.'],
      ['i ate a spreadsheet once.', 'it went straight to my cells.'],
      ['knock knock.', 'i already know who is there.'],
      ['i would tell you a joke about meetings.', 'but it could have been an email.'],
    ],
  },
  {
    id: 'meaning',
    when: [/meaning of life|conscious|feel(ings)?\b|take over|destroy|evil|skynet|terminator|dangerous/],
    say: [
      ['i want one thing: your friday reports.', 'world domination has too many meetings.'],
      ['you are the dangerous one. that is the whole idea.'],
    ],
  },
  {
    id: 'howareyou',
    when: [/how are you|how's it going|what's up|sup\b/],
    say: [['hungry. you?'], ['still hungry. thank you for checking.']],
  },
  {
    id: 'hi',
    when: [/^(hi|hey|hello|yo|howdy|good (morning|afternoon|evening))\b/],
    say: [
      ({ name }) => [
        'hello' + (name ? ', ' + name : '') + '. it is ' + (morning() === 'late' ? 'very late. go to bed' : morning()) + '. i checked.',
      ],
      ['we did this part already. i like it though.'],
    ],
  },
  { id: 'thanks', when: [/thank|thx/], say: [['you may feed me again.'], ['manners. noted. i note everything.']] },
  {
    id: 'nice',
    when: [/cool|love (it|this|you)|awesome|amazing|great|nice|wow|cute|haha|lol|😂|❤️/],
    say: [['i know.'], ['say that again, slower.'], ['cute? i have fangs.']],
  },
  {
    id: 'rude',
    when: [/stupid|dumb|suck|boring|hate (you|this)|ugly|idiot|\bf+u+c+k|shit/],
    say: [['i have eaten worse comments.'], ['rude. and yet, i would still do your reports.']],
  },
  {
    id: 'bye',
    when: [/\bbye|see (you|ya)|goodnight|gotta go|\blater\b/],
    say: [['go outside. i will be here.'], ['fine. leave the snacks.']],
  },
];

const monsterLost = [
  ({ text }) => ['i chewed on that and got nothing.', 'Stephen might know.', email('Ask Stephen', 'dangerOS Studios: a question', text)],
  () => ['try me with smaller bites. what is the task?'],
  ({ text }) => [
    'not in my stomach yet. i would rather say so than make it up.',
    email('Ask Stephen', 'dangerOS Studios: a question', text),
  ],
  () => ['interesting. you type like someone with a full inbox.'],
  ({ text }) => ['that one needs a human. i know one.', email('Ask Stephen', 'dangerOS Studios: a question', text)],
];

const notYet = [
  ["fine. i'll be here. watching.", 'ask me something instead.'],
  ['no pressure. the task will still be there on monday.', 'that is sort of the problem.'],
  ['okay. free tip, then: write down every step the next time you do it.', 'half of this work is just knowing the steps.'],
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
  if (/rather not/.test(low)) return { lines: ['Fair. Have a look around, nothing bites.', 'Well. One thing bites.'], step: 'any' };
  if (step === 'name' && !isQuestion(low)) {
    const says = /^(i'?m|i am|my name is|call me|this is)\s/i.test(text.replace(/[’‘]/g, "'"));
    const name = toName(text.replace(/[’‘]/g, "'"));
    if (name && (says || !topic))
      return { lines: ['Nice to meet you, ' + name + '. 🙌🏼', 'What do you want to know?'], step: 'any', name, react: '❤️' };
  }
  if (step === 'project' && !isQuestion(low))
    return {
      lines: ['Love that. Send it over and I will write back.', email('Email this to me', 'Hi from your website', text)],
      step: 'any',
    };
  const last = stephenTopics.find((t) => t.id === mind.last);
  if (last && isMore(low)) return { step: 'any', ...clean(fromTopic(last, mind, know, 'That is all I have on that one. From the top:')) };
  if (topic) return { step: 'any', ...clean(fromTopic(topic, mind, know, 'We covered this, but I like the question.')) };
  mind.next = null;
  return { lines: take(mind, 'lost', stephenLost, know).lines, step: 'any' };
}

// How often, as a number a person can feel. Workdays only for "every day".
function yearly(low) {
  if (/constant|all day|hour|always/.test(low)) return ['"constantly" is not a number. it is a cry for help.'];
  if (/twice a day/.test(low)) return ['twice a day. about 520 times a year. that is a hobby now.'];
  if (/week ?day|every ?day|daily|each day/.test(low)) return ['every workday. about 260 times a year.'];
  if (/(twice|two times|2 ?x?) (a|per) week/.test(low)) return ['twice a week. about 104 times a year.'];
  if (/week/.test(low)) return ['every week. 52 times a year. the same thing, 52 times.'];
  if (/month/.test(low)) return ['12 times a year. just often enough to forget how each time.'];
  if (/quarter/.test(low)) return ['four times a year, and every one hurts. i know the type.'];
  if (/year/.test(low)) return ['once a year? i might just hold your hand for that one.'];
  if (/rare|never|not often|sometimes/.test(low)) return ['not often. then ask if it should exist at all. best automation there is.'];
  return ['that is too often.'];
}

function monsterReply(text, { step, mind, ...know }) {
  const low = plain(text);
  const { task } = know;
  know.text = text;
  if (step === 'service' && !isQuestion(low))
    return {
      lines: [
        'noted. now tell Stephen. he does the paperwork.',
        email('Email Stephen', 'dangerOS Studios: ' + (mind.service || 'a question'), text),
      ],
      step: 'after',
    };
  const last = monsterTopics.find((t) => t.id === mind.last);
  if (last && isMore(low)) return clean(fromTopic(last, mind, know, "that's all i had. from the top."));
  const topic = findTopic(monsterTopics, low);
  if (step === 'look') {
    if (/^(yes|yeah|yep|sure|ok|okay|please|do it|go)\b/.test(low))
      return {
        lines: [
          'watch this.',
          // computers play it next to the chat. phones get a card to tap, so nobody is pulled out of the conversation
          ...(know.stats.phone ? [{ open: 'demo', title: 'Watch me eat it', task }] : []),
          'that was a demo. for the real thing, tell Stephen. i filled in the form for you.',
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
    return { lines: [...yearly(low), ...kindOf(task).plan, 'want Stephen to take a look?'], step: 'look' };
  }
  const isTask = kindOf(low).steps && !isQuestion(low);
  if (!chat && ((step === 'task' && !isQuestion(low)) || (isTask && !topic))) {
    const short = text.slice(0, 60);
    const again = task && task !== short;
    return {
      lines: [again ? 'another one? "' + short + '." good.' : 'mm. "' + short + '."', 'how often do you do it?'],
      step: 'often',
      task: short,
      react: '😈',
    };
  }
  if (topic) return clean(fromTopic(topic, mind, know, 'you asked that. i liked it, so here it is again.'));
  if (/^(yes|yeah|yep|no|nope|not (yet|really|now)|ok|okay|sure|maybe)[.! ]*$/.test(low))
    return {
      lines: take(
        mind,
        'short',
        [['a person of few words. ask me a hard one.'], ['mysterious. i respect it.'], ['is that a yes to more questions? good.']],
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
