// Counts the lines of code in each project, the way the site counts them: non-blank lines in the
// files on the main branch, without lockfiles, generated code, docs, data or assets.
// Runs on the owner's Mac only (the project repos are private). It writes totals only: no repo
// names, paths or code leave this script.
//   node terminal/count-lines.mjs crusher-erp=~/Downloads/Projects/crusher ...
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const LANG = {
  ts: 'TypeScript', tsx: 'TypeScript', mts: 'TypeScript', cts: 'TypeScript',
  js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
  swift: 'Swift', sql: 'SQL', tf: 'Terraform', hcl: 'Terraform',
  css: 'CSS', py: 'Python', sh: 'Shell', prisma: 'Prisma',
};
const SKIP = /(^|\/)(node_modules|dist|build|\.next|generated|__generated__|vendor|coverage)\/|\.min\.|\.d\.ts$|lock/;

const projects = {};
const languages = {};
for (const arg of process.argv.slice(2)) {
  const [slug, dir] = arg.split('=');
  const out = execFileSync('git', ['-C', dir, 'grep', '-I', '-c', '-v', '-E', '^[[:space:]]*$', 'main', '--', '.'], {
    encoding: 'utf8',
    maxBuffer: 1 << 26,
  });
  const byLang = {};
  for (const row of out.trim().split('\n')) {
    const m = row.match(/^main:(.+):(\d+)$/);
    if (!m || SKIP.test(m[1])) continue;
    const lang = LANG[m[1].split('.').pop()];
    if (!lang) continue;
    byLang[lang] = (byLang[lang] ?? 0) + Number(m[2]);
  }
  projects[slug] = Object.values(byLang).reduce((a, b) => a + b, 0);
  for (const [l, n] of Object.entries(byLang)) languages[l] = (languages[l] ?? 0) + n;
}

const total = Object.values(projects).reduce((a, b) => a + b, 0);
const sorted = Object.fromEntries(Object.entries(languages).sort((a, b) => b[1] - a[1]));
const counted = new Date().toISOString().slice(0, 10);
writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify({ counted, total, projects, languages: sorted }, null, 2) + '\n');
console.log(JSON.stringify({ total, projects, languages: sorted }, null, 2));
