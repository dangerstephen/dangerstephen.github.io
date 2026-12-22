// What the monster knows about common boring work. The first match wins.
//   plan   what it says in the chat once it knows the task
//   steps  the pretend steps in the "live demo" window. Always shown under the demo label.
const kinds = [
  {
    when: /e-?mail|inbox|repl(y|ies)|newsletter/,
    plan: [
      "i'd read the replies you already sent, then draft new ones that sound like you.",
      "the weird ones stay in a pile marked 'human'.",
    ],
    steps: ['read how you usually reply', 'threw out the noise', 'drafted the easy ones', 'left the weird ones for you'],
  },
  {
    when: /schedul|calendar|booking|reschedul/,
    plan: [
      "i'd learn your rules first. no meetings at lunch, that kind of thing.",
      'then i offer times, and you only see the ones that need a decision.',
    ],
    steps: ['learned your calendar rules', 'found three open times', 'wrote the invite', 'protected your lunch'],
  },
  {
    when: /meeting|agenda|minutes|standup|1:1|one on one/,
    plan: [
      "i'd read last time's notes, find the loose ends, and write the agenda.",
      'afterwards i turn the talking into a list of who does what.',
    ],
    steps: ["read last week's notes", 'found the loose ends', 'wrote the agenda', 'made a one-page brief'],
  },
  {
    when: /report|status|update|dashboard|metrics|kpi|slides?|deck|presentation/,
    plan: [
      "i'd look at your last few, pull the new numbers, and write it the way you do.",
      'and i flag any number that looks wrong before your boss does.',
    ],
    steps: ['opened your last few reports', 'pulled the new numbers', 'wrote it the way you do', 'flagged a number that looks off'],
  },
  {
    when: /expense|receipt|invoice|billing|payroll|bookkeep|accounting|tax/,
    plan: [
      "i'd read each one, sort it, and match it to the right place.",
      'money needs a human at the end, so you still press the button.',
    ],
    steps: ['read every receipt', 'sorted them by type', 'matched the totals', 'set aside two odd ones'],
  },
  {
    when: /spreadsheet|excel|sheet|data entry|copy.?past|csv|typing/,
    plan: [
      "copy and paste is my favorite snack. i'd watch you do it once.",
      "then i do the rest, and check every row twice. you can't say that.",
    ],
    steps: ['watched you do it once', 'matched every column', 'moved every row', 'checked them twice'],
  },
  {
    when: /ticket|support|customer|complain|help desk|faq/,
    plan: [
      "i'd sort them, answer the ones with a known answer, and pass on the angry ones with notes.",
      'the trick is good notes. most teams skip that part.',
    ],
    steps: ['read the new tickets', 'sorted them by problem', 'drafted the known answers', 'passed on the tricky ones'],
  },
  {
    when: /crm|sales|lead|prospect|follow.?up|pipeline|outreach/,
    plan: ["i'd update the records from your calls, then draft the follow-ups you keep forgetting.", 'you decide who gets one.'],
    steps: ['read the call notes', 'updated the records', 'found who went quiet', 'drafted the follow-ups'],
  },
  {
    when: /hir(e|ing)|resume|candidate|interview|onboard|recruit/,
    plan: ["i'd handle the scheduling, the reminders and the paperwork.", "picking the person is your job. i don't choose humans."],
    steps: ['collected the paperwork', 'booked the calls', 'wrote the welcome note', 'left the decision to you'],
  },
  {
    when: /social|post|content|blog|caption|marketing|writing|copy/,
    plan: [
      "i'd learn your voice from things you already wrote, then draft from your notes.",
      'if it could have been written by anyone, i throw it out.',
    ],
    steps: ['read your old writing', 'found your habits', 'wrote three drafts', 'threw out the boring one'],
  },
  {
    when: /research|read|summar|search|find|document|pdf|contract/,
    plan: ["i'd read all of it and show you where each answer came from.", "no source, no answer. that's the rule."],
    steps: ['read every page', 'marked what matters', 'wrote the short version', 'linked each line to its page'],
  },
  {
    when: /cod(e|ing)|bug|test|deploy|jira|docs|documentation|backlog/,
    plan: ["i'd take the chores: tests, notes, tidy-ups, the ticket nobody wants.", 'you still review it. always review it.'],
    steps: ['read the ticket', 'found the right file', 'made a small change', 'wrote the note for review'],
  },
  {
    when: /dish|laundry|clean|cook|grocer|kids|dog|cat/,
    plan: ['i have no hands. that one is a real problem for me.', 'but i can do the list, the plan and the reminders.'],
    steps: ['looked for my hands', 'found none', 'made you a list instead', 'set a reminder'],
  },
];

const anyKind = {
  plan: [
    "show me how you do it once, start to finish. that's the part most people skip.",
    'then i do the boring middle, and you check the end.',
  ],
  steps: null,
};

export const kindOf = (task) => kinds.find((k) => k.when.test(task.toLowerCase())) || anyKind;
