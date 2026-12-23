// Run from the site repository with node _tools/check-privacy.mjs.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, dirname, relative} from 'node:path';
import {Script} from 'node:vm';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = file => readFileSync(join(root, file), 'utf8');
const policy = read('privacy.html');
const ids = [...policy.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate ID');
const requireTarget = id => assert.ok(ids.includes(id), 'Missing #'+id);
const packages = new Map();
for (const lang of ['en','pl']) {
  const match = policy.match(new RegExp('<article id="'+lang+'"[^>]*>([\\s\\S]*?)</article>'));
  assert.ok(match, lang);
  const article = match[1];
  assert.ok(article.includes('contact@teamplaystudio.com') && article.includes('support@teamplaystudio.com'));
  assert.ok(article.includes('TEAMPLAY TOBIASZ SIEMIŃSKI'));
  const sections = [...article.matchAll(/<section id="([a-z0-9-]+)"(?: data-package="([^"]+)")?>/g)];
  const names = new Set();
  for (const [,id,pkg] of sections) {
    assert.ok(id.startsWith(lang+'-'),id);
    assert.ok(article.includes('href="#'+id+'"'), 'Missing navigation link for '+id);
    const key = id.slice(3);
    if(pkg) {
      assert.match(pkg, /^com\.teamplay\.[a-z][a-z0-9_.]+$/);
      assert.ok(!names.has(pkg),'Duplicate package '+pkg);
      names.add(pkg);
    }
    if(lang==='en') packages.set(key,pkg);
    else assert.ok(packages.has(key)&&packages.get(key)===pkg, 'EN/PL differ for '+id);
  }
  assert.equal(packages.size,sections.length);
  for (const [,id] of article.matchAll(/href="#([^"]+)"/g)) requireTarget(id);
}
for(const slug of ['tamagoroom','cannon-clash','rusty-cars','laguna-air','web','mobile','services','rights','retention']){
  assert.ok(packages.has(slug), 'Existing section removed: '+slug);
}
for(const [,js] of policy.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(js);
const redirects = new Set(['cannon-clash/privacy.html','rusty-cars/privacy.html','laguna-air/privacy.html']);
function checkSite(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    if (entry.name.startsWith('.') || ['node_modules','_tools','vault'].includes(entry.name)) continue;
    const path = join(dir,entry.name);
    if(entry.isDirectory()){checkSite(path);continue;}
    if(!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const file = relative(root,path).replaceAll('\\','/');
    const text = read(file);
    if(entry.name==='privacy.html' && file!=='privacy.html'){
      assert.ok(redirects.delete(file),'Unexpected separate privacy page at '+file);
      assert.ok(text.includes('location.replace(') && text.includes('url=../privacy.html') && !text.includes('<article'),file);
    }
    const base = new URL(file,'https://teamplaystudio.com/');
    for (const [,href] of text.matchAll(/href="([^"]*privacy\.html[^"]*)"/g)){
      const url = new URL(href,base);
      if(url.hostname!=='teamplaystudio.com') continue;
      assert.equal(url.pathname,'/privacy.html','Old link in '+file);
      if(url.hash)requireTarget(url.hash.slice(1));
    }
  }
}
checkSite(root);
assert.equal(redirects.size,0,'Missing previous URL');
console.log('Shared EN/PL policy, '+packages.size+' sections per language, legacy redirects and site links OK.');
