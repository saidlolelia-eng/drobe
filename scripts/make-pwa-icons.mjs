import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const source = path.join(root, 'assets', 'icon.png');
const outDir = path.join(root, 'public', 'icons');
await fs.mkdir(outDir, { recursive: true });

const jobs = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'icon-maskable-512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
];

for (const job of jobs) {
  await sharp(source).resize(job.size, job.size, { fit: 'cover' }).png({ compressionLevel: 9 }).toFile(path.join(outDir, job.name));
  console.log(`wrote public/icons/${job.name} (${job.size}x${job.size})`);
}
