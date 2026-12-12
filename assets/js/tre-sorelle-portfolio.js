(()=>{
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
const lang=()=>document.documentElement.lang==='en';
const counts={art:9,books:5,yarn:9};
const mediaURL=name=>"/assets/images/tre-sorelle/portfolio/"+name+".webp";
// Paper model. Distances are in page widths, measured outwards from the binding.
const book = one('.ts-spread');
const pageCount = 34;
const mobile = matchMedia('(max-width:900px)');
const quiet = matchMedia('(prefers-reduced-motion:reduce)');
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden','true');
book.append(canvas);
const ctx = canvas.getContext('2d');
const cache = new Map();
const height = 1350/954;
const padX = .16, padY = .16;
let spread = 18, revision = 0, unit = 0, origin = 0, margin = 0;
let turn = null, frame = 0, gesture = null;
const count = () => mobile.matches ? 1 : 2;
const wrap = n => (n + pageCount) % pageCount;
const clamp = n => Math.max(0,Math.min(1,n));
const numbered = i => mediaURL('p'+(wrap(i)+1));
const read = i => {
  i=wrap(i);
  if (!cache.has(i)) {
    const img=new Image();
    img.decoding='async';
    img.src=numbered(i);
    cache.set(i,img);
  }
  return cache.get(i);
};
function preload(){
  const keep=new Set();
  for(let i=-count();i<2*count();i++){
    keep.add(wrap(spread+i));
    read(spread+i);
  }
  for(const k of cache.keys()) if(!keep.has(k)) cache.delete(k);
}
function caption() {
  const n=count();
  for(const [i,node] of many('.ts-spread img').entries()){
    if(i>=n) continue;
    node.src=numbered(spread+i);
    node.alt='Origine, '+(lang()?'page ':'página ')+(spread+i+1);
  }
  one('#spread .ts-nav span').textContent=(spread+1)+(n===2?' – '+(spread+2):'')+' / 34';
}
function sizePaper(){
  const width=book.getBoundingClientRect().width;
  if(!width||!ctx) return;
  unit=Math.min(1250,Math.round(width/count()*Math.max(1.6,window.devicePixelRatio||1)));
  origin=Math.round(unit*(padX+(count()===2?1:0)));
  margin=Math.round(padY*unit);
  canvas.width=unit*count()+2*Math.round(unit*padX);
  canvas.height=Math.round(height*unit)+2*margin;
  ctx.translate(origin,margin);
  ctx.imageSmoothingEnabled=true;
}
// The bound edge sinks into the gutter. The paper arches just beyond it.
function profile(u,side){
  const rise=(1-Math.exp(-u*13))*Math.exp(-u*3.4);
  const hump=.043*rise;
  const drop=.031*Math.exp(-u*18);
  const tilt=(side===1?.004:.002)*u;
  return [drop-hump+tilt,height-.022*Math.exp(-u*14)+.014*rise+tilt];
}
function outline(side,extra=0,depth=0){
  const p=new Path2D();
  const point=(i,bottom)=>{
    const u=i/100,y=profile(u,side)[bottom];
    const v=y+depth*(.45+.55*Math.min(1,u*8));
    p.lineTo(side*u*(1+extra)*unit,v*unit);
  };
  for(let i=0;i<=100;i++)point(i,0);
  for(let i=100;i>=0;i--)point(i,1);
  p.closePath();
  return p;
}
function stack(side,weight) {
  const edge=.006+.020*weight, thickness=.005+.013*weight;
  const layers=3+Math.round(8*weight);
  ctx.save();
  const base=outline(side,edge,thickness);
  for(const [blur,dx,dy,a] of [[.054,.014,.033,.21],[.016,.003,.009,.24],[.005,0,.003,.21]]){
    ctx.shadowColor='rgba(40,32,22,'+a+')';
    ctx.shadowOffsetX=dx*unit;
    ctx.shadowOffsetY=dy*unit;
    ctx.shadowBlur=blur*unit;
    ctx.fillStyle='#938d81';
    ctx.fill(base);
  }
  ctx.restore();
  for(let i=layers;i>0;i--){
    const r=i/layers;
    const p=outline(side,edge*r,thickness*r);
    const tone=i===layers?164:222-Math.round(24*r+6*Math.sin(i*7));
    ctx.fillStyle='rgb('+tone+','+(tone-2)+','+(tone-7)+')';
    ctx.fill(p);
    ctx.strokeStyle='rgba(63,51,33,.28)';
    ctx.lineWidth=Math.max(.65,unit*.00085);
    ctx.stroke(p);
  }
}
function light(side) {
  const g=ctx.createLinearGradient(0,0,side*unit,0);
  const stops = side===1 ?
   [[0,.55],[.005,.38],[.018,.265],[.044,.157],[.082,.081],[.14,.024],[.24,0],[.44,.008],[.83,.028],[.985,.058],[1,.045]] :
   [[0,.48],[.005,.31],[.018,.2],[.047,.107],[.085,.05],[.17,.008],[.29,0],[.66,.01],[.97,.029],[1,.023]];
  for(const [offset,a] of stops)g.addColorStop(offset,'rgba(31,27,20,'+a+')');
  ctx.save();
  ctx.clip(outline(side));
  ctx.fillStyle=g;
  ctx.fillRect(Math.min(0,side*unit),-margin,unit,canvas.height);
  const sheen=ctx.createLinearGradient(0,0,side*unit,0);
  sheen.addColorStop(0,'rgba(255,253,248,0)');
  sheen.addColorStop(.13,'rgba(255,253,248,.055)');
  sheen.addColorStop(.36,'rgba(255,253,248,0)');
  ctx.fillStyle=sheen;
  ctx.fillRect(Math.min(0,side*unit),-margin,unit,canvas.height);
  ctx.restore();
}
// Draw in screen-space columns. Skip only the two-pixel trim lines of the print file.
function stripe(img,x,u,top,bottom,du){
  const w=img.naturalWidth-4;
  const sample=Math.min(w,Math.max(1,du*w));
  const sx=2+Math.max(0,Math.min(w-sample,u*w-sample/2));
  ctx.drawImage(img,sx,2,sample,img.naturalHeight-4,x,top*unit,1,(bottom-top)*unit);
}
function leaf(side,i) {
  const img=read(i);
  for(let j=0;j<unit;j++){
    const u=(j+.5)/unit;
    const [top,bottom]=profile(u,side);
    stripe(img,side===1?j:-j-1,side===1?u:1-u,top,bottom,1/unit);
  }
  light(side);
}
let under;
function flat(left,right) {
  ctx.clearRect(-origin,-margin,canvas.width,canvas.height);
  const position=spread/(pageCount-count());
  if(!mobile.matches)stack(-1,position);
  stack(1,1-position);
  if(!mobile.matches)leaf(-1,left);
  leaf(1,right);
}
function prepareTurn(t){
  const {dir,to}=t;
  flat(dir>0?spread:to,(dir>0?to:spread)+count()-1);
  under=document.createElement('canvas');
  under.width=canvas.width; under.height=canvas.height;
  under.getContext('2d').drawImage(canvas,0,0);
}
// Integrate the changing angle of the paper from the spine to the free corner.
// Both sides of a leaf use the same surface, with different artwork on its reverse.
function bend(t,progress){
  if(!under)prepareTurn(t);
  ctx.drawImage(under,-origin,-margin);
  const single=mobile.matches;
  const direction=single?1:t.dir;
  const f=single&&t.dir<0?1-progress:progress;
  const lift=Math.sin(Math.PI*f);
  const front=read(single?(t.dir>0?spread:t.to):spread+(t.dir>0?1:0));
  const back=read(single?(t.dir>0?spread:t.to):t.to+(t.dir>0?0:1));
  const segments=160;
  let x=0,z=0;
  const line=[];
  for(let j=0;j<=segments;j++){
    const u=j/segments;
    const angle=Math.PI*f+lift*(u-.48)*1.38;
    if(j){x+=Math.cos(angle)/segments;z+=Math.sin(angle)/segments}
    const [a,b]=profile(u,direction);
    const [c,d]=profile(u,-direction);
    const y0=a+(c-a)*f-.129*z;
    const y1=b+(d-b)*f+.081*z;
    line.push({x:direction*x*unit,u,y0,y1,angle});
  }
  ctx.save();
  if(single){
    ctx.beginPath();ctx.rect(0,-margin,unit*1.1,canvas.height);ctx.clip();
  }
  const tip=line[segments].x;
  const reach=unit*(.035+.14*lift);
  const shade=ctx.createLinearGradient(tip-reach,0,tip+reach*1.6,0);
  shade.addColorStop(0,'rgba(30,23,12,0)');
  shade.addColorStop(.43,'rgba(30,23,12,'+(.23*lift)+')');
  shade.addColorStop(1,'rgba(30,23,12,0)');
  ctx.fillStyle=shade;
  ctx.fillRect(-unit,0,unit*2,height*unit);
  for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j];
    const delta=b.x-a.x;
    const face=delta*direction>0;
    const tex=face?front:back;
    const shade=clamp(.035+.19*(1-Math.abs(Math.cos(b.angle)))+.19*Math.exp(-b.u*22));
    ctx.fillStyle='rgba(30,26,19,'+shade+')';
    const start=Math.round(Math.min(a.x,b.x)),end=Math.round(Math.max(a.x,b.x));
    for(let px=start;px<end;px++){
      const p=clamp((px+.5-a.x)/delta);
      const u=a.u+(b.u-a.u)*p;
      const top=a.y0+(b.y0-a.y0)*p,bottom=a.y1+(b.y1-a.y1)*p;
      stripe(tex,px,delta>0?u:1-u,top,bottom,1/(segments*Math.abs(delta)));
      ctx.fillRect(px,top*unit,1,(bottom-top)*unit);
    }
  }
  ctx.restore();
}
function cancelTurn(){
  revision++;
  cancelAnimationFrame(frame);
  turn=null;
  under=null;
}
function drawBook(){
  cancelTurn();
  if(one('#spread').hidden)return;
  const id=revision;
  spread=Math.floor(spread/count())*count();
  caption();
  if(!ctx)return;
  sizePaper();
  if(!unit)return;
  const leaves=Array.from({length:count()},(_,i)=>read(spread+i));
  const draw=()=>{
    if(id!==revision)return;
    flat(spread,spread+count()-1);
    book.classList.add('bound');
    preload();
  };
  if(leaves.every(i=>i.complete&&i.naturalWidth))draw();
  else {
    book.classList.remove('bound');
    Promise.all(leaves.map(i=>i.decode())).then(draw).catch(()=>{
      if(id===revision)cache.clear();
    });
  }
}
function progressTo(t,end){
  if(turn!==t)return;
  const initial=t.p, duration=Math.max(170,700*Math.abs(end-initial));
  let start;
  function animate(time){
    if(turn!==t)return;
    start??=time;
    const k=clamp((time-start)/duration);
    const ease=initial===0 ? k*k*(3-2*k) : 1-(1-k)**3;
    t.p=initial+(end-initial)*ease;
    if(k<1){
      bend(t,t.p);
      frame=requestAnimationFrame(animate);
    } else {
      if(end)spread=t.to;
      drawBook();
    }
  }
  frame=requestAnimationFrame(animate);
}
function ready(to){
  return book.classList.contains('bound') && Array.from({length:count()},(_,i)=>read(to+i)).every(i=>i.complete&&i.naturalWidth);
}
function renderBook(step=0){
  if(!step){drawBook();return}
  const to=wrap((turn?.to??spread)+step*count());
  if(turn||quiet.matches||!ready(to)){
    spread=to;
    drawBook();
    return;
  }
  turn={p:0,dir:step,to};
  progressTo(turn,1);
}
mobile.addEventListener('change',drawBook);
let resizeFrame;
window.addEventListener('resize',()=>{
 if(one('#spread').hidden)return;
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(drawBook);
});
book.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||turn)return;
  const r=book.getBoundingClientRect();
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,width:r.width/count(),dir:e.clientX>r.left+r.width/2?1:-1};
  book.setPointerCapture(e.pointerId);
});
book.addEventListener('pointermove',e=>{
  const g=gesture;
  if(!g||e.pointerId!==g.id)return;
  const dx=g.x-e.clientX,dy=g.y-e.clientY;
  if(!g.drag&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){
    g.drag=true;
    g.dir=Math.sign(dx);
    const to=wrap(spread+g.dir*count());
    if(!quiet.matches&&ready(to))turn={p:0,dir:g.dir,to};
  }
  if(g.drag&&turn){
    turn.p=clamp(g.dir*dx/(g.width*(mobile.matches?1:1.65)));
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{if(turn)bend(turn,turn.p)});
  }
});
function release(e){
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  gesture=null;
  cancelAnimationFrame(frame);
  const dx=g.x-e.clientX;
  const commit=e.type==='pointerup'&&(g.drag?g.dir*dx>Math.min(45,g.width*.17):Math.abs(g.y-e.clientY)<10);
  if(turn)progressTo(turn,commit?1:0);
  else if(commit)renderBook(g.dir);
}
book.addEventListener('pointerup',release);
book.addEventListener('pointercancel',release);
many('#spread [data-dir]').forEach(b=>b.onclick=()=>renderBook(Number(b.dataset.dir)));
const tabs=(sel,cb)=>many(sel).forEach(b=>b.onclick=()=>{
  many(sel).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cb(b)
});
tabs('[data-mode]',b=>{
 const paper=b.dataset.mode==='spread';
 one('#movie').hidden=paper;
 one('#spread').hidden=!paper;
 if(paper){renderBook();one('#movie video').pause()}
 else {cancelTurn();gesture=null;if(!one('#movie video').stopped)one('#movie video').play().catch(()=>{});}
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
