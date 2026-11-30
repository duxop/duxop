// Draws the README's pictures: the animated header and one picture per command in the menu.
// Run it after a change to the content or the counts:  node terminal/build.mjs
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { answer, hero, menu } from './content.mjs';
import { NARROW, WIDE, writeLast } from './last.mjs';
import { terminal } from './svg.mjs';

const IMG = new URL('../img/', import.meta.url);
if (!existsSync(IMG)) mkdirSync(IMG);
const save = (name, svg) => writeFileSync(new URL(name, IMG), svg);

const h = hero();
const label =
  'A terminal in two panes. Left: whoami prints Shivam Sangwan, full-stack software engineer: I build the whole system, from the database to the deploy. Then it builds Crusher ERP, ClinicXpert and Shelfstack. Right: the three projects with their lines of code, and the lines by language.';
save(
  'hero.svg',
  terminal({
    layout: 'split',
    cols: 48,
    panes: [{ items: h.build }, { items: h.work, start: 2.4 }],
    status: { left: '[duxop] 0:build 1:work*', right: 'click a command below, or type your own ↓' },
    label,
  }),
);
save(
  'hero-narrow.svg',
  terminal({
    cols: NARROW,
    panes: [{ items: h.build }, { items: h.work, start: 2.4 }],
    status: { left: '[duxop] 0:build 1:work*', right: 'try a command ↓' },
    label,
  }),
);

for (const cmd of menu) {
  const file = cmd.replace(/ /g, '-');
  const a = answer(cmd);
  save(`${file}.svg`, terminal({ panes: [{ items: a.items(WIDE) }], cols: WIDE, animate: false, label: `$ ${cmd}` }));
  save(`${file}-narrow.svg`, terminal({ panes: [{ items: a.items(NARROW) }], cols: NARROW, animate: false, label: `$ ${cmd}` }));
}

// The last-command block starts with "help" until a visitor types something.
if (!readdirSync(IMG).some((f) => f.startsWith('last-'))) writeLast({ input: 'help', login: null, id: 0 });
console.log(readdirSync(IMG).join('\n'));
