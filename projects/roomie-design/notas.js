(()=>{
  const section=document.querySelector('#notas');
  const grid=section.querySelector('.notas-grid');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function translate(){
    const en=document.documentElement.lang.startsWith('en');
    section.querySelector('h2').textContent=en?'Roomie — Essays':'Notas de Roomie';
    section.querySelector('.design').textContent=en?'Editorial design and image curation by Elisa Cipriani':'Diseño editorial y curaduría visual por Elisa Cipriani';
    section.querySelector('.texts').textContent=en?'Texts by Valentina Preiti':'Textos de Valentina Preiti';
  }
  translate();
  if (location.hash === '#notas') {
    // Keep the anchor aligned while earlier lazy images acquire their final size.
    let pending = true;
    const stop = () => { pending = false; observer.disconnect(); };
    const align = () => {
      if (pending && Math.abs(section.getBoundingClientRect().top - 60) > 3)
        section.scrollIntoView({behavior:'instant'});
    };
    const observer = new ResizeObserver(align);
    observer.observe(section.parentElement);
    for (const event of ['wheel','touchstart','pointerdown','keydown']) {
      window.addEventListener(event,stop,{once:true,passive:true});
    }
    setTimeout(stop,5000);
  }
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  // Pinch changes the scale of the whole collection without reflowing the page.
  // Keep the outer rows in view by using most of the space between thumbnails.
  const limit=1.5;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  let value=1, target=1, frame=0, previous=0, originX=50, originY=50;
  let gestureBase=0, touchBase=0, startDistance=0, lastWheel=-Infinity;
  const upgrade=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const img=entry.target;
      upgrade.unobserve(img);
      const full=new Image();
      full.src=img.dataset.full;
      full.decode().then(()=>{img.src=full.src}).catch(()=>{});
    }
  },{rootMargin:'100px'});
  let loading=false;
  function draw(time){
    const dt=previous?Math.min(64,time-previous):16;
    previous=time;
    value+=(target-value)*(reduced.matches?1:1-Math.exp(-dt/62));
    if(Math.abs(target-value)<0.0006)value=target;
    const amount=(value-1)/(limit-1);
    const spread=1+0.04*amount;
    grid.style.transformOrigin=originX+'% '+originY+'%';
    grid.style.transform='scale('+spread+')';
    grid.style.setProperty('--piece-scale',value/spread);
    if(value===target){frame=previous=0}
    else frame=requestAnimationFrame(draw);
  }
  function setScale(scale){
    target=clamp(scale,1,limit);
    if(!loading && target>1.08){
      loading=true;
      grid.querySelectorAll('img').forEach(img=>upgrade.observe(img));
    }
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function anchor(x,y){
    if(value!==1||target!==1)return;
    const box=grid.getBoundingClientRect();
    originX=clamp(100*(x-box.left)/box.width,0,100);
    originY=clamp(100*(y-box.top)/box.height,0,100);
  }
  // Chromium and Firefox send trackpad pinch events as Ctrl+wheel.
  section.addEventListener('wheel',e=>{
    if(!e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    if(gestureBase||touchBase)return;
    lastWheel=performance.now();
    anchor(e.clientX,e.clientY);
    const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
    setScale(target*Math.exp(-e.deltaY*unit*0.01));
  },{passive:false});

  // Safari on macOS exposes a cumulative scale for each gesture.
  section.addEventListener('gesturestart',e=>{
    e.preventDefault();
    if(touchBase||performance.now()-lastWheel<120)return;
    anchor(e.clientX,e.clientY);
    gestureBase=target;
  },{passive:false});
  section.addEventListener('gesturechange',e=>{
    e.preventDefault();
    if(gestureBase && e.scale>0)setScale(gestureBase*e.scale);
  },{passive:false});
  section.addEventListener('gestureend',()=>{gestureBase=0});

  const distance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  section.addEventListener('touchstart',e=>{
    if(e.touches.length!==2||gestureBase)return;
    const [a,b]=e.touches;
    anchor((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
    startDistance=distance(a,b);
    if(startDistance)touchBase=target;
  },{passive:true});
  section.addEventListener('touchmove',e=>{
    if(!touchBase||e.touches.length!==2)return;
    if(e.cancelable)e.preventDefault();
    setScale(touchBase*distance(...e.touches)/startDistance);
  },{passive:false});
  function release(){touchBase=gestureBase=0}
  section.addEventListener('touchend',release);
  section.addEventListener('touchcancel',release);
  window.addEventListener('blur',release);
})();
