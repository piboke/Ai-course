import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const docs='docs';
const pages=(await fs.readdir(docs)).filter(f=>f.endsWith('.html'));
const allIds={};
for(const file of pages){
 const body=await fs.readFile(path.join(docs,file),'utf8');
 allIds[file]=new Set([...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 assert(!body.includes('AIFORMULA')&&!body.includes('AICODERESTORE')&&!body.includes('math-fallback')&&!body.includes('memcite'),file+' contains unreplaced token');
 assert(body.includes('name="viewport"'),file);
}
for (const file of pages) {
 const body=await fs.readFile(path.join(docs,file),'utf8');
 for(const m of body.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  let link=m[1];if(/^(https?:|data:|mailto:)/.test(link))continue;
  const [target,anchor]=link.split('#'), name=target||file;
  await fs.access(path.join(docs,name));
  if(anchor&&allIds[name])assert(allIds[name].has(anchor),file+' broken fragment '+link);
 }
}
const catalog=JSON.parse(await fs.readFile('content/catalog.json','utf8'));
const link=n=>String(n).padStart(2,'0')+'.html';
const home=await fs.readFile('docs/index.html','utf8');
assert(home.includes(catalog.length+' pełnych lekcji'));
assert(home.includes('0 / '+catalog.length+'</strong>'));
assert.equal(pages.filter(p=>/^\d+\.html$/.test(p)).length,catalog.length);
for(const [i,l] of catalog.entries()){
 const file=link(l.n);
 assert(pages.includes(file));
 assert.equal(home.split('class="lesson-row" href="'+file+'"').length-1,1,'Missing or duplicate home lesson '+file);
 const body=await fs.readFile('docs/'+file,'utf8');
 const side=body.split('</aside>')[0];
 for(const target of catalog)assert.equal(side.split('<a href="'+link(target.n)+'" ').length-1,2,'Each lesson must occur in mobile and desktop nav');
 const nav=body.match(/<nav class="prev-next"[\s\S]*?<\/nav>/)[0];
 if(i>0)assert(nav.includes('href="'+link(catalog[i-1].n)+'"'));
 if(i+1<catalog.length)assert(nav.includes('href="'+link(catalog[i+1].n)+'"'));
 else assert(nav.includes('href="index.html"'));
}
const newLesson=await fs.readFile('docs/'+link(22),'utf8');
assert(newLesson.includes('class="katex"')&&newLesson.includes('−0,45'));

const scaling=await fs.readFile('docs/'+link(23),'utf8');
assert(scaling.includes('class="katex"') && scaling.includes('334757888') && scaling.includes('125000'));
assert(scaling.includes('Prawa skalowania')&&scaling.includes('glossary.html#mfu')&&scaling.includes('https://arxiv.org/abs/2203.15556'));
const errors=JSON.parse(await fs.readFile('render-warnings.json','utf8'));assert.deepEqual(errors,[]);
console.log('PASS: '+pages.length+' HTML pages; local links, anchors, math-render warnings and markers.');
