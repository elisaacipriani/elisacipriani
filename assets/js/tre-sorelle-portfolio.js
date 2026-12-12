(()=>{
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
const lang=()=>document.documentElement.lang==='en';
const counts={art:9,books:5,yarn:9};
const mediaURL=name=>"/assets/images/tre-sorelle/portfolio/"+name+".webp";
// The real artwork is separate from the book photograph. Swap the two prints
// together once decoded, so two different spreads are never visible at once.
const book=one('.ts-spread'),binding=one('.ts-binding');
const zoom=one('.ts-detail-mode');
const compact=matchMedia('(max-width:760px)');
const pages=34,wrap=n=>(n+pages)%pages;
const cache=new Map();
let position=18,detail=false,revision=0,gesture=null;
function loadPrint(n){
  const i=wrap(n);
  if(!cache.has(i)){
    const img=new Image();
    img.src=mediaURL('p'+(i+1));
    cache.set(i,img);
  }
  return cache.get(i);
}
function prepareAdjacent(left){
  const keep=new Set();
  for(let i=-2;i<=3;i++){
    keep.add(wrap(left+i));
    loadPrint(left+i);
  }
  for(const i of cache.keys())if(!keep.has(i))cache.delete(i);
}
function renderBook(step=0){
  position=wrap(position+step*(detail?1:2));
  const left=position-position%2;
  const id=++revision;
  const pair=[loadPrint(left),loadPrint(left+1)];
  function display(){
    if(id!==revision)return;
    const nodes=many('.ts-print img');
    pair.forEach((img,i)=>{
      if(nodes[i].src!==img.src)nodes[i].src=img.src;
      nodes[i].alt='Origine, '+(lang()?'page ':'página ')+(left+i+1);
    });
    book.classList.toggle('is-detail',detail);
    book.classList.toggle('is-right',position%2===1);
    zoom.setAttribute('aria-pressed',String(detail));
    zoom.children[0].textContent=detail?'Ver doble página':'Ampliar';
    zoom.children[1].textContent=detail?'View spread':'Enlarge';
    one('#spread .ts-nav span').textContent=(detail?position+1:(left+1)+' – '+(left+2))+' / '+pages;
    book.classList.add('is-loaded');
    book.removeAttribute('aria-busy');
    prepareAdjacent(left);
  }
  const batch=[binding,...pair];
  if(batch.every(img=>img.complete&&img.naturalWidth))display();
  else{
    book.setAttribute('aria-busy','true');
    Promise.all(batch.map(img=>img.decode())).then(display).catch(()=>{
      if(id!==revision)return;
      cache.clear();
      book.removeAttribute('aria-busy');
      one('#spread .ts-nav span').textContent=lang()?'Retry':'Reintentar';
      one('#spread .ts-nav span').onclick=()=>{one('#spread .ts-nav span').onclick=null;renderBook()};
    });
  }
}
function toggleDetail(side){
  if(!compact.matches)return;
  detail=!detail;
  position-=position%2;
  if(detail&&side===1)position++;
  renderBook();
}
zoom.onclick=()=>toggleDetail(-1);
compact.addEventListener('change',()=>{
  if(!compact.matches&&detail){detail=false;position-=position%2;renderBook()}
});
book.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  const r=book.getBoundingClientRect();
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,side:e.clientX>r.left+r.width/2?1:-1};
  book.setPointerCapture(e.pointerId);
});
book.addEventListener('pointerup',e=>{
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  gesture=null;
  const dx=g.x-e.clientX,dy=Math.abs(g.y-e.clientY);
  if(Math.abs(dx)>32&&Math.abs(dx)>1.25*dy)renderBook(Math.sign(dx));
  else if(dy<9&&Math.abs(dx)<9){
    if(compact.matches)toggleDetail(g.side);
    else renderBook(g.side);
  }
});
book.addEventListener('pointercancel',()=>{gesture=null});
many('#spread [data-dir]').forEach(b=>b.onclick=()=>renderBook(Number(b.dataset.dir)));
const tabs=(sel,cb)=>many(sel).forEach(b=>b.onclick=()=>{
  many(sel).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cb(b)
});
tabs('[data-mode]',b=>{
 const paper=b.dataset.mode==='spread';
 one('#movie').hidden=paper;
 one('#spread').hidden=!paper;
 if(paper){renderBook();one('#movie video').pause()}
 else {revision++;gesture=null;if(!one('#movie video').stopped)one('#movie video').play().catch(()=>{});}
});
tabs('[data-view]',b=>many('.ts-screen').forEach(s=>{
 const view=Number(b.dataset.view);
 s.classList.toggle('light',view!==0);
 Array.from(s.children).slice(1).forEach((node,i)=>node.hidden=i!==view);
}));
const reader=one('#ts-reader'),image=one('#ts-reader img'),exit=one('#ts-close');
let trigger,story,idx;
const slide=delta=>{
 idx=(idx+delta+counts[story])%counts[story];
 image.src=mediaURL(story+(idx+1));image.alt=one('#ts-name').textContent+' / '+(idx+1);
 one('#ts-reader .ts-nav span').textContent=(idx+1)+' / '+counts[story];
};
many('[data-story]').forEach(b=>b.onclick=()=>{
 trigger=b;story=b.dataset.story;idx=0;
 one('#ts-name').textContent=b.querySelector('img').alt;
 slide(0);reader.hidden=false;
 many('body > header,body > main,body > footer').forEach(n=>n.inert=true);
 exit.focus({preventScroll:true})
});
exit.onclick=()=>{
 reader.hidden=true;
 many('body > header,body > main,body > footer').forEach(n=>n.inert=false);
 trigger.focus({preventScroll:true});
};
image.onclick=()=>slide(1);
reader.onclick=e=>{if(e.target===reader)exit.click()};
function handlePages(id,sel,cb){
 const node=one(sel);
 many(id+' [data-dir]').forEach(b=>b.onclick=()=>cb(Number(b.dataset.dir)));
 let x,y;
 node.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 node.addEventListener('touchend',e=>{
  const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.35)cb(Math.sign(dx));
 },{passive:true});
}

handlePages('#ts-reader','#ts-reader img',slide);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!reader.hidden){exit.click();return}
 if(e.key==='Tab'&&!reader.hidden){
  const seq=many('#ts-reader button');
  if(e.shiftKey&&document.activeElement===seq[0]){e.preventDefault();seq.at(-1).focus()}
  else if(!e.shiftKey&&document.activeElement===seq.at(-1)){e.preventDefault();seq[0].focus()}
 }
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const dir=e.key==='ArrowRight'?1:-1;
 if(!reader.hidden){e.preventDefault();slide(dir)}
 else if(!one('#spread').hidden&&one('#spread').getBoundingClientRect().top<innerHeight&&one('#spread').getBoundingClientRect().bottom>0){e.preventDefault();renderBook(dir)}
});
const visibleVideos = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
 for (const entry of entries){
  const video=entry.target;
  if (!entry.isIntersecting) video.pause();
  else if (!video.stopped && !video.closest('[hidden]')) video.play().catch(()=>{});
 }
}) : null;
many('.ts-toggle').forEach(b=>{
 const v=b.previousElementSibling;
 function state(){
  b.dataset.i18n=v.paused?'tre.play':'tre.pause';
  b.textContent=v.paused?(lang()?'Play':'Reproducir'):(lang()?'Pause':'Pausar');
 }
 v.addEventListener('play',state);v.addEventListener('pause',state);
 b.onclick=()=>{v.stopped=!v.paused;if(v.stopped)v.pause();else v.play().catch(()=>{v.controls=true})};
 if(visibleVideos)visibleVideos.observe(v);
 state();
});
})();
