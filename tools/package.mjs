#!/usr/bin/env node
// Builds the download for users:
//   dist/ayaz/                 ready-to-use folder (copy into Wallpaper Engine's myprojects)
//   dist/ayaz-v<version>.zip   the same folder zipped (drag into Lively, or attach to a GitHub release)
//
// Only runtime files go in: index.html, src/, scenes/ (without _template), the
// host manifests at the root, preview.jpg, LICENSE and README. No dev tooling.
import { deflateRawSync } from 'node:zlib';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, relative, sep } from 'node:path';
import { buildManifests } from './build-manifests.mjs';
import { packageJson, path, sceneIdsFromIndex } from './lib/project.mjs';

const version = packageJson().version;
const DIST = path('dist');
const OUT = join(DIST, 'ayaz');

// 1. Host manifests must be current, otherwise the package would lie about its options.
const manifests = buildManifests();
for (const [rel, obj] of Object.entries(manifests)) {
  const current = existsSync(path(rel)) ? readFileSync(path(rel), 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== `${JSON.stringify(obj, null, 2)}\n`) {
    console.error(`✗ ${rel} is out of date — run \`npm run build:manifests\` first.`);
    process.exit(1);
  }
}

// 2. Assemble the folder.
rmSync(DIST, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const copy = (from, to = from) => cpSync(path(from), join(OUT, to), { recursive: true });

copy('index.html');
copy('src');
for (const id of sceneIdsFromIndex()) copy(join('scenes', id));
for (const rel of Object.keys(manifests)) copy(rel, rel.replace(/^hosts\//, ''));
copy(join('docs', 'cover.jpg'), 'preview.jpg');
copy('LICENSE');
copy('README.md');

// 3. Zip it (store + deflate, no dependencies).
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else files.push(full);
  }
})(OUT);

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Fixed timestamp (2026-01-01 00:00) so the same sources give the same zip.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

const locals = [];
const centrals = [];
let offset = 0;
for (const file of files) {
  const name = Buffer.from(relative(OUT, file).split(sep).join('/'), 'utf8');
  const data = readFileSync(file);
  const deflated = deflateRawSync(data, { level: 9 });
  const useDeflate = deflated.length < data.length;
  const body = useDeflate ? deflated : data;
  const crc = crc32(data);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(useDeflate ? 8 : 0, 8);
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);
  locals.push(local, name, body);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(useDeflate ? 8 : 0, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(body.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(offset, 42);
  centrals.push(central, name);

  offset += local.length + name.length + body.length;
}
const centralSize = centrals.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);

const zipName = `ayaz-v${version}.zip`;
writeFileSync(join(DIST, zipName), Buffer.concat([...locals, ...centrals, end]));
console.log(`✓ dist/ayaz/ (${files.length} files)`);
console.log(`✓ dist/${zipName}`);
