// Mask code for prose/link checks while preserving every UTF-16 offset/newline.
// Security-pattern checks must still inspect the original code, not this result.
const blank = (text) => text.replace(/[^\r\n]/g, ' ');
const tickEnd = (text, start) => {
  let end = start;
  while (text[end] === '`') end += 1;
  return end;
};
const escapedAt = (text, start) => {
  let slashes = 0;
  for (let i = start - 1; i >= 0 && text[i] === '\\'; i -= 1) slashes += 1;
  return slashes % 2 === 1;
};

export function maskMarkdownCode(markdown) {
  let fence = null;
  const lines = markdown.split('\n').map((line) => {
    if (fence) {
      const close = /^ {0,3}([`~]+)[ \t\r]*$/.exec(line);
      if (close && [...close[1]].every((char) => char === fence.char)
          && close[1].length >= fence.length) fence = null;
      return blank(line);
    }
    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (!open) return line;
    fence = Object.freeze({ char: open[1][0], length: open[1].length });
    return blank(line);
  });
  let result = lines.join('\n');
  let cursor = 0;
  while (cursor < result.length) {
    const start = result.indexOf('`', cursor);
    if (start < 0) break;
    const openingEnd = tickEnd(result, start);
    if (escapedAt(result, start)) { cursor = openingEnd; continue; }
    const width = openingEnd - start;
    // Inline spans belong to one block. Preserve soft line breaks, but never
    // let an unmatched tick hide links in a later paragraph/heading/list block.
    const boundary = /\r?\n[ \t]*\r?\n|\r?\n {0,3}(?:#{1,6}(?:[ \t]|$)|>|[-+*][ \t]|[0-9]+[.)][ \t])/g;
    boundary.lastIndex = openingEnd;
    const blockEnd = boundary.exec(result)?.index ?? result.length;
    let candidate = result.indexOf('`', openingEnd);
    let closingEnd = -1;
    while (candidate >= 0 && candidate < blockEnd) {
      const end = tickEnd(result, candidate);
      if (end - candidate === width) { closingEnd = end; break; }
      candidate = result.indexOf('`', end);
    }
    if (closingEnd < 0) { cursor = openingEnd; continue; }
    result = result.slice(0, start) + blank(result.slice(start, closingEnd))
      + result.slice(closingEnd);
    cursor = closingEnd;
  }
  return result;
}
