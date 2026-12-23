// Run locally with Node 22+. The private directory must be outside the website.
import { readFile, writeFile, mkdir, readdir, realpath, unlink } from 'node:fs/promises';
import { dirname, join, relative, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomBytes, webcrypto } from 'node:crypto';

const site = dirname(dirname(fileURLToPath(import.meta.url)));
const input = await realpath(process.argv[2]);
const outside = relative(site, input);
if (!outside.startsWith('..' + sep)) throw Error('Keep private files outside the website');
const output = join(site, 'vault');
const mime = { '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4' };
const template = await readFile(join(input, 'catalog.html'), 'utf8');
if (/<(?:script|iframe|object|embed)\b|\s(?:src|href|poster|on\w+)\s*=|\.apk\b/i.test(template)) {
  throw Error('Use only inert markup with data-file, data-poster, data-full, data-play and data-drive-id');
}
// Only generate download URLs for validated file IDs inside the sealed catalog.
let html = template.replace(/<a data-drive-id="([\w-]{10,100})"(?=[\s>])/g, (_, id) =>
  `<a href="https://drive.google.com/uc?export=download&amp;id=${id}" target="_blank" rel="noopener noreferrer"`
);
if (/\bdata-drive-id\b/i.test(html)) throw Error('Invalid Google Drive download marker');
// The public quiz opens directly in the catalog language. Keep destinations
// fixed here so a catalog template cannot supply arbitrary external URLs.
html = html.replace(/<a data-play="liga-(pl|en)"(?=[\s>])/g, (_, lang) =>
  `<a href="https://teamplay-liga.tobiasz-sieminski.chatgpt.site/?lang=${lang}" target="_blank" rel="noopener noreferrer"`
);
// Link only independently packaged games. A shared invite never contains the
// catalog passphrase. Keep even the game capability inside the sealed catalog.
for (const [marker, slug] of html.matchAll(/<a data-play="([a-z0-9-]+)"(?=[\s>])/g)) {
  const token = (await readFile(join(input, 'play', slug + '.key'), 'utf8')).trim();
  if (!/^[\w-]{43}$/.test(token)) throw Error('Invalid play key');
  const file = createHash('sha256').update(Buffer.from(token, 'base64url')).digest('hex').slice(0,32) + '.bin';
  await realpath(join(site, 'play', file));
  html = html.replace(marker, `<a href="./play/#${token}" target="_blank" rel="noopener noreferrer"`);
}
if (/\bdata-play\b/i.test(html)) throw Error('Invalid play marker');
const password = (await readFile(join(input, 'Haslo.txt'), 'utf8')).trim();
if (password.length < 20) throw Error('Use a passphrase of at least 20 characters');
const previous = process.argv.includes('--reuse-media') ? await readFile(join(output,'catalog.bin')) : null;
const salt = previous ? previous.subarray(0,16) : randomBytes(16);
const subtle = webcrypto.subtle;
const material = await subtle.importKey('raw', Buffer.from(password), 'PBKDF2', false, ['deriveKey']);
const key = await subtle.deriveKey(
  {name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'}, material,
  {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']
);
async function open(label, bytes) {
  return Buffer.from(await subtle.decrypt({
    name:'AES-GCM', iv:bytes.subarray(0,12), additionalData:Buffer.from(label)
  }, key, bytes.subarray(12)));
}
const existing = previous ? JSON.parse(await open('teamplay-prototypes-v1', previous.subarray(16))).media : {};
async function seal(label, data) {
  const iv = randomBytes(12);
  const bytes = await subtle.encrypt({name:'AES-GCM', iv, additionalData:Buffer.from(label)}, key, data);
  return Buffer.concat([iv, Buffer.from(bytes)]);
}
await mkdir(output, {recursive:true});
const old = await readdir(output);
const media = Object.create(null);
for (const [, name] of html.matchAll(/data-(?:file|poster|full)(?:-pl)?="([^"]+)"/g)) {
  if (media[name]) continue;
  const type = mime[extname(name)];
  if (!type || !/^[a-zA-Z0-9_/-]+\.(?:webp|jpg|png|mp4)$/.test(name)) throw Error('Unexpected media path');
  const bytes = await readFile(join(input,'media',name));
  const entry = existing[name];
  if (entry && entry.type === type && /^[0-9a-f]{32}\.bin$/.test(entry.file)) {
    const original = await open(name, await readFile(join(output,entry.file)));
    if (original.equals(bytes)) {
      media[name] = entry;
      continue;
    }
  }
  const file = randomBytes(16).toString('hex') + '.bin';
  await writeFile(join(output,file), await seal(name, bytes), {flag:'wx'});
  media[name] = {file,type};
}
if (!Object.keys(media).length) throw Error('No media found');
const json = JSON.stringify({html,media});
const manifest = await seal('teamplay-prototypes-v1', Buffer.from(json));
await writeFile(join(output,'catalog.bin'), Buffer.concat([salt,manifest]));
const used = new Set(Object.values(media).map(item => item.file));
for (const file of old) {
  if (!used.has(file) && /^[0-9a-f]{32}\.bin$/.test(file)) await unlink(join(output,file));
}
console.log('Packaged',Object.keys(media).length,'protected media files.');
