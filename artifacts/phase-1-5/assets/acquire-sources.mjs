// Asset preparation only; originals stay outside the distributed application.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';

const review = path.resolve(process.env.ASSET_WORK_DIRECTORY ?? '../Phase1_5_Kit/work-review');
await mkdir(`${review}/originals`, { recursive: true });
const sources = [
  ['cairo-street', 'File:Cairo streets (52781489878).jpg'],
  ['cairo-night', 'File:Cairo, Night in Cairo, Egypt.jpg'],
  ['metro-interior', 'File:Inside Cairo underground train.jpg'],
  ['cairo-traffic', 'File:Cairo traffic near Mohamed Naguib station in Egypt.jpg'],
  ['cairo-wakes-up', 'File:Cairo Wakes Up.webm'],
  ['desert-road', 'File:Cairo–Alexandria Desert Road-2019.webm'],
];
const url = new URL('https://commons.wikimedia.org/w/api.php');
Object.entries({ action: 'query', prop: 'imageinfo', iiprop: 'url|size|extmetadata', titles: sources.map(s => s[1]).join('|'), format: 'json' }).forEach(([key, value]) => url.searchParams.set(key, value));
const response = await fetch(url, { headers: { 'User-Agent': 'QamarPhase15AssetReview/1.0' } });
if (!response.ok) throw new Error(`Metadata HTTP ${response.status}`);
const raw = await response.json();
await writeFile('artifacts/phase-1-5/assets/commons-source-evidence.json', JSON.stringify(raw, null, 2));
const pages = Object.values(raw.query.pages);
const manifest = [];
for (const [id, title] of sources) {
  const source = pages.find(p => p.title === title)?.imageinfo?.[0];
  if (!source) throw new Error(`Missing source ${title}`);
  const clean = source.url.split('?')[0];
  const original = `${review}/originals/${id}${path.extname(new URL(clean).pathname)}`;
  let bytes = await readFile(original).catch(() => null);
  if (bytes?.length !== source.size) {
    await new Promise(resolve => setTimeout(resolve, 2500));
    let media = await fetch(clean, { headers: { 'User-Agent': 'QamarPhase15AssetReview/1.0' } });
    if (media.status === 429) {
      await new Promise(resolve => setTimeout(resolve, Math.min(60, Math.max(20, Number(media.headers.get('retry-after')) || 20)) * 1000));
      media = await fetch(clean, { headers: { 'User-Agent': 'QamarPhase15AssetReview/1.0' } });
    }
    if (!media.ok) { console.log(`${title}: HTTP ${media.status}, acquisition blocked`); continue; }
    bytes = Buffer.from(await media.arrayBuffer());
    if (bytes.length !== source.size) throw new Error(`${id}: source size mismatch`);
    await writeFile(original, bytes);
  }
  manifest.push({ id, title, originalFile: path.basename(original), source: source.descriptionurl, originalUrl: clean, sourceWidth: source.width, sourceHeight: source.height, sourceBytes: source.size, author: source.extmetadata.Artist?.value?.replace(/<[^>]*>/g, ''), license: source.extmetadata.LicenseShortName?.value, licenseUrl: source.extmetadata.LicenseUrl?.value, actualSourceDate: source.extmetadata.DateTimeOriginal?.value, status: 'ACQUIRED_NOT_REVIEWED' });
  console.log(`${id}: ${bytes.length} source bytes acquired`);
  await writeFile('artifacts/phase-1-5/assets/source-candidates.json', JSON.stringify(manifest, null, 2));
}
await writeFile('artifacts/phase-1-5/assets/source-candidates.json', JSON.stringify(manifest, null, 2));
