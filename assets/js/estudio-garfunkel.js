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
q('.firstpage').onclick=()=>openShot(q('.pages .shot'));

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
for(const desk of $$('.desk')){
 const screen=$('.screen',desk),control=$('.play',desk),zoom=$('.enlarge',desk);
 const chooser=$('.chooser',desk),list=$('.switch',chooser),choices=$$('[data-pick]',list);
 const caption=document.createElement('button');
 caption.className='chosen';
 const count=document.createElement('output'),arrows=document.createElement('div');
 arrows.className='arrows';
 arrows.innerHTML=$('.stepper .arrows').innerHTML;
 arrows.insertBefore(count,arrows.lastElementChild);
 chooser.after(arrows);
 chooser.prepend($('h2',desk),caption);
 const selected=()=>choices.findIndex(n=>n.getAttribute('aria-pressed')==='true');
 function expand(on){
  list.classList.toggle('visible',on);caption.setAttribute('aria-expanded',String(on));
 }
 function currentName(){
  const j=selected();
  caption.innerHTML=choices[j].innerHTML;
  count.textContent=String(j+1).padStart(2,'0')+' / '+String(choices.length).padStart(2,'0');
  expand(false);
 }
 caption.onclick=()=>{const on=!list.classList.contains('visible');expand(on);if(on)choices[selected()].focus({preventScroll:true})};
 list.addEventListener('click',()=>{expand(false);caption.focus({preventScroll:true})});
 document.addEventListener('click',e=>{if(!chooser.contains(e.target))expand(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&list.classList.contains('visible')){expand(false);caption.focus({preventScroll:true})}});
 chooser.addEventListener('focusout',e=>{if(e.relatedTarget&&!chooser.contains(e.relatedTarget))expand(false)});
 buttons(arrows,d=>choices[(selected()+choices.length+d)%choices.length].click());
 currentName();
 desk.addEventListener('selected',currentName);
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
  if(pos>=0)$$('[data-pick]',sheet)[pos].click();
 }
 if(sheet.id==='unicenter')$$('[data-pick]',sheet)[filter==='social'?1:0].click();
 });
}
})();
