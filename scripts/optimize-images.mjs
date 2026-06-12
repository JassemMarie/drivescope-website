import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

// Display widths come from the layout: hero shows ~920px, feature rows ~640px,
// safety strip ~760px. Each gets a 1x and a 2x (capped at native width).
const jobs = [
  { src: 'assets/treemap.png',      name: 'treemap',      widths: [920, 1670] },
  { src: 'assets/top-files.png',    name: 'top-files',    widths: [640, 1280] },
  { src: 'assets/by-type.png',      name: 'by-type',      widths: [640, 1280] },
  { src: 'assets/stale-files.png',  name: 'stale-files',  widths: [640, 1280] },
  { src: 'assets/safety-tiers.png', name: 'safety-tiers', widths: [760, 1159] },
];

await mkdir('assets/img', { recursive: true });
for (const j of jobs) {
  for (const w of j.widths) {
    const base = sharp(j.src).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 55 }).toFile(`assets/img/${j.name}-${w}.avif`);
    await base.clone().webp({ quality: 80 }).toFile(`assets/img/${j.name}-${w}.webp`);
    await base.clone().png({ compressionLevel: 9 }).toFile(`assets/img/${j.name}-${w}.png`);
    console.log(`${j.name}-${w} done`);
  }
}
