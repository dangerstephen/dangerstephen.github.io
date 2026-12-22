// Browsers leave a wrapped speech bubble as wide as it is allowed to be. Real chat bubbles hug their longest line.
// Use it as a ref: <p ref={hug}>. Measures the words, then sets the width.
export function hug(el) {
  if (!el) return;
  el.style.width = '';
  const shown = el.getBoundingClientRect().width;
  const text = el.firstChild;
  if (!shown || !text) return;
  const range = document.createRange();
  range.selectNode(text);
  const words = (range.getBoundingClientRect().width * el.offsetWidth) / shown; // undo any zoom in progress
  const style = getComputedStyle(el);
  const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  if (words > 4 && words + pad < el.offsetWidth - 1) el.style.width = Math.ceil(words + pad + 0.5) + 'px';
}
