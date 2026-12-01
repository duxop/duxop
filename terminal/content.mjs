// What the README's terminal shows, as a fastfetch card and four commands. The facts are the ones on
// buildwithshivam.in (the portfolio repo's content/site.ts, home.ts and resume.ts); the counts come
// from lines.json (count-lines.mjs and count-commits.mjs), the logos from logos.json (Simple Icons, CC0).
import { readFileSync } from 'node:fs';
import { T } from './svg.mjs';

const json = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const L = json('./lines.json');
const LOGOS = json('./logos.json');
const fmt = (n) => n.toLocaleString('en-US');

const PROJECTS = [
  { slug: 'crusher-erp', cls: 'c1', live: true, tag: 'runs 24/7' },
  { slug: 'clinicxpert', cls: 'c2', live: true, tag: '7 clinics' },
  { slug: 'shelfstack', cls: 'c3', live: false, tag: 'on my phone every day' },
];

const STACK = [
  'nextdotjs', 'react', 'typescript', 'javascript', 'tailwindcss', 'reactquery', 'shadcnui', 'threedotjs',
  'nodedotjs', 'express', 'zod', 'socketdotio', 'jsonwebtokens', 'postgresql', 'prisma', 'python',
  'databricks', 'swift', 'githubactions', 'docker', 'terraform', 'amazonwebservices', 'googlecloud',
  'cloudflare', 'nginx', 'vitest', 'whatsapp', 'razorpay',
];

const ART = [' ███████  ███████', '██       ██      ', ' ██████   ██████ ', '      ██       ██', '███████  ███████ '];

/** Breaks text into lines of at most `cols` characters. */
const wrap = (text, cols) => {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && (line + ' ' + word).length > cols) {
      out.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  return [...out, line];
};

const dark = (hex) => {
  const v = parseInt(hex, 16);
  return 0.2126 * (v >> 16) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255) < 70;
};
const tech = (k) => ({ title: k, path: LOGOS.tech[k].path, color: dark(LOGOS.tech[k].hex) ? T.fg : `#${LOGOS.tech[k].hex}` });
const stroke = (d) => `<path d="${d}" fill="none" stroke="${T.pink}" stroke-width="2"/>`;
const fill = (d) => `<path d="${d}" fill="${T.pink}"/>`;

/** The contact links. A logo inside the terminal can't link anywhere (GitHub shows the SVG as
 * one image), so the README puts these under it, each its own image and link. */
export const CONTACT = [
  { id: 'linkedin', title: 'LinkedIn', href: 'https://www.linkedin.com/in/shivam-sangwan-414510173', inner: fill(LOGOS.social.linkedin) },
  { id: 'x', title: 'X', href: 'https://x.com/duxtsx', inner: fill(LOGOS.social.x) },
  { id: 'instagram', title: 'Instagram', href: 'https://www.instagram.com/dux.tsx/', inner: fill(LOGOS.social.instagram) },
  { id: 'github', title: 'GitHub', href: 'https://github.com/duxop', inner: fill(LOGOS.social.github) },
  { id: 'email', title: 'Email: hello@buildwithshivam.in', href: 'mailto:hello@buildwithshivam.in', inner: stroke('M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 7l9 6 9-6') },
  { id: 'web', title: 'buildwithshivam.in', href: 'https://buildwithshivam.in', inner: stroke('M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18') },
];

/** The whole session at a width of `cols` characters; under 60 the card stacks. */
export const session = (cols) => {
  const narrow = cols < 60;
  const keyW = 11;
  const valueCols = cols - keyW - (narrow ? 0 : 22);
  const [topLang, topN] = Object.entries(L.languages)[0];
  const kv = [
    ['role', 'full-stack software engineer'],
    ['builds', 'the whole system, database to deploy'],
    ['building', 'software since 2022'],
    ['education', 'BITS Pilani · B.E. Mechanical + M.Sc. Physics, 2023'],
    ['work', '2 in production · 1 in build'],
    ['commits', `${fmt(L.commits.total)} on GitHub · ${fmt(L.commits.year)} in the last 12 months`],
    ['code', `${fmt(L.total)} lines · ${Math.round((topN / L.total) * 100)}% ${topLang}`],
    ['site', 'buildwithshivam.in'],
  ];
  const rows = [
    [['shivam', 'p b'], ['@', 'd'], ['buildwithshivam', 'v b']],
    [['─'.repeat(22), 'd']],
    ...kv.flatMap(([k, v]) =>
      wrap(v, valueCols).map((part, i) => [[(i ? '' : k).padEnd(keyW), 'k b'], [part]]),
    ),
  ];

  const langs = Object.entries(L.languages);
  const top = langs.slice(0, 5);
  const other = langs.slice(5).reduce((s, [, v]) => s + v, 0);
  const meters = [...top, ['other', other]].map(([l, v]) => ({
    meter: { label: l, frac: v / L.total, value: fmt(v) },
  }));
  const commitLines = narrow
    ? [
        { out: [['commits'.padEnd(12)], [fmt(L.commits.total), 'y b'], [' on GitHub', 'd']] },
        { out: [[' '.repeat(12)], [fmt(L.commits.year), 'y b'], [' in the last 12 months', 'd']] },
        { out: [[' '.repeat(12)], [fmt(L.yearAdded), 'y b'], [' lines in 12 months', 'd']] },
      ]
    : [
        { out: [['commits'.padEnd(12)], [fmt(L.commits.total), 'y b'], [' on GitHub · ', 'd'], [fmt(L.commits.year), 'y b'], [' in the last 12 months', 'd']] },
        { out: [[' '.repeat(12)], [fmt(L.yearAdded), 'y b'], [' lines in the last 12 months', 'd']] },
      ];

  return [
    { cmd: 'fastfetch' },
    { fetch: { art: ART, rows, stacked: narrow, swatches: [T.line, T.red, T.green, T.yellow, T.purple, T.pink, T.cyan, T.fg] } },
    { gap: true },
    { cmd: 'ls ~/work' },
    ...PROJECTS.map((p) => ({
      out: [
        [`${p.slug}/`.padEnd(14), `${p.cls} b`],
        [(p.live ? '● production' : '◐ in build').padEnd(15), p.live ? 'g' : 'y'],
        [`${fmt(L.projects[p.slug])} lines`.padStart(13), 's'],
        ...(narrow ? [] : [[`   ${p.tag}`, 'd']]),
      ],
      wait: 0.15,
    })),
    { gap: true },
    { cmd: 'loc ~/work --by-language' },
    {
      panel: {
        title: 'my lines, by language',
        color: T.green,
        items: [...meters, { gap: true }, { out: [['total'.padEnd(12)], [fmt(L.total), 'y b'], [` lines in ${L.repos} repos`, 'd']] }, ...commitLines],
      },
    },
    { gap: true },
    { cmd: 'stack --icons' },
    { icons: STACK.map(tech) },
    { gap: true },
    { cmd: 'contact' },
    { out: [['↓ ', 'p b'], [narrow ? 'tap a logo under this window' : 'click a logo under this window: LinkedIn, X, Instagram, GitHub, email', 'd']] },
    { gap: true },
    { prompt: true, cursor: true, note: narrow ? '# tap: the website' : '# click anywhere to open buildwithshivam.in' },
  ];
};
