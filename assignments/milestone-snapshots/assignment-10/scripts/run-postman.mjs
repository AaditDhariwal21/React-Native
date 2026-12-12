// Runs the CampusStore Postman collection against the Supabase project in .env
// using Newman (Postman's command-line runner) and saves a REDACTED log.
//
//   npm run test:api                       → full collection (reads, denied writes, availability)
//   npm run test:api -- --hidden           → only the Availability folder, expecting 0 rows
//                                            (run after hiding the product in the SQL Editor)
//   npm run test:api -- --restored         → only the Availability folder, expecting 1 row
//
// The publishable key is read from .env, passed to Newman as an environment
// variable and replaced with "<redacted>" before anything is written to disk.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readEnv() {
  const file = path.join(root, '.env');
  if (!fs.existsSync(file)) {
    console.error('No .env file. Copy .env.example to .env and fill in your Supabase URL and publishable key.');
    process.exit(1);
  }
  const env = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
  return env;
}

const env = readEnv();
const baseUrl = (env.EXPO_PUBLIC_SUPABASE_URL ?? '').replace(/\/+$/, '');
const key = env.EXPO_PUBLIC_SUPABASE_KEY ?? '';
if (!baseUrl || !key) {
  console.error('EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY must both be set in .env');
  process.exit(1);
}
if (/^sb_secret_|service_role/i.test(key)) {
  console.error('Refusing to run: that looks like a SECRET key. Use the publishable key (sb_publishable_…).');
  process.exit(1);
}

const mode = process.argv.includes('--hidden') ? 'hidden' : process.argv.includes('--restored') ? 'restored' : 'full';
const args = [
  '--yes',
  'newman@6',
  'run',
  // relative paths (cwd = project root): a space in the folder path would break the
  // Windows shell that npx needs
  'postman/CampusStore.postman_collection.json',
  '-e',
  'postman/CampusStore.postman_environment.json',
  '--env-var',
  `baseUrl=${baseUrl}`,
  '--env-var',
  `publishableKey=${key}`,
  '--color',
  'off',
  '--disable-unicode',
];
if (mode !== 'full') {
  args.push('--folder', 'Availability', '--env-var', `expectedRows=${mode === 'hidden' ? 0 : 1}`);
}

const result = spawnSync('npx', args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
const redact = (text) =>
  (text ?? '')
    .split(key)
    .join('<redacted>')
    .split(/\r?\n/)
    .filter((line) => !line.startsWith('npm warn'))
    .join('\n');
const output = redact(result.stdout) + redact(result.stderr);
process.stdout.write(output);

const outDir = path.join(root, 'database', 'evidence', 'hosted');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `postman-${mode}.txt`);
const header =
  `# Postman collection run with Newman — ${mode}\n` +
  `# baseUrl = ${baseUrl} · apikey = publishable key (redacted)\n` +
  `# ${new Date().toISOString()}\n\n`;
fs.writeFileSync(outFile, header + output);
console.log(`\nSaved redacted log → ${path.relative(root, outFile)}`);
process.exit(result.status ?? 1);
