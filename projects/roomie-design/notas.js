(()=>{
  const section=document.querySelector('#notas');
  const grid=section.querySelector('.notas-grid');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const title=section.querySelector('h2');
  const intro=section.querySelector('header p');
  const spanish={title:title.textContent,intro:intro.textContent};
  function translate(){
    const en=document.documentElement.lang.startsWith('en');
    title.textContent=en?'Editorial Pieces':spanish.title;
    intro.textContent=en
      ?'This collection brings together editorial pieces created to accompany essays on the Roomie Design blog. Each one pairs a selection of images with graphic design, almost like a magazine.'
      :spanish.intro;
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

  const viewport=grid.parentElement;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const camera={scale:1,x:0,y:0};
  const target={...camera};
  let frame=0,previous=0,loading=false;

  // Reserve the exact aspect ratios even when the preview is rounded to 200px.
  const images=grid.querySelectorAll('img');
  images.forEach(img=>{
    img.style.aspectRatio=img.getAttribute('width')+' / '+img.getAttribute('height');
  });
  const upgrade=new IntersectionObserver(entries=>{
    for(const {target:img,isIntersecting} of entries){
      if(!isIntersecting)continue;
      upgrade.unobserve(img);
      const full=new Image();
      full.src=img.dataset.full;
      full.decode().then(()=>{img.src=full.src}).catch(()=>{});
    }
  },{rootMargin:'100px'});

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
    if(!loading && scale>1.02){
      loading=true;
      images.forEach(img=>upgrade.observe(img));
    }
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
