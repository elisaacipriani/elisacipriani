(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const shots=document.querySelectorAll('.eg .shot');
  function language(){
    const lang=document.documentElement.lang==='en'?'en':'es';
    for(const shot of shots)shot.firstElementChild.alt=shot.dataset[lang];
  }
  language();
  new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  // Reuse the same six photos for the red details, keeping the original alt text on the base layer.
  for(const photo of document.querySelectorAll('#fiestas .shot > img')){
    const accent=photo.cloneNode(false);
    accent.alt='';
    accent.classList.add('red-accent');
    accent.setAttribute('aria-hidden','true');
    photo.after(accent);
  }

  // Only run a sequence while its original frame is in view.
  function observe(frame,threshold,update,reset){
    let visible=false;
    const sync=()=>update(visible && !document.hidden && !motion.matches);
    new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=threshold;
      if(!entry.isIntersecting)reset?.();
      sync();
    },{threshold:[0,threshold]}).observe(frame);
    motion.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
  }

  for(const movie of document.querySelectorAll('#unicenter video, #hunter-lluvia video')){
    observe(movie,.28,playing=>{
      if(playing)movie.play().catch(()=>{});
      else movie.pause();
    });
  }

  // Each group is either a row of stills or one phone playing a sequence.
  const storyTemplate=document.getElementById('story-viewer');
  const duration=1500;
  function showProgress(progress,index){
    Array.from(progress.children).forEach((bar,i)=>{
      bar.className=i<index?'seen':i===index?'current':'';
    });
  }
  for(const group of document.querySelectorAll('.eg [data-story-user]')){
    const {storyUser,storyAge}=group.dataset;
    const brand=group.id.replace(/-stories$/,'');
    const logo=document.getElementById(brand).querySelector('img');
    const total=group.querySelectorAll('.shot').length;
    group.querySelectorAll('.glass').forEach((screen,index)=>{
      const ui=storyTemplate.content.cloneNode(true);
      const slides=[...screen.querySelectorAll('.shot')];
      const progress=ui.querySelector('.story-progress');
      for(let i=0;i<total;i++)progress.append(document.createElement('span'));
      showProgress(progress,index);
      ui.querySelector('.story-avatar').setAttribute('href',logo.getAttribute('src'));
      const user=ui.querySelector('.story-user');
      const age=ui.querySelector('.story-age');
      user.textContent=storyUser;
      age.textContent=storyAge;
      if(brand==='demaria'){
        user.setAttribute('textLength','220');
        user.setAttribute('lengthAdjust','spacingAndGlyphs');
        age.setAttribute('dx','49');
      }
      ui.querySelector('.story-prompt').textContent='Reply to '+storyUser+'...';
      ui.querySelector('.story-card').prepend(...slides);
      screen.classList.add('story-screen');
      screen.append(ui);

      if(slides.length<2)return;
      let active=0,timer;
      progress.style.setProperty('--story-duration',duration+'ms');
      function displayStory(i){
        slides[active].hidden=true;
        active=i;
        slides[active].hidden=false;
        showProgress(progress,active);
      }
      observe(screen.closest('.phone'),.4,playing=>{
        clearInterval(timer);
        progress.classList.toggle('running',playing);
        if(!playing)return;
        slides.forEach(slide=>slide.firstElementChild.loading='eager');
        timer=setInterval(()=>{
          const next=(active+1)%slides.length;
          const image=slides[next].firstElementChild;
          if(image.complete && image.naturalWidth)displayStory(next);
        },duration);
      },()=>displayStory(0));
    });
  }

  for(const frame of document.querySelectorAll('.laptop-frame, .browser-stage')){
    const preview=frame.firstElementChild;
    const screen=frame.querySelector('.screen');
    let scale=1,x=0,y=0;
    const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
    function transform(s,dx,dy){
      scale=s;
      x=clamp(dx,frame.clientWidth*(1-s),0);
      y=clamp(dy,frame.clientHeight*(1-s),0);
      frame.classList.toggle('magnified',s>1);
      preview.style.transform=s===1?'':'translate('+x+'px,'+y+'px) scale('+s+')';
    }
    function zoom(value,point){
      const rect=frame.getBoundingClientRect();
      const px=point.clientX-rect.left,py=point.clientY-rect.top;
      const next=clamp(value,1,2.5);
      transform(next,px-(px-x)*next/scale,py-(py-y)*next/scale);
    }

    // Trackpad pinch in Chromium and Firefox. Keep ordinary scrolling native.
    let lastWheel=-Infinity,base=0,focus,pointer;
    frame.addEventListener('wheel',e=>{
      if(e.ctrlKey){
        e.preventDefault();
        if(base)return;
        lastWheel=performance.now();
        const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
        zoom(scale*Math.exp(-e.deltaY*unit*.01),e);
      }else if(scale>1 && Math.abs(e.deltaX)>Math.abs(e.deltaY)){
        e.preventDefault();
        transform(scale,x-e.deltaX,y);
      }
    },{passive:false});

    // Safari supplies a cumulative scale from the start of each gesture.
    frame.addEventListener('mousemove',e=>{pointer={clientX:e.clientX,clientY:e.clientY}});
    frame.addEventListener('gesturestart',e=>{
      e.preventDefault();
      if(performance.now()-lastWheel<120)return;
      const r=frame.getBoundingClientRect();
      focus=pointer || (Number.isFinite(e.clientX) && Number.isFinite(e.clientY)
        ? e : {clientX:r.left+r.width/2,clientY:r.top+r.height/2});
      base=scale;
    },{passive:false});
    frame.addEventListener('gesturechange',e=>{
      e.preventDefault();
      if(base && e.scale>0)zoom(base*e.scale,focus);
    },{passive:false});
    frame.addEventListener('gestureend',()=>{base=0});
    window.addEventListener('blur',()=>{base=0});

    // Keep the document as the only vertical scroller, including over links.
    const sheet=frame.closest('.digital');
    const track=document.createElement('div');
    track.className='digital-track';
    sheet.before(track);
    track.append(sheet);

    let pin=0,travel=0,end=0,played=0,visible=false,ready=false;
    let raf=0,timer=0,lastY=window.scrollY,backwards=false;
    function setTravel(){
      // Idle playback uses up the same travel as a gesture, with no empty tail.
      track.style.setProperty('--travel',Math.round(travel*(1-played))+'px');
    }
    function paint(progress){
      screen.scrollTop=Math.round(end*progress);
    }
    function sync(){
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      if(!visible || !travel)return;
      const distance=Math.max(0,pin-track.getBoundingClientRect().top);
      let progress=distance>=Math.round(travel*(1-played)) ? 1 : played+distance/travel;
      paint(progress);
      if(!ready || backwards || motion.matches || document.hidden || progress>=1)return;

      // If the visitor stops, finish the piece without scrolling the page.
      const duration=clamp(5000*end/screen.clientHeight,4500,14000);
      timer=setTimeout(()=>{
        let previous=performance.now();
        function tick(time){
          const step=Math.min(1-progress,clamp(time-previous,0,55)/duration);
          previous=time;
          progress+=step;
          played+=step;
          setTravel();
          paint(progress);
          if(progress<1)raf=requestAnimationFrame(tick);
        }
        raf=requestAnimationFrame(tick);
      },1200);
    }
    function measure(){
      const height=window.innerHeight;
      const offset=frame.getBoundingClientRect().top-sheet.getBoundingClientRect().top;
      // Center the laptop or keep the front window visible on a short viewport.
      const room=height-frame.offsetHeight;
      pin=Math.round((room<0 ? room : room/2)-offset);
      track.style.setProperty('--pin',pin+'px');
      end=Math.max(0,screen.scrollHeight-screen.clientHeight);
      travel=Math.round(Math.min(end,height*1.25));
      setTravel();
      sync();
    }
    window.addEventListener('scroll',()=>{
      const next=window.scrollY;
      if(next===lastY)return;
      backwards=next<lastY;
      lastY=next;
      if(visible)sync();
    },{passive:true});
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      visible=entry.isIntersecting;
      ready=entry.intersectionRatio>=(frame.offsetHeight>window.innerHeight*4/3 ? .5 : .75);
      if(!visible){
        base=0;
        pointer=null;
        transform(1,0,0);
        // Restore space only below the viewport, never above the reader.
        if(entry.boundingClientRect.top>0){
          played=0;
          setTravel();
          paint(0);
        }
      }
      sync();
    },{threshold:[0,.5,.75]}).observe(frame);
    const resize=new ResizeObserver(()=>{
      transform(1,0,0);
      measure();
    });
    resize.observe(sheet);
    resize.observe(screen.firstElementChild);
    window.addEventListener('resize',measure);
    measure();
  }
})();
