// Lines for the robot (me) and the monster (os). Both always speak in lowercase, in sentences a person would say out loud.
export const lines = {
  // the robot belongs to Stephen. it is not Stephen.
  hello: { me: "hi! i'm his robot.", os: "got any boring work? i'm hungry.", osSmall: "got any boring work? i'm hungry." },
  // they have been here in the last 48 hours, and their chat is still there
  back: { me: 'hey, you came back!', os: "you're back! i saved your spot." },
  hint: "psst. there's a monster behind that switch.",
  idle: { me: 'still there? take your time.', os: 'you stopped moving. i noticed.' },
  pokes: {
    me: ['boop!', 'hey, that tickles.', "careful, that's my good screen.", 'okay, one more.'],
    os: ['ow! that was my eye.', "i'll remember that.", 'do that again and see what happens.', "that's your last warning."],
  },
  // someone grabbed the eye and is pulling it, and then let go
  tugs: {
    me: ["whoa, i'm getting dizzy.", 'hey, i was using those!', "careful, they're new.", 'wheee!'],
    os: ["hey, that's attached!", 'ow, ow, ow. let go.', 'you know i need that, right?', "that's my good eye!"],
  },
  freed: {
    me: ['okay, i can see again.', 'one more time?', 'is everything still in the right place?'],
    os: ['thank you. wow.', 'okay, that was kind of fun.', "don't ever do that again. okay, one more time."],
  },
  // the fifth poke is the easter egg
  fifthPoke: { me: "okay, we're friends now.", os: 'i ate your cursor.', osPhone: "that's five pokes. i counted." },
  afterFifth: { os: 'burp. okay, you can have it back.', osPhone: 'i count everything, by the way.' },
  chewing: (task, count) => ['mmm, ' + task + '.', 'crunchy.', 'you were doing this by hand?', 'all gone.'][count % 4],
  drag: { over: 'drop it!', near: 'ooh, is that for me?', dropped: 'hey, come back!' },
  empty: 'type a task first. boring ones taste best.',
  ready: "it's ready. want to check it first?",
  allDone: 'all done! go get some air.',
  moreWork: 'more work showed up. of course it did.',
  approved: 'good human.',
  forgot: 'wait, who are you?',
  // when a window lands on top of them and they move to the other side
  moved: {
    me: ['oh, sorry! scooting over.', 'i can stand over here.', "ooh, the light's better on this side.", 'are we playing a game?'],
    os: ['excuse me, i was standing there.', "you can't cover me up.", 'nice try.', 'i can still see you from here.'],
  },
  // what to expect, said when a window opens. The second line is for when it was already open.
  windows: {
    me: {
      msgs: ['go ahead, ask him anything.', "it's right here. go ahead and type."],
      about: ["this part's all about him.", "yep, that's still him."],
      resume: ["he's been busy.", "it's already open. it's the long one."],
      projects: ['i helped a little.', "it's over here!"],
      secret: ['you had one job.', "it's already open. that's the problem."],
      watch: ['i notice things.', "it's already open."],
    },
    os: {
      msgs: ['ask me anything about AI.', "i'm right here."],
      demo: ['watch closely, i eat fast.', 'okay, one more.'],
      watch: ["let's see how well i know you.", "it's already open. i'm still watching."],
      services: ["here's what we can do for you.", "it's right here. pick one."],
      start: ['back to the beginning.', "you're already here."],
    },
  },
  // said now and then when nothing else is happening
  ambient: {
    me: [
      'just thinking about roadmaps.',
      'beep. sorry, force of habit.',
      ({ clock }) => "it's " + clock + '. i checked twice.',
      ({ phone }) => (phone ? 'tap the switch up top to meet my cousin.' : "you can drag the windows around. i'll move."),
      ({ phone }) => (phone ? 'one of those icons says keep out.' : "there's a folder that says do not open.") + ' just saying.',
      ({ name }) => (name ? name + ' is a good name.' : "he'd love to know your name."),
      ({ phone }) => 'you can grab my eyes if you want. ' + (phone ? 'just pull.' : 'just drag.'),
      'my antenna is mostly for looks.',
    ],
    os: [
      'sorry, that was my stomach. i had a spreadsheet for lunch.',
      ({ feet, phone }) => (phone ? 'i felt that tap.' : 'your mouse has gone ' + count(feet, 'foot', 'feet') + ". where's it going?"),
      'someone is copying and pasting. i can smell it.',
      ({ task }) => (task ? "i'm still thinking about " + task + '.' : 'tell me about a task you hate.'),
      ({ clock }) => "it's " + clock + ". that's snack time.",
      ({ phone }) => (phone ? "whatever you do, don't pull my eye." : 'go on, try to cover me with a window.'),
      'i never blink first. okay, i blinked.',
      'stephen says i have to be nice.',
    ],
  },
  asleep: { me: 'zzz. beep. zzz.', os: 'zzz. spreadsheets. zzz.' },
  woke: { me: 'i was awake!', os: "i wasn't sleeping. i was digesting." },
};

// The robot's own little list. dangerOS has a whole file: see file.js
export const watching = {
  title: 'What I noticed',
  bold: 'You found me out.',
  text: 'None of this leaves your device. I just like the company.',
};

export const count = (n, one, many) => n + ' ' + (n === 1 ? one : many);
export const times = (n) => (n === 1 ? 'once' : n + ' times');

// Every line must be true, and must stay on the visitor's device.
export function notices({ time, clock, name, feet, taps, windows, pokes, tugs, phone, late, weekend, until }) {
  return [
    "you've been here for " + time + '. thank you!',
    name ? 'your name is ' + name + '. i like it.' : "i don't know your name yet. he'd love to know it.",
    phone
      ? "you've tapped " + times(taps) + '. good thumbs.'
      : 'your mouse has walked ' + count(feet, 'foot', 'feet') + '. good job, little guy.',
    weekend
      ? "it's the weekend. thanks for spending some of it here."
      : "it's " + clock + (late ? '. get some rest tonight.' : '. have you had any water?'),
    windows && "you've opened " + count(windows, 'window', 'windows') + '. i like curious people.',
    pokes && "you've booped me " + times(pokes) + '.',
    tugs && "you've pulled my eyes " + times(tugs) + ". they're fine.",
    until && "i'll remember you until " + until + '.',
  ].filter(Boolean);
}
