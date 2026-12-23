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

    // Only the foreground screen scrolls. Zoom the entire composition.
    let running=false,raf=0,position=0,previous=0,resume=0;
    function tick(time){
      raf=0;
      const end=screen.scrollHeight-screen.clientHeight;
      if(!running || position>=end-1)return;
      if(time>previous){
        position+=Math.min(55,time-previous)*screen.clientHeight/7000;
        previous=time;
        screen.scrollTop=position;
      }
      raf=requestAnimationFrame(tick);
    }
    function start(delay){
      cancelAnimationFrame(raf);
      position=screen.scrollTop;
      previous=performance.now()+delay;
      if(running)raf=requestAnimationFrame(tick);
    }
    function reset(){
      base=0;
      pointer=null;
      transform(1,0,0);
      screen.scrollTop=0;
    }
    // The full-width browser stage can be taller than a landscape phone.
    const threshold=frame.classList.contains('browser-stage') ? .35 : .54;
    observe(frame,threshold,playing=>{
      clearTimeout(resume);
      resume=0;
      running=playing;
      start(1500);
    },reset);
    for(const img of screen.querySelectorAll('img')){
      img.addEventListener('load',()=>{if(running && !raf && !resume)start(1000)});
    }
    new ResizeObserver(()=>{transform(1,0,0);start(800)}).observe(frame);
    // Manual scrolling takes precedence. A pinch never stops playback.
    for(const event of ['wheel','touchstart','keydown']){
      screen.addEventListener(event,e=>{
        if(e.ctrlKey || e.touches?.length>1 || (e.type==='wheel' && !e.deltaY))return;
        if(e.type==='keydown' && !['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))return;
        if(!running)return;
        cancelAnimationFrame(raf);
        clearTimeout(resume);
        resume=setTimeout(()=>{resume=0;start(0)},2400);
      },{passive:true});
    }
  }
})();
