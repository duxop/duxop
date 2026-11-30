// The "last command" block on the README: the newest typed command and its answer. Each answer is
// a new file name (last-<issue>.svg), so GitHub's image cache never shows an old one.
import { readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { answer } from './content.mjs';
import { terminal } from './svg.mjs';

const ROOT = new URL('../', import.meta.url);
export const WIDE = 100;
export const NARROW = 46;

/** A picture that swaps to the narrow file on a phone. */
export const picture = (name, alt) => `<picture>
  <source media="(max-width: 600px)" srcset="img/${name}-narrow.svg">
  <img src="img/${name}.svg" alt="${alt.replace(/"/g, '&quot;')}">
</picture>`;

/** Writes the answer to `input` as the README's last command, and returns the answer. */
export function writeLast({ input, login, id }) {
  const a = answer(input);
  const who = /^[A-Za-z0-9-]{1,39}$/.test(login ?? '') ? login : null;
  const date = ` · ${new Date().toISOString().slice(0, 10)}`;
  const footer =
    id === 0
      ? [['nobody has typed a command yet. be the first ↑', 'd']]
      : [['typed by ', 'd'], [who ? `@${who}` : 'a visitor', 'h'], [date, 'd']];
  const label = a.shown ? `The last command typed on this terminal: ${a.shown}` : 'The last command typed on this terminal';

  for (const [suffix, cols] of [['', WIDE], ['-narrow', NARROW]]) {
    const items = [...a.items(cols), { gap: true }, { out: footer }];
    writeFileSync(new URL(`img/last-${id}${suffix}.svg`, ROOT), terminal({ panes: [{ items }], cols, label }));
  }
  for (const f of readdirSync(new URL('img/', ROOT))) {
    const m = f.match(/^last-(\d+)(-narrow)?\.svg$/);
    if (m && Number(m[1]) !== id) unlinkSync(new URL(`img/${f}`, ROOT));
  }

  const readme = new URL('README.md', ROOT);
  const block = `<!-- last:start -->\n${picture(`last-${id}`, label)}\n<!-- last:end -->`;
  writeFileSync(readme, readFileSync(readme, 'utf8').replace(/<!-- last:start -->[\s\S]*?<!-- last:end -->/, block));
  return a;
}
