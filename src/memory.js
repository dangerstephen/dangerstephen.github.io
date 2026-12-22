// Remembers each chat for 48 hours after the visitor's last message, in their own browser. Nothing is sent anywhere.
// Nothing is kept until they write something. "Start over" and "Forget me" delete it right away.
// The site promises exactly this in several places. If it changes, change those first: see AGENTS.md.
const HOURS = 48;
const FORMAT = 1; // raise this when the shape of what is kept changes. Older chats are then dropped instead of breaking the page
const MOST = 200; // messages

const key = (who) => 'chat-' + who;

// Some browsers block this. Then the site forgets when you leave, and everything else still works.
const storage = (use) => {
  try {
    return use(window.localStorage);
  } catch {
    return null;
  }
};

// When a chat is forgotten. Null when the visitor has not written anything.
export const until = (log) => {
  const last = log.filter((m) => m.me).pop();
  return last ? last.at + HOURS * 3600000 : null;
};

export const drop = (who) => storage((s) => s.removeItem(key(who)));

// chat: { log, step, mind, name, task }
export function keep(who, chat) {
  if (!until(chat.log)) return drop(who);
  return storage((s) => s.setItem(key(who), JSON.stringify({ format: FORMAT, ...chat, log: chat.log.slice(-MOST) })));
}

export function recall(who) {
  const chat = storage((s) => JSON.parse(s.getItem(key(who))));
  if (!chat) return null;
  if (chat.format === FORMAT && Date.now() < until(chat.log)) return chat;
  drop(who);
  return null;
}
