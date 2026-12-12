(()=>{
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
const lang=()=>document.documentElement.lang==='en';
const counts={art:9,books:5,yarn:9};
const mediaURL=name=>"/assets/images/tre-sorelle/portfolio/"+name+".webp";
const tabs=(sel,cb)=>many(sel).forEach(b=>b.onclick=()=>{
  many(sel).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cb(b)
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
