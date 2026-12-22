// Between two numbers, never the same twice.
export const between = (low, high) => low + Math.random() * (high - low);

// How long the typing dots show before a message: 1 to 3 seconds. Longer messages take longer, and none take the same time.
export const typingTime = (text) => (text ? 1000 + Math.min(1, text.length / 90) * 1300 + between(0, 700) : between(1000, 1500));

// Times the way people say them.
const midnight = (ms) => new Date(ms).setHours(0, 0, 0, 0);
const weekday = (ms, length) => new Date(ms).toLocaleDateString('en-US', { weekday: length });

export const clock = (ms = Date.now()) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// Today, Yesterday or Saturday
export function dayOf(ms) {
  const days = Math.round((midnight(Date.now()) - midnight(ms)) / 86400000);
  return ['Today', 'Yesterday'][days] || weekday(ms, 'long');
}

// Mon Dec 21
export const today = () => new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '');

// wed 8:43 PM, for a moment in the next few days
export const soon = (ms) => weekday(ms, 'short').toLowerCase() + ' ' + clock(ms);
