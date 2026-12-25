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
for(let n=1;n<=21;n++)assert(pages.includes(String(n).padStart(2,'0')+'.html'));
const errors=JSON.parse(await fs.readFile('render-warnings.json','utf8'));assert.deepEqual(errors,[]);
console.log('PASS: '+pages.length+' HTML pages; local links, anchors, math-render warnings and markers.');
