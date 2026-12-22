import { options } from 'preact';

// Tidies the type in everything the app shows, so the content files can use the plain keys:
// curly quotes, and "AI-native" never splits across two lines.
export const curly = (text) =>
  text
    .replace(/(^|[\s(\[“])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[“])'(?=\S)/g, '$1‘')
    .replace(/'/g, '’')
    .replace(/\bAI-(?=\w)/g, 'AI\u2060-\u2060');

const before = options.vnode;
options.vnode = (node) => {
  const inside = node.props && node.props.children;
  if (typeof node.type === 'string' && inside != null) {
    const fix = (c) => (typeof c === 'string' && /['"]|AI-/.test(c) ? curly(c) : c);
    node.props.children = Array.isArray(inside) ? inside.map(fix) : fix(inside);
  }
  if (before) before(node);
};
