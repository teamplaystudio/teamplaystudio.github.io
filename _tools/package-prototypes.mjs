// Run locally with Node 22+. The private directory must be outside the website.
import { readFile, writeFile, mkdir, readdir, realpath, unlink } from 'node:fs/promises';
import { dirname, join, relative, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, webcrypto } from 'node:crypto';

const site = dirname(dirname(fileURLToPath(import.meta.url)));
const input = await realpath(process.argv[2]);
const outside = relative(site, input);
if (!outside.startsWith('..' + sep)) throw Error('Keep private files outside the website');
const output = join(site, 'vault');
const mime = { '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4' };
const template = await readFile(join(input, 'catalog.html'), 'utf8');
if (/<(?:script|iframe|object|embed)\b|\s(?:src|href|poster|on\w+)\s*=|\.apk\b/i.test(template)) {
  throw Error('Use only inert markup with data-file, data-poster, data-full and data-drive-id');
}
// Only generate download URLs for validated file IDs inside the sealed catalog.
const html = template.replace(/<a data-drive-id="([\w-]{10,100})"(?=[\s>])/g, (_, id) =>
  `<a href="https://drive.google.com/uc?export=download&amp;id=${id}" target="_blank" rel="noopener noreferrer"`
);
if (/\bdata-drive-id\b/i.test(html)) throw Error('Invalid Google Drive download marker');
const password = (await readFile(join(input, 'Haslo.txt'), 'utf8')).trim();
if (password.length < 20) throw Error('Use a passphrase of at least 20 characters');
const salt = randomBytes(16);
const subtle = webcrypto.subtle;
const material = await subtle.importKey('raw', Buffer.from(password), 'PBKDF2', false, ['deriveKey']);
const key = await subtle.deriveKey(
  {name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'}, material,
  {name:'AES-GCM', length:256}, false, ['encrypt']
);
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
  const file = randomBytes(16).toString('hex') + '.bin';
  await writeFile(join(output,file), await seal(name, bytes), {flag:'wx'});
  media[name] = {file,type};
}
if (!Object.keys(media).length) throw Error('No media found');
const json = JSON.stringify({html,media});
const manifest = await seal('teamplay-prototypes-v1', Buffer.from(json));
await writeFile(join(output,'catalog.bin'), Buffer.concat([salt,manifest]));
for (const file of old) {
  if (/^[0-9a-f]{32}\.bin$/.test(file)) await unlink(join(output,file));
}
console.log('Packaged',Object.keys(media).length,'protected media files.');
