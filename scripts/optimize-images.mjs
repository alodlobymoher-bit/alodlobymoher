// Pre-sizes the bundled brand photos so they are served as small static files.
// Run again after adding or replacing a .jpg in public/images.
import { mkdir, readdir } from 'node:fs/promises';
import sharp from 'sharp';

const source = 'public/images';
await mkdir(`${source}/opt`, { recursive: true });
for (const file of (await readdir(source)).filter((f) => f.endsWith('.jpg'))) {
  for (const width of [640, 1280]) {
    const out = `${source}/opt/${file.replace('.jpg', '')}-${width}.webp`;
    const info = await sharp(`${source}/${file}`).resize({ width, withoutEnlargement: true }).webp({ quality: 76 }).toFile(out);
    console.log(out, `${Math.round(info.size / 1024)} KB`);
  }
}
