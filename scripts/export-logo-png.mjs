import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const variant of ['green', 'white']) {
  const base = path.join(root, 'public', 'branding', `hipanaw-logo-${variant}`);
  const output = await sharp(`${base}.svg`, { density: 1200 })
    .resize({ width: 2400 })
    .png()
    .toFile(`${base}.png`);
  console.log(`${base}.png: ${output.width} × ${output.height}, ${output.channels} channels`);
}
