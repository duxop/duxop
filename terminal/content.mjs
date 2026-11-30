// What the terminal knows, and what each command prints. Facts come from buildwithshivam.in
// (the portfolio repo's content/site.ts and content/home.ts); line counts from lines.json.
import { readFileSync } from 'node:fs';

const L = JSON.parse(readFileSync(new URL('./lines.json', import.meta.url), 'utf8'));
const fmt = (n) => n.toLocaleString('en-US');

const SITE = 'buildwithshivam.in';
const PROJECTS = [
  {
    slug: 'crusher-erp',
    cls: 'c1',
    status: 'in production',
    tag: 'runs 24/7',
    steps: ['database', 'api', 'web app', 'live'],
    result: 'runs a stone-crusher site, 24/7',
    about:
      'Billing and ERP for a stone-crusher site. Weighbridge readings, GST invoices, payments and a ledger in one system.',
    facts: ['955 tests'],
  },
  {
    slug: 'clinicxpert',
    cls: 'c2',
    status: 'in production',
    tag: '7 clinics',
    steps: ['database', 'api', 'web app', 'live'],
    result: 'runs in 7 clinics',
    about:
      "Clinic management, live. From the front desk to the doctor's room, one system instead of five.",
    facts: ['7 clinics live'],
  },
  {
    slug: 'shelfstack',
    cls: 'c3',
    status: 'in build',
    tag: 'on my phone every day',
    steps: ['database', 'ios app', 'widgets'],
    next: 'app store',
    result: 'in build, on my phone every day',
    about:
      "An iPhone app for the things in a routine that run out: supplements, skincare and check-ups. It reminds you, counts what's left and warns you before you run out.",
    facts: ['452 tests', '0 servers'],
  },
];

const STACK = [
  ['frontend', 'Next.js · React · JavaScript · Tailwind · TanStack · shadcn/ui · three.js'],
  ['backend', 'Node.js · Express · TypeScript · Zod · Socket.IO · JWT · WhatsApp · Razorpay'],
  ['data', 'PostgreSQL · Prisma · Databricks · Python'],
  ['ios', 'Swift 6 · GRDB'],
  ['devops', 'GitHub Actions · Docker · Terraform · AWS · GCP · Cloudflare · Nginx · Vitest'],
];

const CONTACT = [
  ['web', SITE],
  ['email', 'hello@buildwithshivam.in'],
  ['linkedin', 'linkedin.com/in/shivam-sangwan-414510173'],
  ['x', 'x.com/duxtsx'],
  ['résumé', `${SITE}/shivam-sangwan-resume.pdf`],
];

/** Breaks text into lines of at most `cols` characters; lines after the first get `indent`. */
const wrap = (text, cols, indent = '', first = indent) => {
  const out = [];
  let line = first;
  for (const word of text.split(' ')) {
    const pre = line.trim() ? line + ' ' : line;
    if ((pre + word).length > cols && line.trim()) {
      out.push(line);
      line = indent + word;
    } else line = pre + word;
  }
  out.push(line);
  return out;
};

/** A label in a column, then its value; a value too long for the line goes under it. */
const kv = (key, value, cols, w = 10) =>
  w + value.length <= cols ? [[[key.padEnd(w), 'd'], [value]]] : [[[key, 'd']], ' '.repeat(2) + value];

const BAR = 18;
const bar = (lang, n) => {
  const cells = Math.max(1, Math.round((n / L.total) * BAR));
  return [[lang.padEnd(12)], ['█'.repeat(cells), 'h'], ['░'.repeat(BAR - cells), 'd'], [fmt(n).padStart(9)]];
};
const byLanguage = (top) => {
  const all = Object.entries(L.languages);
  if (!top || all.length <= top) return all;
  const rest = all.slice(top - 1).reduce((s, [, n]) => s + n, 0);
  return [...all.slice(0, top - 1), ['other', rest]];
};
const totalLine = () => [['total'.padEnd(12)], [fmt(L.total), 'h'], [` lines in ${PROJECTS.length} projects`, 'd']];
const rule = () => ['─'.repeat(BAR + 21), 'd'];

const checks = (p) => [
  [' '],
  ...p.steps.flatMap((s) => [['✓', 'k'], [` ${s} `]]),
  ...(p.next ? [['○', 'd'], [` ${p.next}`, 'd']] : []),
];

/** The two panes of the animated header. */
export const hero = () => ({
  build: [
    { cmd: 'whoami' },
    { out: [['shivam sangwan'], [' · full-stack software engineer', 'd']], wait: 0.35 },
    { out: 'i build the whole system,', wait: 0.25 },
    { out: 'from the database to the deploy.', wait: 0.5 },
    { gap: true },
    ...PROJECTS.flatMap((p) => [
      { cmd: `build ${p.slug}` },
      { out: checks(p), wait: 0.3 },
      { out: [['  → ', 'd'], [p.result, 'd']], wait: 0.4 },
    ]),
    { prompt: true, cursor: true },
  ],
  work: [
    { cmd: 'ls -l ~/work' },
    ...PROJECTS.map((p) => ({
      out: [[p.slug.padEnd(14), p.cls], [p.status.padEnd(16), 'd'], [`${fmt(L.projects[p.slug])} lines`]],
      wait: 0.2,
    })),
    { gap: true },
    { cmd: 'loc ~/work --by-language' },
    ...byLanguage(6).map(([l, n]) => ({ out: bar(l, n) })),
    { out: [rule()] },
    { out: totalLine() },
    { prompt: true },
  ],
});

/** The commands. Each returns the lines it prints at a width of `cols` characters. */
const commands = {
  help: () => [
    [['type one of these:', 'd']],
    ...[
      ['whoami', 'who i am'],
      ['show work', 'what i have built'],
      ['show stack', 'what i build with'],
      ['show lines', 'lines of code, by language'],
      ['contact', 'how to reach me'],
    ].map(([c, what]) => [['  ' + c.padEnd(13), 'h'], [what, 'd']]),
  ],
  whoami: (cols) => [
    [['shivam sangwan'], [' · full-stack software engineer', 'd']],
    '',
    ...wrap('I build the whole system, from the database to the deploy.', cols),
    ...wrap('And I learn how the business works first, so the software fits the way people actually work.', cols).map((l) => [[l, 'd']]),
    '',
    [['two systems in production, one app in build. type ', 'd'], ['show work', 'h']],
  ],
  'show work': (cols) =>
    PROJECTS.flatMap((p, i) => [
      ...(i ? [''] : []),
      [[p.slug.padEnd(14), p.cls], [`${p.status} · ${p.tag}`, 'd']],
      ...wrap(p.about, cols, '  '),
      [['  ' + [`${fmt(L.projects[p.slug])} lines`, ...p.facts].join(' · '), 'd']],
      [['  → ', 'd'], [`${SITE}/work/${p.slug}`, 'h']],
    ]),
  'show stack': (cols) =>
    STACK.flatMap(([layer, tools]) => {
      const [first, ...rest] = wrap(tools, cols, ' '.repeat(10), '');
      return [[[layer.padEnd(10), 'd'], [first]], ...rest];
    }),
  'show lines': (cols) => [
    ...byLanguage().map(([l, n]) => bar(l, n)),
    [rule()],
    totalLine(),
    '',
    ...wrap(`Counted on ${L.counted}: non-blank lines on each project's main branch, without lockfiles, generated code, docs or data.`, cols).map((l) => [[l, 'd']]),
  ],
  contact: (cols) => CONTACT.flatMap(([k, v]) => kv(k, v, cols)),
};

/** The commands with a fold-out on the README, in order. */
export const menu = ['whoami', 'show work', 'show stack', 'show lines', 'contact'];

const ALIASES = {
  about: 'whoami', me: 'whoami', 'ask about me': 'whoami', 'who are you': 'whoami',
  ls: 'show work', work: 'show work', projects: 'show work', 'ls ~/work': 'show work', 'ls -l ~/work': 'show work',
  stack: 'show stack', lines: 'show lines', loc: 'show lines',
  '?': 'help', man: 'help', 'show help': 'help', email: 'contact', resume: 'contact', 'résumé': 'contact',
};
const SMALL = {
  hi: 'hi! type help to see what i can do.',
  hello: 'hello! type help to see what i can do.',
  pwd: '/home/shivam',
  ping: 'pong',
  exit: 'there is no exit. type help.',
  clear: '',
};

const asLines = (lines) => lines.map((l) => (l === '' ? { gap: true } : { out: l }));

/**
 * Answers one typed command. The input comes from a stranger, so only known commands are shown
 * back; anything else prints "command not found" without repeating what was typed.
 */
export function answer(raw) {
  const input =
    String(raw)
      .replace(/^\s*\$\s*/, '')
      .replace(/[^\x20-\x7e]/g, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .slice(0, 40) || 'help';
  const key = ALIASES[input] ?? input;
  if (commands[key]) return { known: true, shown: input, items: (cols) => [{ cmd: input }, ...asLines(commands[key](cols))] };
  if (key in SMALL) return { known: true, shown: input, items: () => [{ cmd: input }, ...asLines([SMALL[key]].filter(Boolean))] };
  if (input.startsWith('sudo')) return { known: true, shown: 'sudo …', items: () => [{ cmd: 'sudo …' }, { out: 'nice try.' }] };
  return {
    known: false,
    shown: null,
    items: () => [
      { out: [['$ ', 'h'], ['(an unknown command)', 'd']] },
      { out: [['command not found. type ', 'd'], ['help', 'h'], [' to see what i can do.', 'd']] },
    ],
  };
}

/** The same lines as plain text, for the reply on the issue. */
export const plain = (items) =>
  items
    .map((it) => (it.cmd !== undefined ? `$ ${it.cmd}` : it.gap ? '' : typeof it.out === 'string' ? it.out : it.out.map(([t]) => t).join('')))
    .join('\n')
    .replace(/\s+$/gm, '');

export { commands, SITE };
