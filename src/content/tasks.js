// What the monster knows about common boring work. The first match wins.
//   plan   what it says in the chat once it knows the task
//   steps  the pretend steps in the "live demo" window. Always shown under the demo label.
const kinds = [
  {
    when: /e-?mail|inbox|repl(y|ies)|newsletter/,
    plan: [
      "i'd read the replies you already sent, then draft new ones that sound like you.",
      "the weird ones go in a pile marked 'human'.",
    ],
    steps: ['read how you usually reply', 'threw out the junk', 'drafted the easy ones', 'left the weird ones for you'],
  },
  {
    when: /schedul|calendar|booking|reschedul/,
    plan: [
      "i'd learn your rules first. no meetings at lunch, that kind of thing.",
      "then i'd suggest times, and you'd only see the ones you need to decide on.",
    ],
    steps: ['learned your calendar rules', 'found three open times', 'wrote the invite', 'protected your lunch'],
  },
  {
    when: /meeting|agenda|minutes|standup|1:1|one on one/,
    plan: [
      "i'd read the notes from last time, find what nobody finished, and write the agenda.",
      "afterwards, i'd turn all that talking into a list of who does what.",
    ],
    steps: ["read last week's notes", 'found what nobody finished', 'wrote the agenda', 'made a one-page brief'],
  },
  {
    when: /report|status|update|dashboard|metrics|kpi|slides?|deck|presentation/,
    plan: [
      "i'd look at your last few, pull the new numbers, and write it in your style.",
      "and i'd flag any number that looks wrong, before your boss does.",
    ],
    steps: ['opened your last few reports', 'pulled the new numbers', 'wrote it in your style', 'flagged a number that looks off'],
  },
  {
    when: /expense|receipt|invoice|billing|payroll|bookkeep|accounting|tax/,
    plan: ["i'd read each one, sort it, and match it to the right place.", "it's money, though, so you'd still press the last button."],
    steps: ['read every receipt', 'sorted them by type', 'matched the totals', 'set aside two odd ones'],
  },
  {
    when: /spreadsheet|excel|sheet|data entry|copy.?past|csv|typing/,
    plan: ["copy and paste is my favorite snack. i'd watch you do it once.", "then i'd do the rest, and check every row twice."],
    steps: ['watched you do it once', 'matched every column', 'moved every row', 'checked them twice'],
  },
  {
    when: /ticket|support|customer|complain|help desk|faq/,
    plan: [
      "i'd sort them, draft answers to the easy ones, and hand you the angry ones with notes.",
      'the notes matter most. a lot of teams skip that part.',
    ],
    steps: ['read the new tickets', 'sorted them by problem', 'drafted the easy answers', 'left you the tricky ones'],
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
      "i'd learn your voice from things you've already written, then draft from your notes.",
      "if anyone could've written it, i'd throw it out.",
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
    plan: ["i'd take the chores: tests, notes, tidy-ups, the ticket nobody wants.", "you'd still review it, though. always review it."],
    steps: ['read the ticket', 'found the right file', 'made a small change', 'wrote the note for review'],
  },
  {
    when: /hinge|tinder|bumble|grindr|dating|swip(e|ing)/,
    plan: ["i can't go on the dates for you. people notice the teeth.", 'i could help you figure out what to say first, though.'],
    steps: ['read your profile', 'fixed two typos', 'came up with a good opener', 'left the rest to you'],
  },
  {
    when: /dish|laundry|clean|cook|grocer|kids|dog|cat/,
    plan: ["i don't have hands, so that one's a problem.", 'i can do the list, the plan and the reminders, though.'],
    steps: ['looked for my hands', 'found none', 'made you a list instead', 'set a reminder'],
  },
];

const anyKind = {
  plan: [
    'show me how you do it once, start to finish. most people skip that part.',
    "then i'd do the boring parts, and you'd check it at the end.",
  ],
  steps: null,
};

export const kindOf = (task) => kinds.find((k) => k.when.test(task.toLowerCase())) || anyKind;
