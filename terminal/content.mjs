// What the README's terminal shows: one session that runs whoami, show work, show lines,
// show stack and contact. The facts are the ones on buildwithshivam.in (the portfolio repo's
// content/site.ts and content/home.ts); the line counts come from lines.json.
import { readFileSync } from 'node:fs';

const L = JSON.parse(readFileSync(new URL('./lines.json', import.meta.url), 'utf8'));
const fmt = (n) => n.toLocaleString('en-US');

const SITE = 'buildwithshivam.in';
const PROJECTS = [
  {
    slug: 'crusher-erp',
    cls: 'c1',
    status: 'in production · runs 24/7',
    steps: ['database', 'api', 'web app', 'live'],
    about:
      'Billing and ERP for a stone-crusher site. Weighbridge readings, GST invoices, payments and a ledger in one system.',
    facts: ['955 tests'],
  },
  {
    slug: 'clinicxpert',
    cls: 'c2',
    status: 'in production · 7 clinics',
    steps: ['database', 'api', 'web app', 'live'],
    about: "Clinic management, live. From the front desk to the doctor's room, one system instead of five.",
    facts: ['7 clinics live'],
  },
  {
    slug: 'shelfstack',
    cls: 'c3',
    status: 'in build · on my phone every day',
    steps: ['database', 'ios app', 'widgets'],
    next: 'app store',
    about:
      "An iPhone app for the things in a routine that run out: supplements, skincare and check-ups. It reminds you, counts what's left and warns you before you run out.",
    facts: ['452 tests', '0 servers'],
  },
];

const STACK = [
  ['frontend', 'Next.js · React · JavaScript · Tailwind · TanStack · shadcn/ui · three.js'],
  ['backend', 'Node.js · Express · TypeScript · Zod · Socket.IO · JWT · WhatsApp · Razorpay'],
  ['data', 'PostgreSQL · Prisma · Databricks · Python'],
  ['devops', 'GitHub Actions · Docker · Terraform · AWS · GCP · Cloudflare · Nginx · Vitest'],
  ['ios', 'Swift 6 · GRDB'],
];

const CONTACT = [
  ['web', SITE],
  ['email', 'hello@buildwithshivam.in'],
  ['linkedin', 'linkedin.com/in/shivam-sangwan-414510173'],
  ['x', 'x.com/duxtsx'],
  ['github', 'github.com/duxop'],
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
  w + value.length <= cols ? [[[key.padEnd(w), 'd'], [value]]] : [[[key, 'd']], '  ' + value];

const BAR = 18;
const bar = (lang, n) => {
  const cells = Math.max(1, Math.round((n / L.total) * BAR));
  return [[lang.padEnd(12)], ['█'.repeat(cells), 'h'], ['░'.repeat(BAR - cells), 'd'], [fmt(n).padStart(9)]];
};
const byLanguage = (top) => {
  const all = Object.entries(L.languages);
  const rest = all.slice(top - 1).reduce((s, [, n]) => s + n, 0);
  return all.length <= top ? all : [...all.slice(0, top - 1), ['other', rest]];
};

const checks = (p) => [
  [' '],
  ...p.steps.flatMap((s) => [['✓', 'k'], [` ${s} `]]),
  ...(p.next ? [['○', 'd'], [` ${p.next}`, 'd']] : []),
];

/** Each command, and the lines it prints at a width of `cols` characters. */
const commands = {
  whoami: (cols) => [
    [['shivam sangwan'], [' · full-stack software engineer', 'd']],
    ...wrap('I build the whole system, from the database to the deploy.', cols),
    ...wrap('And I learn how the business works first, so the software fits the way people actually work.', cols).map((l) => [[l, 'd']]),
  ],
  'show work': (cols) =>
    PROJECTS.flatMap((p, i) => [
      ...(i ? [''] : []),
      [[p.slug.padEnd(14), p.cls], [p.status, 'd']],
      checks(p),
      ...wrap(p.about, cols, '  '),
      [['  ' + [`${fmt(L.projects[p.slug])} lines`, ...p.facts].join(' · '), 'd']],
      [['  → ', 'd'], [`${SITE}/work/${p.slug}`, 'h']],
    ]),
  'show lines': () => [
    ...byLanguage(6).map(([l, n]) => bar(l, n)),
    [['─'.repeat(BAR + 21), 'd']],
    [['total'.padEnd(12)], [fmt(L.total), 'h'], [` lines in ${PROJECTS.length} projects`, 'd']],
  ],
  'show stack': (cols) =>
    STACK.flatMap(([layer, tools]) => {
      const [first = '', ...rest] = wrap(tools, cols, ' '.repeat(10));
      return [[[layer.padEnd(10), 'd'], [first.slice(10)]], ...rest];
    }),
  contact: (cols) => CONTACT.flatMap(([k, v]) => kv(k, v, cols)),
};

/** The whole session, as the terminal's items, at a width of `cols` characters. */
export const session = (cols) => [
  ...Object.entries(commands).flatMap(([cmd, lines], i) => [
    ...(i ? [{ gap: true }] : []),
    { cmd },
    ...lines(cols).map((l) => (l === '' ? { gap: true } : { out: l, wait: 0.05 })),
  ]),
  { gap: true },
  { prompt: true, cursor: true },
];
