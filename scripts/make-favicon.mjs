import sharp from 'sharp';
import pngToIco from 'png-to-ico';
import { writeFile } from 'node:fs/promises';

const bufs = [];
for (const s of [16, 32, 48]) {
  bufs.push(await sharp('icon.svg').resize(s, s).png().toBuffer());
}
await writeFile('favicon.ico', await pngToIco(bufs));
console.log('favicon.ico written');
