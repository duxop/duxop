// Counts the owner's lines in each repo's main branch: every line (code, comments, docs and blank
// lines) that git blame gives to the owner, so a line changed many times counts once. Also the
// lines the owner added in the last 12 months, commit by commit, so there a line changed twice
// counts twice. The owner is each repo's `git config user.email`, read at run time and never saved.
// Skips lockfiles, generated code and binaries.
// Runs on the owner's Mac only (most repos are private). It writes totals only: no paths or code
// leave this script. A repo with a slug adds to that project; one without adds to the total only.
//   node terminal/count-lines.mjs crusher-erp=$HOME/Downloads/Projects/crusher $HOME/Downloads/Projects/portfolio ...
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const LANG = {
  ts: 'TypeScript', tsx: 'TypeScript', mts: 'TypeScript', cts: 'TypeScript',
  js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
  md: 'Markdown', mdc: 'Markdown', swift: 'Swift', html: 'HTML', sql: 'SQL', css: 'CSS',
  json: 'JSON', prisma: 'Prisma', py: 'Python', sh: 'Shell', yml: 'YAML', yaml: 'YAML',
  tf: 'Terraform', hcl: 'Terraform', tfvars: 'Terraform', tftpl: 'Terraform',
};
const SKIP =
  /(^|\/)(node_modules|dist|build|\.next|generated|__generated__|vendor|coverage)\/|\.min\.|\.d\.ts$|lock|\.resolved$|\.tsbuildinfo$|\.svg$/;
const add = (o, k, n) => (o[k] = (o[k] ?? 0) + n);

const projects = {};
const languages = {};
let total = 0;
let yearAdded = 0;
const args = process.argv.slice(2);
for (const arg of args) {
  const [slug, dir] = arg.includes('=') ? arg.split('=') : [null, arg];
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const me = git('config', 'user.email').trim();

  for (const path of git('grep', '-I', '-l', '', 'main', '--').trim().split('\n').map((p) => p.slice(5))) {
    if (SKIP.test(path)) continue;
    const blame = git('blame', '--line-porcelain', 'main', '--', path).split('\n');
    const mine = blame.filter((l) => l === `author-mail <${me}>`).length;
    add(languages, LANG[path.split('.').pop()] ?? 'other', mine);
    if (slug) add(projects, slug, mine);
    total += mine;
  }

  const log = git('log', 'main', '--no-merges', `--author=<${me}>`, '--since=12 months ago', '--numstat', '--format=');
  for (const row of log.split('\n')) {
    const [added, , path] = row.split('\t');
    if (path && added !== '-' && !SKIP.test(path)) yearAdded += Number(added);
  }
}

const file = new URL('./lines.json', import.meta.url);
const { commits } = JSON.parse(readFileSync(file, 'utf8'));
const sorted = Object.fromEntries(Object.entries(languages).filter(([, n]) => n).sort((a, b) => b[1] - a[1]));
const data = { total, repos: args.length, yearAdded, projects, languages: sorted, commits };
writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(JSON.stringify({ total, repos: args.length, yearAdded, projects, languages: sorted }, null, 2));
