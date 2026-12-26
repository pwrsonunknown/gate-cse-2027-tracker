import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

if (!existsSync(path.join(rootDir, 'dist', 'index.html'))) {
  console.error('dist/index.html missing — run "npm run build" before packaging.');
  process.exit(1);
}

const ignorePatterns = [
  '^/node_modules($|/)',
  '^/android($|/)',
  '^/\\.github($|/)',
  '^/\\.git($|/)',
  '^/release-v2\\.0($|/)',
  '^/archive-mobile-sync($|/)',
  '^/scripts($|/)',
  '\\.apk$',
  '\\.aab$',
  '\\.lnk$',
  '^/capacitor\\.config\\.json$'
];

const outDir = process.env.PACKAGE_OUT || 'release-v2.0';

const packagerArgs = [
  '--yes',
  'electron-packager@17.1.2',
  '.',
  'GATE-CSE-2027-Tracker',
  '--platform=win32',
  '--arch=x64',
  `--out=${outDir}`,
  '--overwrite',
  ...ignorePatterns.map((p) => `--ignore=${p}`)
];

const npxCliCandidates = [
  path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js'),
  path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npx-cli.js')
];
const npxCli = npxCliCandidates.find((candidate) => existsSync(candidate));

const res = npxCli
  ? spawnSync(process.execPath, [npxCli, ...packagerArgs], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: false
    })
  : spawnSync('npx', packagerArgs, {
      cwd: rootDir,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });

process.exit(res.status ?? 1);
