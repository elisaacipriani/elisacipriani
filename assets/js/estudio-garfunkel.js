(()=>{
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const shots=all('.shot'),v=q('#viewer'),img=q('#view');
const directory=q('#directory'),stage=q('.stage');
let group=[],current=0,lang='es',start;
function language(){
 lang=document.documentElement.lang==='en'?'en':'es';
 for(const shot of shots)shot.firstElementChild.alt=shot.dataset[lang];
 document.dispatchEvent(new Event('translation'));
}
language();
new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
all('.browse').forEach(b=>b.onclick=()=>{directory.showModal();directory.scrollTop=0});
q('.exit').onclick=()=>directory.close();
all('.entry').forEach(a=>a.onclick=()=>{directory.close()});
all('[data-filter]').forEach(b=>b.onclick=()=>{
 all('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
 all('.entry').forEach(el=>el.hidden=!!b.dataset.filter&&!el.dataset.type.split(' ').includes(b.dataset.filter));
 directory.scrollTop=0;
});
shots.forEach(b=>{
 const el=b.firstElementChild;
 b.classList.toggle('tall',Number(el.getAttribute('height'))>Number(el.getAttribute('width'))*1.15&&!!b.closest('.screen'));
});
function step(delta){
 current=(current+delta+group.length)%group.length;
 const target=group[current];
 const reading=target.classList.contains('tall');
 stage.classList.toggle('reading',reading);v.classList.toggle('reading',reading);
 const pack=!!target.closest('#packaging');
 v.classList.toggle('pack-view',pack);
 img.parentElement.style.cssText=pack?target.style.cssText:'';
 v.classList.toggle('story-view',target.matches('#camarin-stories .blue-story'));
 img.src=target.firstElementChild.src;img.alt=target.dataset[lang];
 stage.scrollTop=0;
 q('#caption').textContent=img.alt;
 q('#count').textContent=String(current+1).padStart(2,'0')+' / '+group.length;
}
function openShot(el){
 const parent=el.closest('.panel,.pages,.roll,.bleed,.mosaic,.screen');
 group=parent?[...parent.querySelectorAll('.shot')]:[el];
 if(el.closest('.screen'))group=[...el.closest('.screen').querySelectorAll('.shot')];
 current=group.indexOf(el);v.classList.toggle('solo',group.length===1);step(0);v.showModal();stage.focus({preventScroll:true});
}
shots.forEach(el=>el.onclick=()=>openShot(el));

q('#close').onclick=()=>v.close();
q('#prev').onclick=()=>step(-1);
q('#next').onclick=()=>step(1);
img.onclick=()=>v.close();
document.addEventListener('keydown',e=>{

 if(!v.open)return;
 if(e.key==='ArrowLeft')step(-1);
 if(e.key==='ArrowRight')step(1);
});
img.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
img.addEventListener('touchend',e=>{
 if(!start)return;
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){e.preventDefault();step(dx<0?1:-1)}
 start=null;
},{passive:false});
})();
(()=>{
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior=reduced?'auto':'smooth';
const t=(a,b)=>document.documentElement.lang==='es'?a:b;
const show=el=>el.closest('.panel')?.hidden===false;
for(const group of $$('[data-group]')){
 const labels=$$('[data-pick]',group),panels=$$('.panel',group);
 labels.forEach((el,i)=>el.onclick=()=>{
  if(!panels[i].hidden)return;
  panels.forEach((item,j)=>item.hidden=j!==i);
  labels.forEach((label,j)=>label.setAttribute('aria-pressed',String(i===j)));
  group.dispatchEvent(new Event('selected'));
 });
}
function buttons(el,cb){
 for(const b of $$('[data-direction]',el))b.onclick=()=>cb(Number(b.dataset.direction));
}
for(const rail of $$('.rowfilm')){
 const tools=document.createElement('div');tools.className='arrows';
 tools.innerHTML=$('.stepper .arrows').innerHTML;
 rail.nextElementSibling.append(tools);
 const fit=()=>tools.hidden=rail.scrollWidth<=rail.clientWidth+2;
 new ResizeObserver(fit).observe(rail);fit();
 buttons(tools,d=>{
 const end=rail.scrollWidth-rail.clientWidth;
 const left=rail.scrollLeft;
 const jump=rail.children[1].offsetLeft-rail.firstElementChild.offsetLeft;
 rail.scrollTo({left:left<2&&d<0?end:left>end-2&&d>0?0:left+d*jump*3,behavior});
 });
}
const split=$('.split'),negatives=$$('.roll .shot'),feature=$('.feature'),roll=$('.roll');
let active=0;
function choose(i,move){
 active=(i+negatives.length)%negatives.length;
 const item=negatives[active];
 negatives.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===active)));
 $('img',feature).src=item.firstElementChild.src;
 $('img',feature).alt=item.firstElementChild.alt;
 $('output',split).textContent=String(active+1).padStart(2,'0')+' / '+negatives.length;
 if(move)roll.scrollTo({top:roll.scrollTop+item.getBoundingClientRect().top-roll.getBoundingClientRect().top+(item.offsetHeight-roll.clientHeight)/2,behavior});
}
const openNegative=negatives.map(item=>item.onclick);
negatives.forEach((item,i)=>item.onclick=()=>choose(i,true));
buttons(split,d=>choose(active+d,true));
feature.onclick=()=>openNegative[active]();
choose(0,false);
const movie=$('video'),button=$('.movieplay'),studio=movie.closest('.studio');
let stopped=reduced,visible=false;
const play=()=>movie.play().catch(()=>{});
function updateFilm(){
 button.textContent=movie.paused?t('Reproducir','Play'):t('Pausar','Pause');
}
function syncFilm(){
 if(!show(movie)||!visible||document.hidden||$('dialog[open]')||stopped)movie.pause();
 else play();
}
button.onclick=()=>{stopped=!movie.paused;if(stopped)movie.pause();else play()};
movie.onclick=button.onclick;
for(const event of ['play','pause'])movie.addEventListener(event,updateFilm);
studio.addEventListener('selected',syncFilm);
document.addEventListener('translation',updateFilm);
document.addEventListener('visibilitychange',syncFilm);
new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.28;syncFilm()},{threshold:[0,.28]}).observe(studio);
const dialogs=$$('dialog');
for(const modal of dialogs)new MutationObserver(syncFilm).observe(modal,{attributes:true,attributeFilter:['open']});
{
// El Camarín shares one iPhone across the three stories.
const phone=$('#camarin-stories .phone');
const slides=$$('.shot',phone);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let active=0, timer=0, inView=false;
function displayStory(index){
 slides[active].hidden=true;
 active=index;
 slides[active].hidden=false;
}
function syncStories(){
 clearInterval(timer);
 if(!inView || motion.matches || document.hidden || $('dialog[open]') || phone.querySelector(':focus-visible'))return;
 timer=setInterval(()=>{
  const next=(active+1)%slides.length;
  const image=slides[next].firstElementChild;
  if(image.complete && image.naturalWidth)displayStory(next);
 },2500);
}
new IntersectionObserver(([entry])=>{
 inView=entry.intersectionRatio>=.4;
 if(inView)slides.forEach(slide=>slide.firstElementChild.loading='eager');
 if(!entry.isIntersecting && !phone.querySelector(':focus-visible'))displayStory(0);
 syncStories();
},{threshold:[0,.4]}).observe(phone);
phone.addEventListener('focusin',syncStories);
phone.addEventListener('focusout',()=>requestAnimationFrame(syncStories));
document.addEventListener('visibilitychange',syncStories);
motion.addEventListener('change',syncStories);
for(const modal of dialogs)new MutationObserver(syncStories).observe(modal,{attributes:true,attributeFilter:['open']});
}
for(const desk of $$('.desk')){
 const screen=$('.screen',desk),control=$('.play',desk),zoom=$('.enlarge',desk);
 let auto=!reduced,onScreen=false,pos=0,stamp=0,raf=0,delay=0;
 const max=()=>screen.scrollHeight-screen.clientHeight;
 function label(){
  control.hidden=max()<2;
  control.textContent=auto?t('Pausar','Pause'):screen.scrollTop>=max()-1?t('Repetir','Replay'):t('Reproducir','Play');
 }
 function tick(time){
  raf=0;
  if(!onScreen||!auto||max()<2)return;
  if(!document.hidden&&!$('dialog[open]')&&stamp&&time>delay){
   pos+=Math.min(55,time-stamp)*screen.clientHeight/7000;
   screen.scrollTop=pos;
   if(pos>=max()-1){auto=false;label();return}
  }
  stamp=time;raf=requestAnimationFrame(tick);
 }
 function run(wait=0){
  if(raf)cancelAnimationFrame(raf);
  pos=screen.scrollTop;stamp=0;delay=performance.now()+wait;label();
  if(auto&&onScreen)raf=requestAnimationFrame(tick);
 }
 const manual=()=>{if(auto){auto=false;run()}};
 control.onclick=()=>{
  auto=!auto;
  if(auto&&screen.scrollTop>=max()-1)screen.scrollTop=0;
  run();
 };
 zoom.onclick=()=>$('.panel:not([hidden]) .shot',screen).click();
 for(const event of ['wheel','touchstart','keydown'])screen.addEventListener(event,manual,{passive:true});
 screen.addEventListener('scroll',()=>{if(!auto)label()},{passive:true});
 desk.addEventListener('selected',()=>{screen.scrollTop=0;auto=!reduced;run(1550)});
 document.addEventListener('translation',label);
 for(const image of $$('img',screen))image.addEventListener('load',()=>{if(show(image))run(1200)});
 new ResizeObserver(()=>run(800)).observe(screen);
 new IntersectionObserver(([e])=>{onScreen=e.intersectionRatio>=.54;run(1500)},{threshold:[0,.54]}).observe(screen);
 run();
}
for(const entry of $$('.entry')){
 entry.addEventListener('click',()=>{
 const filter=$('[data-filter][aria-pressed=true]').dataset.filter;
 const sheet=$(entry.hash);
 if(filter==='letters'||filter==='web'){
  const pos=$$('.screen .panel',sheet).findIndex(el=>el.classList.contains(filter==='letters'?'mail':'web'));
  if(pos>=0&&sheet.querySelector("[data-pick]"))$$('[data-pick]',sheet)[pos].click();
 }
 if(sheet.id==='unicenter')$$('[data-pick]',sheet)[filter==='social'?1:0].click();
 });
}
})();


// Navegación de las piezas de packaging, como en la grilla editorial de Roomie.
(()=>{
  const grid=document.querySelector('#packaging .pages');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const viewport=grid.parentElement;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const camera={scale:1,x:0,y:0};
  const target={...camera};
  let frame=0,previous=0;

  // Interpolate the entire transform together so the focal point stays still.
  function draw(time){
    const dt=previous?Math.min(64,time-previous):16;
    previous=time;
    const ease=reduced.matches?1:1-Math.exp(-dt/44);
    for(const key of ['scale','x','y'])camera[key]+=(target[key]-camera[key])*ease;
    const done=Math.abs(target.scale-camera.scale)<0.00005 &&
      Math.hypot(target.x-camera.x,target.y-camera.y)<0.06;
    if(done)Object.assign(camera,target);
    const {scale,x,y}=camera;
    grid.style.transform=scale===1?'':'translate('+x+'px,'+y+'px) scale('+scale+')';
    if(done)frame=previous=0;
    else frame=requestAnimationFrame(draw);
  }
  function move(box,scale,x,y){
    x=clamp(x,box.width*(1-scale),0);
    y=clamp(y,box.height*(1-scale),0);
    if(scale===target.scale && x===target.x && y===target.y)return false;
    Object.assign(target,{scale,x,y});
    if(!frame)frame=requestAnimationFrame(draw);
    return true;
  }
  function zoom(value,clientX,clientY){
    const box=viewport.getBoundingClientRect();
    const px=clamp(clientX-box.left,0,box.width);
    const py=clamp(clientY-box.top,0,box.height);
    const scale=clamp(value,1,5);
    const ratio=scale/target.scale;
    // Recompute the point beneath the pointer for every pinch, including at 2x+.
    move(box,scale,px-(px-target.x)*ratio,py-(py-target.y)*ratio);
  }

  let gestureBase=0,touchBase=0,startDistance=0,lastWheel=-Infinity;
  viewport.addEventListener('wheel',e=>{
    if(e.metaKey)return;
    const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
    if(e.ctrlKey){
      e.preventDefault();
      if(gestureBase||touchBase)return;
      lastWheel=performance.now();
      zoom(target.scale*Math.exp(-e.deltaY*unit*0.01),e.clientX,e.clientY);
    }else if(target.scale>1 && !gestureBase && !touchBase){
      // At either edge normal page scrolling resumes.
      if(move(viewport.getBoundingClientRect(),target.scale,
        target.x-e.deltaX*unit,target.y-e.deltaY*unit))e.preventDefault();
    }
  },{passive:false});

  // Safari on macOS reports cumulative magnification and may omit coordinates.
  let pointer,focus;
  viewport.addEventListener('mousemove',e=>{pointer={x:e.clientX,y:e.clientY}});
  viewport.addEventListener('gesturestart',e=>{
    e.preventDefault();
    if(touchBase||performance.now()-lastWheel<120)return;
    focus=pointer||{x:e.clientX,y:e.clientY};
    gestureBase=target.scale;
  },{passive:false});
  viewport.addEventListener('gesturechange',e=>{
    e.preventDefault();
    if(gestureBase && e.scale>0)zoom(gestureBase*e.scale,focus.x,focus.y);
  },{passive:false});
  viewport.addEventListener('gestureend',()=>{gestureBase=0});

  const distance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  viewport.addEventListener('touchstart',e=>{
    if(e.touches.length!==2||gestureBase)return;
    startDistance=distance(...e.touches);
    if(startDistance)touchBase=target.scale;
  },{passive:true});
  viewport.addEventListener('touchmove',e=>{
    if(!touchBase||e.touches.length!==2)return;
    if(e.cancelable)e.preventDefault();
    const [a,b]=e.touches;
    zoom(touchBase*distance(a,b)/startDistance,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
  },{passive:false});
  function release(){touchBase=gestureBase=0}
  viewport.addEventListener('touchend',release);
  viewport.addEventListener('touchcancel',release);
  window.addEventListener('blur',release);
  let width=viewport.clientWidth;
  new ResizeObserver(()=>{
    if(viewport.clientWidth===width)return;
    width=viewport.clientWidth;
    release();
    move(viewport.getBoundingClientRect(),1,0,0);
  }).observe(viewport);
})();
