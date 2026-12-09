// Counts the owner's lines of code in each repo's main branch: every line (comments and blank lines
// included) in a file of a language in LANG that git blame gives to the owner, so a line changed
// many times counts once. Also the lines the owner added in the last 12 months, commit by commit,
// so there a line changed twice counts twice. And the owner's commits on main, merges included. (GitHub's own commit count needs a
// token that can write to every repo, so the count comes from the same repos as the lines.)
// The owner is each repo's `git config user.email`, read at run time and never saved.
// Counts code only: a file whose extension is not in LANG (Markdown, JSON, text) does not count.
// Skips lockfiles, generated code and binaries.
// Runs on the owner's Mac only (most repos are private). It writes totals only: no paths or code
// leave this script. A repo with a slug adds to that project; one without adds to the total only.
//   node terminal/count-lines.mjs crusher-erp=$HOME/Downloads/Projects/crusher $HOME/Downloads/Projects/portfolio ...
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const LANG = {
  ts: 'TypeScript', tsx: 'TypeScript', mts: 'TypeScript', cts: 'TypeScript',
  js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
  swift: 'Swift', kt: 'Kotlin', kts: 'Kotlin', html: 'HTML', sql: 'SQL', css: 'CSS',
  prisma: 'Prisma', py: 'Python', sh: 'Shell', yml: 'YAML', yaml: 'YAML',
  tf: 'Terraform', hcl: 'Terraform', tfvars: 'Terraform', tftpl: 'Terraform',
};
const SKIP =
  /(^|\/)(node_modules|dist|build|\.next|generated|__generated__|vendor|coverage)\/|\.min\.|\.d\.ts$|lock|\.resolved$|\.tsbuildinfo$|\.svg$/;
const add = (o, k, n) => (o[k] = (o[k] ?? 0) + n);
const lang = (path) => LANG[path.split('.').pop()];

const projects = {};
const languages = {};
let total = 0;
let yearAdded = 0;
let commits = 0;
const args = process.argv.slice(2);
for (const arg of args) {
  const [slug, dir] = arg.includes('=') ? arg.split('=') : [null, arg];
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const me = git('config', 'user.email').trim();
  commits += Number(git('rev-list', '--count', `--author=<${me}>`, 'main'));

  for (const path of git('grep', '-I', '-l', '', 'main', '--').trim().split('\n').map((p) => p.slice(5))) {
    if (SKIP.test(path) || !lang(path)) continue;
    const blame = git('blame', '--line-porcelain', 'main', '--', path).split('\n');
    const mine = blame.filter((l) => l === `author-mail <${me}>`).length;
    add(languages, lang(path), mine);
    if (slug) add(projects, slug, mine);
    total += mine;
  }

  const log = git('log', 'main', '--no-merges', `--author=<${me}>`, '--since=12 months ago', '--numstat', '--format=');
  for (const row of log.split('\n')) {
    const [added, , path] = row.split('\t');
    if (path && added !== '-' && !SKIP.test(path) && lang(path)) yearAdded += Number(added);
  }
}

const sorted = Object.fromEntries(Object.entries(languages).filter(([, n]) => n).sort((a, b) => b[1] - a[1]));
const data = { total, repos: args.length, yearAdded, commits, projects, languages: sorted };
writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
console.log(JSON.stringify(data, null, 2));
