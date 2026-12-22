// Run from the repo root with Node 20 or newer. No dependencies or credentials.
import {readFileSync, existsSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root = 'https://joinstudioofone.com/';
const get = file => readFileSync('docs/' + file, 'utf8');
const html = get('products/index.html'), kit = get('kit/index.html');
const redirect = get('index.html');
const challenge = 'https://chasepremone.com/challenge';
assert(redirect.includes("new URL('" + challenge + "')"));
assert(redirect.includes('content="0;url=' + challenge + '"'));
assert(redirect.includes("new URL('/products/' + location.hash, location.origin)"));
assert.equal(get('CNAME').trim(),new URL(root).hostname);
assert.ok(existsSync('docs/.nojekyll'));
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size,'Duplicate HTML ids');
for(const [,href] of html.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(href),href);
for(const [,path] of (html + get('studio.css')).matchAll(/(?:src="|href="|srcset="|url\()\/([^"?)]*)/g)){
  assert(existsSync(join('docs',path)),path);
}
assert(new URL(kit.match(/id="signup" href="([^"]+)"/)[1]).origin==='https://chase-premone.kit.com');
for(const name of readdirSync('docs/assets')) assert(statSync(join('docs/assets',name)).size<10*1024*1024,'Check asset size '+name);
for(const cut of ['a','b']) assert(existsSync('docs/assets/cut-'+cut+'.mp4'));
console.log('Domain, local assets, anchors and signup route checked.');
if(process.argv.includes('--live')){
  for(const path of ['','products/','kit/','starter-kit.zip','studio.js','studio.css','assets/studio-of-one.jpg']){
    const res=await fetch(root+path,{signal:AbortSignal.timeout(20000)});
    assert.equal(res.status,200,path);
    const file=readFileSync('docs/'+(path===''||path.endsWith('/') ? path+'index.html':path));
    assert(file.equals(Buffer.from(await res.arrayBuffer())),path+' differs from local version');
  }
  for(const cut of ['a','b']){
    const res=await fetch(root+'assets/cut-'+cut+'.mp4',{headers:{Range:'bytes=0-1023'},signal:AbortSignal.timeout(20000)});
    assert.equal(res.status,206);assert.equal((await res.arrayBuffer()).byteLength,1024);
  }
  console.log('Production matches the local release. Both media files support seeking.');
}
