// Lines for the robot (me) and the monster (os). Both always speak in lowercase.
export const lines = {
  hello: { me: 'harmless. mostly.', os: 'drag a file here. i bite.', osSmall: 'feed me. i bite.' },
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
  empty: 'feed me something first.',
  allDone: 'all done. go outside.',
  moreWork: 'more work showed up. typical.',
  approved: 'good human.',
  forgot: 'who are you?',
};

export const watching = {
  me: { title: 'noticing you', bold: 'You found it.', text: 'This never leaves the page. I just like company.' },
  os: {
    title: 'watching you',
    bold: 'Creepy? A little.',
    text: 'Good help pays attention, so you only explain things once. You see everything it knows, and it forgets when you say so.',
  },
};

const count = (n, one, many) => n + ' ' + (n === 1 ? one : many);

// The list in the "watching you" window. Every line must be true and must stay on the page.
export function notices(who, { time, clock, name, task, feet, taps, windows, fed, pokes, phone, late, weekend }) {
  const me = who === 'me';
  const walked = count(feet, 'foot', 'feet');
  const tapped = count(taps, 'time', 'times');
  const list = me
    ? [
        "you've been here " + time + '. thank you.',
        name ? "you're " + name + '. great name.' : 'i would love to know your name.',
        phone ? "you've tapped " + tapped + '. nice thumbs.' : 'your mouse has walked ' + walked + '. good job, little guy.',
        weekend ? "it's the weekend. you have good taste." : "it's " + clock + (late ? '. get some rest tonight.' : '. had any water?'),
      ]
    : [
        "you've been here " + time + '.',
        name ? "you're " + name + '.' : "you haven't told me your name. yet.",
        phone ? "you've tapped " + tapped + '. i felt every one.' : 'your mouse has traveled ' + walked + '.',
        weekend ? "it's the weekend. go outside." : "it's " + clock + (late ? '. go home.' : ". shouldn't you be working?"),
      ];
  if (windows) list.push('you opened ' + count(windows, 'window', 'windows') + (me ? '. curious. i like it.' : '. nosy.'));
  if (!me && task) list.push('you hate this: ' + task + '.');
  if (!me && fed) list.push('you fed me ' + count(fed, 'thing', 'things') + '. thank you.');
  if (pokes)
    list.push(
      me ? 'you booped me ' + count(pokes, 'time', 'times') + '.' : 'you poked my eye ' + count(pokes, 'time', 'times') + '. rude.',
    );
  return list;
}
