// Draws the README's pictures: the terminal (a wide and a phone version) and the "Play with it"
// button. Run it after a change to the content or the counts:  node terminal/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { session } from './content.mjs';
import { button, terminal } from './svg.mjs';

const IMG = new URL('../img/', import.meta.url);
mkdirSync(IMG, { recursive: true });
const save = (name, svg) => writeFileSync(new URL(name, IMG), svg);

const label =
  'A terminal session. whoami: Shivam Sangwan, full-stack software engineer: I build the whole system, from the database to the deploy. show work: Crusher ERP and ClinicXpert in production, Shelfstack in build, with their lines of code. Then the lines by language, the stack and how to reach me.';

save(
  'terminal.svg',
  terminal({
    cols: 100,
    panes: [{ items: session(100) }],
    status: { left: '[duxop] 0:shell*', right: 'click to visit buildwithshivam.in ↗' },
    label,
  }),
);
save(
  'terminal-narrow.svg',
  terminal({
    cols: 46,
    panes: [{ items: session(46) }],
    status: { left: '[duxop] 0:shell*', right: 'tap to visit the site ↗' },
    label,
  }),
);
save('play.svg', button({ label: 'Play with it', sub: 'type in the real terminal' }));
console.log('img/terminal.svg, img/terminal-narrow.svg, img/play.svg');
