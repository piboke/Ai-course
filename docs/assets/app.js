"use strict";
(() => {
  const N=window.AI_COURSE_LESSONS?.length||21;
  const get=(k,fb)=>{try{return JSON.parse(localStorage.getItem('ai-course-'+k))??fb}catch{return fb}};
  const set=(k,v)=>{try{localStorage.setItem('ai-course-'+k,JSON.stringify(v))}catch{}};
  let done=new Set(get('done',[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=N));
  const current=Number(document.body.dataset.lesson||0);
  if(current)set('last',current);
  const mark=document.querySelector('[data-mark]');
  const draw=()=>{
    document.querySelectorAll('[data-progress]').forEach(e=>e.textContent=done.size+' / '+N);
    document.querySelectorAll('[data-progress-bar]').forEach(e=>e.style.width=100*done.size/N+'%');
    document.querySelectorAll('[data-status]').forEach(e=>{e.classList.toggle('done',done.has(+e.dataset.status));e.setAttribute('aria-label',done.has(+e.dataset.status)?'Ukończona':'');});
    if(mark){mark.textContent=done.has(current)?'✓ Ukończona — cofnij':'Oznacz jako ukończoną';mark.classList.toggle('is-done',done.has(current));mark.setAttribute('aria-pressed',String(done.has(current)))}
    const resume=document.querySelector('#resume');if(resume){let n=get('last',1);if(done.has(n))n=Array.from({length:N},(_,i)=>i+1).find(x=>!done.has(x))||N;resume.href=String(n).padStart(2,'0')+'.html';resume.textContent='Kontynuuj: lekcja '+String(n).padStart(2,'0')+' →'}
  };
  if(mark)mark.addEventListener('click',()=>{done.has(current)?done.delete(current):done.add(current);set('done',[...done]);draw()});
  draw();
  const sections=[...document.querySelectorAll('.lesson-section')], expand=document.querySelector('#expand-all');
  if(expand){let redraw=()=>{expand.textContent=sections.every(d=>d.open)?'Zwiń wszystko −':'Rozwiń wszystko +'};expand.addEventListener('click',()=>{let open=!sections.every(d=>d.open);sections.forEach(d=>d.open=open);redraw()});sections.forEach(d=>d.addEventListener('toggle',redraw));redraw()}
  function jump(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}let target=id&&document.getElementById(id);if(!target)return;let p=target;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement}requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))}
  addEventListener('hashchange',jump);if(location.hash)jump();
  const normalize=s=>String(s||'').toLocaleLowerCase('pl').replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const glossaryInput=document.querySelector('#glossary-filter');if(glossaryInput)glossaryInput.addEventListener('input',()=>{let q=normalize(glossaryInput.value);document.querySelectorAll('.glossary-item').forEach(e=>e.hidden=!normalize(e.textContent).includes(q))});
  const dialog=document.querySelector('#search-dialog'), input=document.querySelector('#search-input'), results=document.querySelector('#search-results');
  function search(){
    const q=normalize(input.value).trim();results.replaceChildren();
    if(!q){let p=document.createElement('p');p.className='empty';p.textContent='Wpisz pojęcie, temat lub numer lekcji.';results.append(p);return}
    const words=q.split(/\s+/).filter(Boolean);
    const matches=(window.AI_COURSE_INDEX||[]).map(r=>{let title=normalize(r.title),body=normalize(r.text),score=0;if(!words.every(w=>title.includes(w)||body.includes(w)))return null;for(let w of words)score+=(title.includes(w)?8:1);if(title.includes(q))score+=10;if(r.kind==='Definicja')score+=2;return {r,score}}).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,30);
    if(!matches.length){let p=document.createElement('p');p.className='empty';p.textContent='Brak wyników. Spróbuj np. „gradient”, „softmax” albo numeru lekcji.';results.append(p);return}
    for(const {r} of matches){const a=document.createElement('a');a.className='search-result';a.href=r.href;const kind=document.createElement('small');kind.textContent=r.kind;const title=document.createElement('strong');title.textContent=r.title;const d=document.createElement('p');let hit=normalize(r.text).indexOf(words[0]);let offset=Math.max(0,hit-35);d.textContent=(offset?'…':'')+r.text.slice(offset,offset+160)+(r.text.length>offset+160?'…':'');a.append(kind,title,d);a.addEventListener('click',()=>dialog.close());results.append(a)}
  }
  document.querySelectorAll('.search-trigger').forEach(b=>b.addEventListener('click',()=>{dialog.showModal();input.focus();search()}));input?.addEventListener('input',search);
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!dialog.open){dialog.showModal();input.focus();search()}}});
  const fmt=v=>Number.isFinite(v)?Number(v.toPrecision(6)).toLocaleString('pl-PL',{maximumFractionDigits:8}):String(v);
  const softmax=z=>{let m=Math.max(...z),r=z.map(v=>Math.exp(v-m)),s=r.reduce((a,b)=>a+b,0);return r.map(v=>v/s)};
  const calculators={
    cosine:({ax,ay,bx,by})=>{let d=ax*bx+ay*by,a=Math.hypot(ax,ay),b=Math.hypot(bx,by);return 'A·B = '+fmt(d)+'\n||A|| = '+fmt(a)+'; ||B|| = '+fmt(b)+'\ncos = '+(a&&b?fmt(d/(a*b)):'niezdefiniowany (wektor zerowy)')},
    neuron:({x,w,b,y,lr})=>{let a=w*x+b,e=a-y,l=e*e/2,gw=e*x,gb=e,nw=w-lr*gw,nb=b-lr*gb,na=nw*x+nb;return 'ŷ = '+fmt(a)+'; L = '+fmt(l)+'\n∂L/∂w = '+fmt(gw)+'; ∂L/∂b = '+fmt(gb)+'\nw nowa = '+fmt(nw)+'; b nowe = '+fmt(nb)+'\nŷ po kroku = '+fmt(na)+'; L = '+fmt((na-y)**2/2)},
    softmax:({z0,z1,z2,target})=>{let z=[z0,z1,z2],p=softmax(z),m=Math.max(...z),l=Math.log(z.reduce((s,v)=>s+Math.exp(v-m),0))+(m-z[target]),g=p.map((v,i)=>v-(i===target?1:0));return 'p = ['+p.map(fmt).join('; ')+']\nSuma p = '+fmt(p.reduce((a,b)=>a+b,0))+'\nLoss = '+fmt(l)+'\nGradient p−q = ['+g.map(fmt).join('; ')+']'},
    attention:({s1,s2,v1x,v1y,v2x,v2y})=>{let [p,q]=softmax([s1,s2]);return 'Wagi = ['+fmt(p)+'; '+fmt(q)+']\nWynik = ['+fmt(p*v1x+q*v2x)+'; '+fmt(p*v1y+q*v2y)+']'}
  };
  for(let lab of document.querySelectorAll('.lab')){let calc=calculators[lab.id];if(!calc)continue;let fields=[...lab.querySelectorAll('input,select')],out=lab.querySelector('.result');let run=()=>{let v=Object.fromEntries(fields.map(e=>[e.name,e.value.trim()===''?NaN:Number(e.value)]));out.textContent=Object.values(v).every(Number.isFinite)?calc(v):'Wprowadź poprawne liczby w każdym polu.'};fields.forEach(e=>e.addEventListener('input',run));run()}
})();
