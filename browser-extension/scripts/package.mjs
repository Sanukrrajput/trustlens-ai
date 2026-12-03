import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const extensionRoot = path.resolve(here, '..');
const staging = path.join(tmpdir(), `trustlens-extension-${process.pid}`);
const outputDir = path.resolve(extensionRoot, '..', 'dist');
const output = path.join(outputDir, 'trustlens-extension.zip');

const runtimeFiles = [
  'manifest.json',
  'popup.html',
  'popup.css',
  'popup.js',
  'lib/extract.js',
  'README.md',
  'icons/icon-16.png',
  'icons/icon-32.png',
  'icons/icon-48.png',
  'icons/icon-128.png',
];

rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
for (const relative of runtimeFiles) {
  const destination = path.join(staging, relative);
  mkdirSync(path.dirname(destination), { recursive: true });
  cpSync(path.join(extensionRoot, relative), destination);
}

mkdirSync(outputDir, { recursive: true });
rmSync(output, { force: true });

if (process.platform === 'win32') {
  const command = `Compress-Archive -Path '${staging}\\*' -DestinationPath '${output}' -Force`;
  execFileSync('powershell.exe', ['-NoProfile', '-Command', command], { stdio: 'inherit' });
} else {
  execFileSync('zip', ['-qr', output, '.'], { cwd: staging, stdio: 'inherit' });
}

rmSync(staging, { recursive: true, force: true });
console.log(`Packaged: ${output}`);
