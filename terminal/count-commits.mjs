// Reads the owner's commit counts from GitHub (the gh CLI must be signed in as the owner): every
// year since the account began, and the last 12 months. GitHub counts commits to each repo's
// default branch, private repos included. Saves only the two totals, into lines.json.
//   node terminal/count-commits.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const gql = (query) => JSON.parse(execFileSync('gh', ['api', 'graphql', '-f', `query=${query}`], { encoding: 'utf8' })).data.viewer;
const commits = (from, to) =>
  gql(`{viewer{contributionsCollection(from:"${from}",to:"${to}"){totalCommitContributions}}}`).contributionsCollection
    .totalCommitContributions;

const since = Number(gql('{viewer{createdAt}}').createdAt.slice(0, 4));
let total = 0;
for (let y = since; y <= new Date().getFullYear(); y++) total += commits(`${y}-01-01T00:00:00Z`, `${y}-12-31T23:59:59Z`);
const year = gql('{viewer{contributionsCollection{totalCommitContributions}}}').contributionsCollection.totalCommitContributions;

const file = new URL('./lines.json', import.meta.url);
const data = JSON.parse(readFileSync(file, 'utf8'));
data.commits = { total, year, counted: new Date().toISOString().slice(0, 10) };
writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(data.commits);
