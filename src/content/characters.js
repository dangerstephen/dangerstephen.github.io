// Lines for the robot (me) and the monster (os). Both always speak in lowercase.
export const lines = {
  // the robot belongs to Stephen. it is not Stephen.
  hello: { me: "i'm with him.", os: 'drag a file here. i bite.', osSmall: 'feed me. i bite.' },
  // they have been here in the last 48 hours, and their chat is still there
  back: { me: 'oh, you came back. hi.', os: 'you came back. i kept your spot.' },
  hint: 'psst. my other half is up there.',
  idle: { me: 'still there? no rush.', os: 'you stopped moving. i noticed.' },
  pokes: {
    me: ['boop!', 'that tickles.', 'please mind the screen.', 'one more. do it.'],
    os: ['ow. that was my eye.', 'i will remember that.', 'do it again. see what happens.', 'last warning.'],
  },
  // the fifth poke is the easter egg
  fifthPoke: { me: 'okay. we are friends now.', os: 'i ate your cursor.', osPhone: 'five pokes. i counted.' },
  afterFifth: { os: 'burp. here you go.', osPhone: 'i count everything.' },
  chewing: (task, count) => ['mm. ' + task + '.', 'crunchy.', 'you did this by hand?', 'gone. forever.'][count % 4],
  drag: { over: 'drop it.', near: 'ooh. gimme.', dropped: 'tease.' },
  empty: 'type a task first. a boring one.',
  ready: 'all yours. check it first.',
  allDone: 'all done. go outside.',
  moreWork: 'more work showed up. typical.',
  approved: 'good human.',
  forgot: 'who are you?',
  // when a window lands on top of them and they move to the other side
  moved: {
    me: ['oh! sorry. scooting over.', 'i can stand here too.', 'this side is nice. better light.', 'are we playing a game?'],
    os: ['excuse me. i was standing there.', 'you cannot cover me.', 'nice try.', 'i can see you from here too.'],
  },
  // what to expect, said when a window opens. The second line is for when it was already open.
  windows: {
    me: {
      msgs: ['ask him something hard.', 'right here. type away.'],
      about: ['this is the human part.', 'still him.'],
      resume: ['he has been busy.', 'it is this one. the long one.'],
      projects: ['i helped. a little.', 'over here!'],
      secret: ['you had one job.', 'it is already open. that is the problem.'],
      watch: ['i was only noticing.', 'already noticing.'],
    },
    os: {
      msgs: ['ask me about AI. a real question.', 'i am right here.'],
      demo: ['watch closely. i chew fast.', 'fine. one more.'],
      watch: ['everything i know. live.', 'already watching. look here.'],
      services: ['six ways to feed me.', 'still six.'],
      start: ['back to the start.', 'you are here.'],
    },
  },
  // said now and then when nothing else is happening
  ambient: {
    me: [
      'just thinking about roadmaps.',
      'beep. sorry. habit.',
      ({ clock }) => 'it is ' + clock + '. i checked twice.',
      ({ phone }) => (phone ? 'try the switch up top. my cousin lives there.' : 'you can move the windows. i will get out of the way.'),
      ({ phone }) => (phone ? 'one of those icons says keep out.' : 'the folder says do not open.') + ' i am just reading it out loud.',
      ({ name }) => (name ? name + ' is a good name.' : 'he would like to know your name.'),
      'i do not sleep. okay, i do sleep.',
      'my antenna is mostly for looks.',
    ],
    os: [
      'my stomach made a noise. it was a spreadsheet.',
      ({ feet, phone }) => (phone ? 'i felt that tap.' : 'your mouse has gone ' + feet + ' feet. where is it going?'),
      'someone is copying and pasting. i can smell it.',
      ({ task }) => (task ? 'still thinking about ' + task + '.' : 'tell me what you hate.'),
      ({ clock }) => clock + '. snack time.',
      ({ phone }) => (phone ? 'poke me. see what happens.' : 'try to cover me with a window. go on.'),
      'i never blink first. okay, i blinked.',
      'stephen says i have to be nice.',
    ],
  },
  asleep: { me: 'zzz. beep. zzz.', os: 'zzz. reports. zzz.' },
  woke: { me: 'i was awake!', os: 'i was not sleeping. i was digesting.' },
};

export const watching = {
  me: { title: 'What I noticed', bold: 'You found it.', text: 'This never leaves your device. I just like company.' },
  os: {
    title: 'What it knows',
    intro: 'this is all of it. live.',
    bold: 'Creepy? A little.',
    text: 'Good help pays attention, so you only explain things once. You see everything it knows, and it forgets when you say so.',
  },
};

export const count = (n, one, many) => n + ' ' + (n === 1 ? one : many);
export const times = (n) => (n === 1 ? 'once' : n + ' times');

// The list in the "watching you" window. Every line must be true and must stay on the visitor's device.
export function notices(who, { time, clock, name, task, feet, taps, windows, fed, pokes, phone, late, weekend, until }) {
  const me = who === 'me';
  const walked = count(feet, 'foot', 'feet');
  const list = me
    ? [
        "you've been here " + time + '. thank you.',
        name ? "you're " + name + '. great name.' : 'i would love to know your name.',
        phone ? "you've tapped " + times(taps) + '. nice thumbs.' : 'your mouse has walked ' + walked + '. good job, little guy.',
        weekend ? "it's the weekend. you have good taste." : "it's " + clock + (late ? '. get some rest tonight.' : '. had any water?'),
      ]
    : [
        "you've been here " + time + '.',
        name ? "you're " + name + '.' : "you haven't told me your name. yet.",
        phone
          ? "you've tapped " + times(taps) + (taps === 1 ? '. i felt it.' : '. i felt every one.')
          : 'your mouse has traveled ' + walked + '.',
        weekend ? "it's the weekend. go outside." : "it's " + clock + (late ? '. go home.' : ". shouldn't you be working?"),
      ];
  if (windows) list.push('you opened ' + count(windows, 'window', 'windows') + (me ? '. curious. i like it.' : '. nosy.'));
  if (!me && task) list.push('you hate this: ' + task + '.');
  if (!me && fed) list.push('you fed me ' + count(fed, 'thing', 'things') + '. thank you.');
  if (pokes) list.push(me ? 'you booped me ' + times(pokes) + '.' : 'you poked my eye ' + times(pokes) + '. rude.');
  if (until) list.push((me ? "i'll remember you until " : 'i remember you until ') + until + '.');
  return list;
}
