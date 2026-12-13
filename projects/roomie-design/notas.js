(()=>{
  const section=document.querySelector('#notas'), viewer=document.querySelector('#nota-view');
  const items=[...section.querySelectorAll('.notas-grid button')], photo=viewer.querySelector('img');
  const art=viewer.querySelector('.nota-art'),counter=viewer.querySelector('output');
  const close=viewer.querySelector('.nota-close'), prev=viewer.querySelector('.nota-prev'),next=viewer.querySelector('.nota-next');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pad=n=>String(n).padStart(2,'0');
  let index=0,closing=false,gesture;
  function translate(){
    const en=document.documentElement.lang.startsWith('en');
    section.querySelector('h2').textContent=en?'Roomie — Essays':'Notas de Roomie';
    section.querySelector('.design').textContent=en?'Editorial design and image curation by Elisa Cipriani':'Diseño editorial y curaduría visual por Elisa Cipriani';
    section.querySelector('.texts').textContent=en?'Texts by Valentina Preiti':'Textos de Valentina Preiti';
    close.textContent=en?'Grid −':'Grilla −';
    prev.ariaLabel=en?'Previous':'Anterior';
    next.ariaLabel=en?'Next':'Siguiente';
    art.ariaLabel=en?'Back to grid':'Volver a la grilla';
    viewer.ariaLabel=section.querySelector('h2').textContent;
  }
  translate();
  if (location.hash === '#notas') {
    // Keep the anchor aligned while earlier lazy images acquire their final size.
    let pending = true;
    const stop = () => { pending = false; observer.disconnect(); };
    const align = () => {
      if (pending && !viewer.open && Math.abs(section.getBoundingClientRect().top - 60) > 3)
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
  function display(n){
    index=(n+items.length)%items.length;
    const source=items[index].querySelector('img');
    photo.alt=source.alt;
    photo.getAnimations().forEach(anim=>anim.cancel());
    photo.style.setProperty('--ratio',source.getAttribute('width')/source.getAttribute('height'));
    photo.src=source.dataset.full;
    counter.textContent=pad(index+1)+' / '+items.length;
  }
  function zoom(out){
    const a=items[index].querySelector('img').getBoundingClientRect(), b=photo.getBoundingClientRect();
    const x=a.x+a.width/2-b.x-b.width/2,y=a.y+a.height/2-b.y-b.height/2;
    const opts={duration:reduced.matches?0:out?350:460,easing:out?'cubic-bezier(.5,0,.3,1)':'cubic-bezier(.2,.72,.15,1)',direction:out?'reverse':'normal',fill:'both'};
    photo.getAnimations().forEach(a=>a.cancel());
    viewer.getAnimations().forEach(a=>a.cancel());
    const paper=getComputedStyle(viewer).backgroundColor;
    viewer.animate([{backgroundColor:'transparent'},{backgroundColor:paper}],opts);
    return photo.animate([{transform:'translate('+x+'px,'+y+'px) scale('+a.width/b.width+')'},{transform:'none'}],opts).finished;
  }
  function open(i){
    if(viewer.open)return;
    viewer.showModal();
    display(i);
    zoom(false).catch(()=>{});
  }
  async function back(){
    if(!viewer.open||closing)return;
    closing=true;
    const rect=items[index].getBoundingClientRect();
    if(rect.top<0||rect.bottom>innerHeight)items[index].scrollIntoView({block:'center',behavior:'instant'});
    await zoom(true).catch(()=>{});
    viewer.close();
    items[index].focus({preventScroll:true});
    closing=false;
  }
  function step(n){
    if(closing)return;
    photo.getAnimations().forEach(a=>a.cancel());
    display(index+n);
    if(!reduced.matches)photo.animate([{opacity:.35},{opacity:1}],{duration:200});
  }
  items.forEach((item,i)=>item.onclick=()=>open(i));
  section.querySelector('.notas-grid').addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    const i=items.indexOf(e.target);
    if(i>=0 && (e.key==='+'||e.key==='=')){e.preventDefault();open(i)}
  });
  art.onclick=back;close.onclick=back;
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  viewer.oncancel=e=>{e.preventDefault();back()};
  viewer.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
    if(e.key==='-'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)back();
  };
  art.ontouchstart=e=>{gesture=e.touches.length===1?e.touches[0]:null};
  art.ontouchend=e=>{
    if(!gesture)return;
    const dx=e.changedTouches[0].clientX-gesture.clientX,dy=e.changedTouches[0].clientY-gesture.clientY;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){e.preventDefault();step(dx<0?1:-1)}
    gesture=null;
  };
})();
