// Runs in the GitHub Action when a visitor opens an issue titled "$ <command>". It prints the
// answer on the README and writes reply.md for the comment on the issue. The title is untrusted:
// it arrives through an environment variable, never inside a shell command.
import { writeFileSync } from 'node:fs';
import { plain } from './content.mjs';
import { NARROW, writeLast } from './last.mjs';

const { TITLE = '', LOGIN = '', ISSUE = '0' } = process.env;
const id = Number.parseInt(ISSUE, 10) || 0;
const a = writeLast({ input: TITLE, login: LOGIN, id });

const reply = [
  '```console',
  plain(a.items(NARROW)),
  '```',
  '',
  a.known
    ? 'The answer is on [github.com/duxop](https://github.com/duxop) now. Reload the page to see it. Type another command any time.'
    : 'Type `help` to see the commands, then open a new one.',
].join('\n');
writeFileSync('reply.md', reply + '\n');
console.log(a.known ? `answered: ${a.shown}` : 'answered: unknown command');
