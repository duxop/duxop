// Draws the README's pictures: the terminal (a wide and a phone version) and the "Play with it"
// button. Run it after a change to the content or the counts:  node terminal/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { CONTACT, session } from './content.mjs';
import { button, terminal, tile } from './svg.mjs';

const IMG = new URL('../img/', import.meta.url);
mkdirSync(IMG, { recursive: true });
const save = (name, svg) => writeFileSync(new URL(name, IMG), svg);

const label =
  'A terminal runs fastfetch: Shivam Sangwan, full-stack software engineer, building software since 2022, BITS Pilani. Then his three projects with their lines of code, the lines by language and his GitHub commits, his stack as logos, and his social links.';
const title = 'shivam@buildwithshivam: ~';

save('terminal.svg', terminal({ cols: 100, items: session(100), label, title }));
save('terminal-narrow.svg', terminal({ cols: 46, items: session(46), label, title }));
save('play.svg', button({ label: 'Play with it', sub: 'type in the real terminal' }));
for (const c of CONTACT) save(`contact-${c.id}.svg`, tile(c));
console.log('img/terminal.svg, img/terminal-narrow.svg, img/play.svg, img/contact-*.svg');
