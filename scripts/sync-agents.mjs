#!/usr/bin/env node
// Generates .cursor/agents/*.md and .agents/agents/*.md from agents-src/*.md.
// Usage: node scripts/sync-agents.mjs [--check]
// Plain Node, no dependencies; works the same on Windows and macOS. Output is always LF.
import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'agents-src');
const checkOnly = process.argv.includes('--check');

process.on('uncaughtException', e => {
  console.error(`sync-agents: ${e.message}`);
  process.exit(1);
});

// Antigravity tool names taken from its subagent docs. Read-only agents get no run_command.
const ANTIGRAVITY_TOOLS = {
  readonly: ['view_file', 'grep_search'],
  verify: ['view_file', 'grep_search', 'run_command'],
};

const parse = (text, file) => {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing frontmatter`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const name = file.replace(/\.md$/, '');
  if (meta.name !== name) throw new Error(`${file}: name must equal filename (${name})`);
  if (!meta.description) throw new Error(`${file}: description required`);
  if (meta.description.length > 300) {
    throw new Error(`${file}: description over 300 chars (it is loaded into every chat)`);
  }
  if (!ANTIGRAVITY_TOOLS[meta.access]) throw new Error(`${file}: access must be readonly|verify`);
  return {meta, body: m[2].replace(/^\n+/, '').replace(/\s+$/, '') + '\n'};
};

const mark = file =>
  `# GENERATED from agents-src/${file} - do not edit; run: pnpm run sync:agents`;

const cursorFile = ({meta, body}, file) =>
  [
    '---',
    mark(file),
    `name: ${meta.name}`,
    `description: ${JSON.stringify(meta.description)}`,
    'model: inherit',
    `readonly: ${meta.access === 'readonly'}`,
    '---',
    '',
    body,
  ].join('\n');

const antigravityFile = ({meta, body}, file) =>
  [
    '---',
    mark(file),
    `name: ${meta.name}`,
    `description: ${JSON.stringify(meta.description)}`,
    'subagent: true',
    'mainAgent: false',
    'model: inherit',
    'tools:',
    ...ANTIGRAVITY_TOOLS[meta.access].map(t => `- ${t}`),
    '---',
    '',
    body,
  ].join('\n');

const files = readdirSync(srcDir)
  .filter(f => f.endsWith('.md'))
  .sort();
let drift = 0;
let written = 0;

for (const file of files) {
  const parsed = parse(readFileSync(join(srcDir, file), 'utf8'), file);
  const targets = [
    [`.cursor/agents/${file}`, cursorFile(parsed, file)],
    [`.agents/agents/${file}`, antigravityFile(parsed, file)],
  ];
  for (const [rel, content] of targets) {
    const target = join(root, rel);
    const current = existsSync(target)
      ? readFileSync(target, 'utf8').replace(/\r\n/g, '\n')
      : null;
    if (current === content) continue;
    if (checkOnly) {
      console.error(`DRIFT ${rel}`);
      drift++;
    } else {
      mkdirSync(dirname(target), {recursive: true});
      writeFileSync(target, content, 'utf8');
      console.log(`wrote ${rel}`);
      written++;
    }
  }
}

if (checkOnly && drift) {
  console.error('Generated agents are out of date. Run: pnpm run sync:agents');
  process.exit(1);
}
console.log(checkOnly ? 'agents in sync' : `done (${written} file(s) written)`);
