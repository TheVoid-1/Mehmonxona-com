// Makes the web sizes of every photo in /photos.
// Run it after you add or change a photo:  npm run photos
// It never enlarges a photo: the biggest size made is the photo's own size.
import sharp from 'sharp';
import { readdir, mkdir, writeFile, readFile, rm, stat } from 'node:fs/promises';
import house from '../src/house.js';

const OUT = 'public/photos';
const INFO = 'src/photos.json';
const WIDTHS = [640, 960, 1440, 1920, 2560, 3200, 3840, 5120];
// The first-screen photos zoom and the first room fills more than the screen,
// so these keep their full size. All others are never shown wider than 3840 px.
const full = new Set([...house.day.map((d) => d.photo), house.rooms[0].photo]);
const only = process.argv.slice(2); // npm run photos -- room-lamp   (one photo)

await mkdir(OUT, { recursive: true });
const info = JSON.parse(await readFile(INFO, 'utf8').catch(() => '{}'));
const files = (await readdir('photos')).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f));
const names = files.map((f) => f.replace(/\.[^.]+$/, ''));

for (const old of Object.keys(info)) if (!names.includes(old)) {
  for (const w of info[old].widths) for (const t of ['avif', 'webp']) await rm(`${OUT}/${old}-${w}.${t}`, { force: true });
  for (const w of info[old].phone?.widths ?? []) for (const t of ['avif', 'webp']) await rm(`${OUT}/${old}-phone-${w}.${t}`, { force: true });
  delete info[old];
}

for (const [i, file] of files.entries()) {
  const name = names[i];
  if (only.length && !only.includes(name)) continue;
  const { mtimeMs, size } = await stat(`photos/${file}`);
  if (!only.length && info[name]?.bytes === size) continue; // unchanged
  const input = await sharp(`photos/${file}`).rotate().toColourspace('srgb').toBuffer({ resolveWithObject: true });
  const { width, height } = input.info;
  const most = full.has(name) ? width : Math.min(width, 3840);
  const widths = [...WIDTHS.filter((w) => w < most), most];
  await Promise.all(widths.map(async (w) => {
    const img = sharp(input.data).resize({ width: w, kernel: 'lanczos3' });
    await img.clone().avif({ quality: w > 3000 ? 50 : 56, effort: w > 3000 ? 2 : 3 }).toFile(`${OUT}/${name}-${w}.avif`);
    if (w <= 3840) await img.clone().webp({ quality: 80 }).toFile(`${OUT}/${name}-${w}.webp`);
  }));
  info[name] = { width, height, bytes: size, widths };

  // First-screen photos also get an upright crop around the tower for phones:
  // sharper there, and much lighter than the wide photo.
  const day = house.day.find((d) => d.photo === name);
  if (day && width / height > 0.9) {
    const w = Math.round(height * 0.9);
    const left = Math.round(Math.min(width - w, Math.max(0, day.tower.x * width - w * 0.65)));
    const sizes = [...[960, 1440, 1920, 2560].filter((n) => n < w), w];
    await Promise.all(sizes.map(async (n) => {
      const img = sharp(input.data).extract({ left, top: 0, width: w, height }).resize({ width: n });
      await img.clone().avif({ quality: 54, effort: 3 }).toFile(`${OUT}/${name}-phone-${n}.avif`);
      await img.clone().webp({ quality: 80 }).toFile(`${OUT}/${name}-phone-${n}.webp`);
    }));
    info[name].phone = { left, width: w, height, widths: sizes };
  }
  console.log(name, `${width}x${height}`, widths.join(' '));
}
await writeFile(INFO, JSON.stringify(info, null, 1) + '\n');
