(function(){
  'use strict';
  const $=s=>document.querySelector(s),baseItems=window.NireArchiveItems||[],shared=new Map();
  const labels={
    es:{backSpread:"Volver a la composición",draw:"Detener la letra y abrir la obra",reveal:"Ver imagen",coverOracle:"Una suerte de I Ching Cultural. La letra del abecedario que te toque es una manifestación de archivo entre el arte y la cultura para vos.",readPage:'Leer el texto',firstFrame:'Volver a la primera imagen',nextFrame:'Siguiente imagen',coverNote:'El diseño como el espacio donde suceden la experimentación y el intercambio.',all:'Todo',alphabetLabel:'Filtrar por letra',readEntry:'Leer la ficha',entryLabel:'Ficha del objeto',referencesLabel:'Referencias visuales',references:'Referencias',reserved:'Por incorporar',objects:'objetos',object:'objeto',skip:'Ir a la colección',indexTitle:'Colección',enter:'Abrir la colección',drawingAlt:'Dibujo de Elisa Cipriani',backHome:'Volver al inicio',backArchive:'Volver al abecedario',collectionOptions:'Opciones de la colección',chance:'Abrir al azar',addPiece:'Sumar una pieza',empty:'Esta parte de la colección todavía está en blanco.',connections:'Se encuentra con',respond:'Sumar una asociación',newEntry:'UNA NUEVA FICHA',composerTitle:'Una pieza para conservar.',composerIntro:'Una imagen, un trazo, una palabra. Armá una estampita y contá por qué merece un lugar en esta colección.',image:'Imagen',imageSize:'Tamaño de imagen',removeImage:'Quitar imagen',stampHint:'El rectángulo es tu papel. Podés combinar una imagen propia, dibujo y una palabra.',pieceName:'Nombre de la pieza',pieceWord:'Una palabra para tu estampita',pieceStory:'Su pequeña historia',storyHint:'Algo que encontraste, recordaste, leíste o imaginaste.',pieceOrigin:'Se encuentra con',pieceAuthor:'Tu nombre (opcional)',savePiece:'Conservar en el archivo ↗',download:'Descargar estampita',publishHint:'Tu pieza y tu texto se suman a la colección compartida.',footer:'UN ARCHIVO EN CONSTRUCCIÓN. UNA COLECCIÓN QUE CONTINÚA.',indexLink:'ÍNDICE ↗',free:'Una asociación libre',piece:'pieza',pieces:'piezas',contribution:'Aporte a la colección',anonymous:'Sin firma',saved:'Tu pieza ya forma parte de la colección.',saving:'Conservando…',unconfigured:'La conservación compartida todavía no está habilitada en la web pública. Podés descargar tu estampita.',offline:'No hay conexión. Tu pieza sigue acá mientras permanecés en esta página.',saveError:'No se pudo conservar la pieza. Sigue acá para que vuelvas a intentarlo.',daily:'Por hoy ya se sumaron muchos aportes. Podés volver mañana.',artRequired:'Agregá una imagen o hacé un trazo para crear tu estampita.',imageError:'Elegí una imagen JPG, PNG o WebP de hasta 20 MB.',loading:'Conectando con la colección compartida…',loadError:'Los aportes compartidos no se pudieron cargar. Podés seguir recorriendo la colección.',stampLabel:'Tu estampita. Dibujá con el lápiz o seleccioná la flecha para mover la imagen.',draw:'Dibujar',move:'Mover imagen',undo:'Deshacer',clear:'Borrar dibujo',notFound:'Esa ficha todavía no está en la colección.'},
    en:{backSpread:"Back to the composition",draw:"Stop on a letter and open the work",reveal:"View image",coverOracle:"A kind of cultural I Ching. The letter you draw is a piece from the archive, between art and culture, for you.",readPage:'Read the text',firstFrame:'Return to the first image',nextFrame:'Next image',coverNote:'Design as a space where experimentation and exchange take place.',all:'All',alphabetLabel:'Filter by letter',readEntry:'Read the entry',entryLabel:'Object entry',referencesLabel:'Visual references',references:'References',reserved:'To be added',objects:'objects',object:'object',skip:'Skip to the collection',indexTitle:'Collection',enter:'Open the collection',drawingAlt:'Drawing by Elisa Cipriani',backHome:'Back to the entrance',backArchive:'Back to the alphabet',collectionOptions:'Collection options',chance:'Open at random',addPiece:'Add a piece',empty:'This part of the collection is still blank.',connections:'Meets with',respond:'Add an association',newEntry:'A NEW ENTRY',composerTitle:'A piece to keep.',composerIntro:'An image, a line, a word. Make a small print and tell us why it deserves a place in this collection.',image:'Image',imageSize:'Image size',removeImage:'Remove image',stampHint:'The rectangle is your paper. Combine your own image, drawing and a word.',pieceName:'Name of the piece',pieceWord:'A word for your print',pieceStory:'Its small story',storyHint:'Something you found, remembered, read or imagined.',pieceOrigin:'Meets with',pieceAuthor:'Your name (optional)',savePiece:'Keep in the archive ↗',download:'Download print',publishHint:'Your piece and text will join the shared collection.',footer:'AN ARCHIVE IN THE MAKING. A COLLECTION THAT CONTINUES.',indexLink:'INDEX ↗',free:'A free association',piece:'piece',pieces:'pieces',contribution:'A contribution to the collection',anonymous:'Unsigned',saved:'Your piece is now part of the collection.',saving:'Keeping…',unconfigured:'Shared storage is not enabled on the public website yet. You can download your print.',offline:'You are offline. Your piece stays here while you remain on this page.',saveError:'The piece could not be saved. It is still here for you to try again.',daily:'Many contributions have already been added today. Come back tomorrow.',artRequired:'Add an image or make a mark to create your print.',imageError:'Choose a JPG, PNG or WebP image up to 20 MB.',loading:'Connecting with the shared collection…',loadError:'Shared contributions could not be loaded. You can still explore the collection.',stampLabel:'Your print. Draw with the pencil or select the arrow to move the image.',draw:'Draw',move:'Move image',undo:'Undo',clear:'Clear drawing',notFound:'This entry is not in the collection yet.'}
  };
  const lang=()=>document.documentElement.lang==='en'?'en':'es',t=key=>labels[lang()][key]||key;
  function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  function projectParagraph(text,formatting=[]){
    const paragraph=node('p','archive-project-paragraph');let cursor=0;
    const marks=formatting.map(mark=>({...mark,start:text.indexOf(mark.text)})).filter(mark=>mark.text&&mark.start>=0).sort((a,b)=>a.start-b.start);
    for(const mark of marks){
      if(mark.start<cursor)continue;
      paragraph.append(document.createTextNode(text.slice(cursor,mark.start)));
      const formatted=node(['strong','em'].includes(mark.tag)?mark.tag:'span','',mark.text);
      paragraph.append(formatted);
      cursor=mark.start+mark.text.length;
    }
    paragraph.append(document.createTextNode(text.slice(cursor)));return paragraph;
  }
  const origin=window.NireCommunityConfig?.apiOrigin?.replace(/\/$/,'');
  const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname),endpoint=origin?origin+'/api/nire/archive':local?'/api/nire/archive':null;
  let route='home',selected=null,pendingSelection=null,cursor=0,loading=false,loadFailed=false,notice='',entryLetter='',entryFrame=0;
  let objectSequence=null;
  const letterPortals=[
    ['A','amapola'],['B','granada'],['C','caballito'],
    ['D','dargelos'],['E','earrings-peggy-guggenheim'],
    ['F','fernanda-laguna'],['G','la-lluvia'],['H','hermann-finsterlin'],
    ['I','primera-piel'],['J','flores-de-mama'],['K','fuck-me'],
    ['L','liquenes'],['M','las-metamorfosis'],['N','angeles-de-mar'],
    ['Ñ','momento-de-refes'],['O','la-siesta'],['P','piedra'],
    ['Q','bateria-popular'],['R','remedios-varo'],['S','rollo-con-sales'],
    ['T','the-singing-angels'],['U','buenos-aires'],['V','sistema-nervioso'],
    ['W','teatro-anatomico-leiden'],['X','si-queria'],['Y','bed-in'],
    ['Z','bang-hai-ja']
  ].map(([letter,id])=>({letter,id}));
  const letterAlphabet=letterPortals.map(p=>p.letter);
  const normalizeLetter=character=>character.toLocaleUpperCase('es').replace(/[ÁÀÄÂ]/g,'A').replace(/[ÉÈËÊ]/g,'E').replace(/[ÍÌÏÎ]/g,'I').replace(/[ÓÒÖÔ]/g,'O').replace(/[ÚÙÜÛ]/g,'U');
  const readingText=c=>[...(c.paragraphs||[]),...(c.sections||[]).flatMap(s=>[...(s.paragraphs||[]),...(s.items||[])]),c.artworkCredit||''].filter(Boolean).join(' ')||c.title||'';
  const hasLetter=(text,letter)=>[...text].some(c=>normalizeLetter(c)===letter);
  const items=()=>[...baseItems,...shared.values()];
  const itemText=item=>item[lang()]||item.es;
  function letterForItem(item){
    if(!item)return '';
    const portal=letterPortals.find(p=>p.id===item.id);if(portal)return portal.letter;
    if(!item.raw)return '';
    const c=itemText(item),first=normalizeLetter(c.word.trim().charAt(0));
    return letterAlphabet.includes(first)&&hasLetter(readingText(c),first)?first:letterAlphabet.find(l=>hasLetter(readingText(c),l))||'';
  }
  function objectHref(id,letter=letterForItem(items().find(i=>i.id===id))){return '#objeto='+encodeURIComponent(id)+(letter?'&letra='+encodeURIComponent(letter):'');}
  const isBrowsing=()=>route==='object';
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  function stopObjectMedia(){
    objectSequence?.destroy();objectSequence=null;
  }
  function paperChannelTable(whitePoint){
    // Normalize the paper color, then roll off highlights before the channel clips.
    const knee=0.83,headroom=1-knee,steps=32;
    return Array.from({length:steps+1},(_,step)=>{
      const level=step/steps*255/whitePoint;
      const tone=level<=knee?level:1-headroom*Math.exp((knee-level)/headroom);
      return tone.toFixed(5);
    }).join(' ');
  }
  function croppedImage(frame){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),image=document.createElementNS(ns,'image');
    const [,,width,height]=frame.crop;
    svg.setAttribute('viewBox',frame.crop.join(' '));
    svg.style.setProperty('--crop-width',width+'px');
    svg.style.setProperty('--crop-height',height+'px');
    svg.setAttribute('preserveAspectRatio','xMidYMid '+(frame.drawing?'meet':'slice'));
    // Clip to the authored crop even when the outer viewport adds space.
    const crop=document.createElementNS(ns,'svg');
    for(const [i,key] of ['x','y','width','height'].entries())crop.setAttribute(key,frame.crop[i]);
    crop.setAttribute('viewBox',frame.crop.join(' '));
    crop.setAttribute('overflow','hidden');
    svg.setAttribute('role','img');svg.setAttribute('aria-label',frame.alt);
    if(frame.drawing)svg.classList.add('is-drawing');
    image.setAttribute('href',frame.image);
    image.setAttribute('width',frame.width);image.setAttribute('height',frame.height);
    if(frame.transform)image.setAttribute('transform',frame.transform);
    crop.append(image);svg.append(crop);
    return svg;
  }
  function renderObjectVideo(item,display,content){
    const video=node('video','archive-object-hero-image archive-object-video');
    let paused=motionPreference.matches,inView=false,suspended=true,destroyed=false;
    video.controls=false;video.disablePictureInPicture=true;video.loop=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='metadata';
    video.width=item.imageWidth;video.height=item.imageHeight;
    video.poster=item.image;video.src=item.video;video.dataset.object=item.id;video.setAttribute('aria-label',content.videoAlt||content.imageAlt||content.title);
    function active(){return inView&&!$('#archive-object-display').inert&&!document.hidden&&isBrowsing()&&selected===item.id&&display.contains(video);}
    function sync(){
      if(destroyed)return;
      if(active()&&!paused){suspended=false;video.play().catch(()=>{});}
      else{suspended=true;video.pause();}
    }
    const control=$('.slide-play');control.hidden=false;
    const labelVideo=()=>{
      if(destroyed)return;
      control.textContent=paused?'▷':'Ⅱ';
      control.setAttribute('aria-label',lang()==='en'?(paused?'Play video':'Pause video'):(paused?'Reproducir video':'Pausar video'));
    };
    function togglePlayback(){paused=!paused;labelVideo();sync();}
    control.onclick=togglePlayback;
    if(!gallery.reading)video.addEventListener('click',togglePlayback);
    video.addEventListener('pause',()=>{if(!suspended)paused=true;labelVideo();});
    video.addEventListener('play',()=>{paused=false;labelVideo();});
    labelVideo();
    display.append(video);
    const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:.1});observer.observe(video);
    objectSequence={sync,destroy(){destroyed=true;suspended=true;observer.disconnect();video.pause();video.removeAttribute('src');video.load();},motionChanged(){if(motionPreference.matches)paused=true;labelVideo();sync();}};
    return video;
  }
  function normalizeContribution(raw){
    if(!raw||raw.version!==1||typeof raw.id!=='string'||typeof raw.title!=='string'||typeof raw.text!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(raw.image||''))return null;
    const offset=Math.max(0,...baseItems.map(i=>Number(i.number)||0));
    return {id:raw.id,number:String(offset+raw.seq).padStart(2,'0'),image:raw.image,imageStatus:'contribution',sourceId:raw.sourceId||'',related:raw.sourceId?[raw.sourceId]:[],es:{word:raw.title,title:raw.title,medium:raw.author||t('anonymous'),imageNote:raw.author||t('anonymous'),tags:[],paragraphs:raw.text.split(/\n\s*\n/).filter(Boolean)},raw};
  }
  const lichenCrops=[[135,198,256,388],[539,300,148,229]];
  function lichenDetail(frame,crop){
    return croppedImage({...frame,crop,width:1024,height:768});
  }
  function framesFor(item){
    const c=itemText(item),fallback=c.imageAlt||c.sequenceAlt||c.title;
    const list=item.gallery?.length?item.gallery:item.sequence;
    const frames=list?.length?list.map(f=>({
      ...f,image:f.image||(item.galleryBase||item.sequenceBase||'')+f.file,
      alt:f[lang()]||f.es||fallback
    })):[{
      image:item.image,video:item.video,width:item.imageWidth,height:item.imageHeight,
      crop:item.imageCrop,alt:c.videoAlt||fallback,drawing:['original','scan'].includes(item.imageStatus)
    }];
    for(const group of ['photographs','illustrations','references']){
      for(const f of item[group]||[]){
        const copy=f[lang()]||f.es||{};
        frames.push({...f,drawing:group==='illustrations',alt:copy.alt||fallback,credit:copy.lines?.join('\n')});
      }
    }
    return frames;
  }

  function slideImage(frame){
    const image=node('img',frame.drawing?'is-drawing':'');
    image.alt=frame.alt;image.decoding='async';image.draggable=false;
    image.src=frame.image;
    return image;
  }

  let gallery=null;
  function setFit(fit){
    $('#archive-object-view').classList.toggle('fit',fit);
    $('#archive-object-display svg')?.setAttribute('preserveAspectRatio','xMidYMid meet');
  }

  // Use only existing project texts. A title or credit alone is not a reading.
  function hasReading(item,copy){
    return Boolean(copy.paragraphs?.length || item.poem?.length ||
      copy.sections?.some(section=>section.paragraphs?.length || section.items?.length));
  }
  function buildReading(item,copy,letter){
    const page=$('#reading-page'),body=$('.script-copy');
    page.lang=copy===item.es?'es':lang();
    $('#reading-title').textContent=copy.title;
    body.replaceChildren();
    const paragraph=p=>projectParagraph(p,copy.formatting);
    for(const p of copy.paragraphs||[])body.append(paragraph(p));
    for(const section of copy.sections||[]){
      if(section.title)body.append(node('h4','',section.title));
      for(const p of section.paragraphs||[])body.append(paragraph(p));
      if(section.items?.length){
        const list=node('ul');
        for(const p of section.items)list.append(node('li','',p));
        body.append(list);
      }
    }
    if(item.poem){
      const poem=node('blockquote','archive-poem');poem.lang='es';
      for(const stanza of item.poem)poem.append(node('p','',stanza));
      body.append(poem);
    }
    if(copy.artworkCredit)body.append(node('p','script-credit',copy.artworkCredit));
    body.prepend(node('span','script-letter',letter));
  }
  // Keep the relief inside the visible ink, including small portrait originals.
  function sizePrint(stage,width,height){
    if(!(width>0&&height>0))return;
    stage.style.setProperty('--print-ratio',String(width/height));
    stage.style.setProperty('--print-limit',width+'px');
    stage.classList.add('has-print');
  }
  function renderStillFrame(frame,stage,compactDrawing){
    const media=frame.flower?flowerImage(frame):frame.crop?croppedImage(frame):slideImage(frame);
    const applyOrientation=()=>{
      if(media.parentElement!==stage||stage!==gallery?.stage)return;
      const [width,height]=frame.crop
        ? frame.crop.slice(2)
        : [media.naturalWidth||frame.width,media.naturalHeight||frame.height];
      const portrait=height>width;
      stage.classList.toggle('is-portrait',portrait);
      setFit(portrait||compactDrawing);
      if(!frame.drawing)sizePrint(stage,width,height);
    };
    if(!frame.crop&&!media.complete)media.addEventListener('load',applyOrientation,{once:true});
    stage.append(media);
    applyOrientation();
  }
  // Each row is a sequence of original frame indices. The lichen study is
  // the existing opening diptych, followed by the four photographs.
  const strip=count=>({rows:[Array.from({length:count},(_,i)=>i)],width:100,cap:34,gap:1});
  const editions={
    A:{focus:'50% 48%'},
    B:{focus:'50% 40%'},
    C:{focus:'50% 50%'},
    D:{pages:true,cover:8,interval:850},
    // Calder's earrings, then two rows of archival photographs.
    E:{calder:true,order:[0,2,3,4,5,1,6,7,8]},
    F:{order:[1,2,3],rows:[[0,1,2]],width:88,cap:48},
    G:{focus:'50% 67%'},
    H:{focus:'52% 62%'},
    I:{pages:true,references:true},
    J:{pages:true,flowers:true,order:[0,2,4,6,8,1,3,5,7,9]},
    K:{focus:'48% 57%'},
    L:{pages:true},
    M:strip(7),
    N:{sequence:true},
    Ñ:{focus:'53% 53%'},
    O:{focus:'54% 48%'},
    P:{pages:true,references:true},
    Q:{focus:'67% 34%'},
    R:{focus:'49% 48%'},
    S:strip(5),
    T:{focus:'52% 45%'},
    U:{rows:[[0,1,2,3,4,5,6]],width:96,cap:38,scale:{1:1.48,3:1.48}},
    V:{pages:true,cover:0,interval:850},
    W:{focus:'50% 62%'},
    X:{focus:'51% 64%'},
    Y:{focus:'50% 56%'},
    Z:{focus:'41% 46%'}
  };
  function editionFrames(item){
    const frames=framesFor(item);
    if(item.id==='liquenes')frames.unshift({...frames[0],diptych:true});
    const layout=editions[letterForItem(item)];
    if(layout?.flowers)frames.forEach(frame=>{frame.flower=true;});
    const order=layout?.order;
    return order?order.map(i=>frames[i]):frames;
  }
  // Simultaneously displayed scans must not share a mutable white point.
  function scanFilter(frame,index){
    const id='scan-tone-'+index;
    if(!document.getElementById(id)){
      const source=$('#archive-paper-white'),filter=source.cloneNode(true);
      filter.id=id;
      filter.querySelectorAll('feComponentTransfer > *').forEach((channel,i)=>
        channel.setAttribute('tableValues',paperChannelTable(frame.whitePoint[i])));
      source.parentNode.append(filter);
    }
    return 'url(#'+id+') url(#archive-film-print)';
  }
  function ratioFor(frame){
    if(frame.diptych)return 1.15;
    if(frame.crop)return frame.crop[2]/frame.crop[3];
    if(frame.width&&frame.height)return frame.width/frame.height;
    return null;
  }
  function editionPlate(frame,i,single){
    const plate=node('button','edition-plate');
    plate.type='button';
    const read=gallery.reading;
    if(read)plate.classList.add('opens-reading');
    plate.setAttribute('aria-label',[read&&t('readPage'),frame.alt,frame.credit].filter(Boolean).join(' · '));
    plate.addEventListener('click',()=>{
      gallery.origin=Number(plate.dataset.number);
      if(objectSequence?.step&&!frame.drawing){
        openReading();
        return;
      }
      if(read){
        openReading(i);
        return;
      }
      showFrame(i);
      (gallery.stage.querySelector('.slide-next')||$('.archive-preview-close')).focus({preventScroll:true});
    });
    plate.dataset.number=String(i);
    if(frame.drawing)plate.classList.add('line-art');
    if(frame.diptych){
      plate.classList.add('study');
      for(const crop of lichenCrops)plate.append(lichenDetail(frame,crop));
    }else if(frame.flower){
      plate.append(flowerImage(frame,frame.drawing));
    }else if(frame.video){
      renderObjectVideo(gallery.item,plate,itemText(gallery.item));
    }else{
      const image=frame.crop?croppedImage(frame):slideImage(frame);
      if(frame.whitePoint)image.style.filter=scanFilter(frame,i);
      if(frame.crop)image.setAttribute('preserveAspectRatio','xMidYMid '+(single?'slice':'meet'));
      plate.append(image);
    }
    return plate;
  }
  // Show a single print at a time. Keep the same button in focus as the
  // image changes, and wait for the next file before removing this one.
  function mountSequence(spread,frames,interval,scrollRoot=null){
    const state=gallery;
    let current=state?.sequenceIndex??0,disposed=false;
    const plate=editionPlate(frames[current],state.frames.indexOf(frames[current]),false);
    spread.append(plate);
    const size=(frame,img)=>{
      const ratio=ratioFor(frame)||img.naturalWidth/img.naturalHeight;
      if(ratio>0)plate.style.setProperty('--ratio',String(ratio));
    };
    const first=plate.querySelector('img');
    // A flower replaces its source image with a canvas in its load handler.
    const initial=current;
    if(frames[current].flower)size(frames[current],first);
    let loading=first&&!first.complete;
    if(loading){
      const ready=()=>{
        loading=false;
        if(disposed||current!==initial)return;
        size(frames[current],first);
        sync();
      };
      first.addEventListener('load',ready,{once:true});
      first.addEventListener('error',ready,{once:true});
    }else size(frames[current],first);

    const play=$('.slide-play');
    let timer,observer,pending=0,inView=!scrollRoot;
    if(scrollRoot){
      observer=new IntersectionObserver(([entry])=>{
        if(disposed)return;
        inView=entry.isIntersecting&&entry.intersectionRatio>=.5;
        sync();
      },{root:scrollRoot,threshold:.5});
      observer.observe(spread);
    }
    state.paused??=motionPreference.matches;
    const active=()=>inView&&!disposed&&gallery===state&&state.intro===false&&!document.hidden&&isBrowsing();
    const wrap=n=>(n+frames.length)%frames.length;
    const cache=new Map();
    function prepare(i){
      if(!cache.has(i)){
        const frame=frames[i],img=slideImage(frame);
        const ready=img.decode?img.decode().then(()=>img,()=>null):new Promise(resolve=>{
          if(img.complete)resolve(img.naturalWidth?img:null);
          else{
            img.onload=()=>resolve(img);
            img.onerror=()=>resolve(null);
          }
        });
        // Cache the small rendered sheets instead of keeping all camera originals decoded.
        cache.set(i,frame.flower?ready.then(source=>source&&flowerPrint(source,frame)):ready);
      }
      return cache.get(i);
    }
    function sync(){
      clearTimeout(timer);
      pending++;
      if(disposed)return;
      play.hidden=!inView;
      play.textContent=state.paused?'▷':'Ⅱ';
      play.setAttribute('aria-label',lang()==='es'
        ?(state.paused?'Reproducir secuencia':'Pausar secuencia')
        :(state.paused?'Play sequence':'Pause sequence'));
      if(!active()||state.paused)return;
      prepare(wrap(current+1));
      prepare(wrap(current+2));
      if(loading)return;
      timer=setTimeout(()=>advance(1),interval);
    }
    async function advance(delta){
      clearTimeout(timer);
      const ticket=++pending;
      for(let n=1;n<frames.length;n++){
        const i=wrap(current+n*delta),img=await prepare(i);
        if(ticket!==pending||!active())return;
        if(!img)continue;
        const frame=frames[i],media=frame.crop&&!frame.flower?croppedImage(frame):img;
        if(frame.whitePoint)media.style.filter=scanFilter(frame,i);
        size(frame,img);
        plate.replaceChildren(media);
        plate.dataset.number=String(state.frames.indexOf(frame));
        plate.setAttribute('aria-label',t('readPage')+' · '+frame.alt);
        state.sequenceIndex=current=i;
        sync();
        return;
      }
      state.paused=true;
      sync();
    }
    play.onclick=()=>{state.paused=!state.paused;sync();};
    objectSequence={
      sync,
      step(delta){if(!inView)return false;state.paused=true;sync();advance(delta);return true;},
      motionChanged(){if(motionPreference.matches)state.paused=true;sync();},
      destroy(){disposed=true;observer?.disconnect();pending++;clearTimeout(timer);play.onclick=null;cache.clear();}
    };
  }

  // Draw in source pixels, independently of the viewport and the scroll position.
  // The first sheet needs a quarter turn after the camera's EXIF orientation.
  // Sample the unmarked paper across the crop. Interpolate the white points
  // so a shadow on one side doesn't force the pencil on the other side to clip.
  function paperLightMap(pixels,width,height){
    const map=node('canvas');
    const cols=map.width=Math.ceil(width/148),rows=map.height=Math.ceil(height/148);
    const ctx=map.getContext('2d');
    const light=ctx.createImageData(cols,rows);
    const bins=new Uint32Array(3*256);
    for(let y=0;y<rows;y++){
      for(let x=0;x<cols;x++){
        bins.fill(0);
        let count=0;
        for(let j=Math.floor(y*height/rows);j<(y+1)*height/rows;j+=4){
          for(let i=Math.floor(x*width/cols);i<(x+1)*width/cols;i+=4){
            const k=4*(j*width+i);
            for(let c=0;c<3;c++)bins[256*c+pixels[k+c]]++;
            count++;
          }
        }
        const dest=4*(y*cols+x);
        for(let c=0;c<3;c++){
          let level=0,total=0;
          while(level<255&&(total+=bins[256*c+level])<count*.56)level++;
          light.data[dest+c]=level;
        }
        light.data[dest+3]=255;
      }
    }
    ctx.putImageData(light,0,0);
    const field=node('canvas');
    field.width=width;field.height=height;
    const out=field.getContext('2d');
    out.drawImage(map,0,0,width,height);
    return out.getImageData(0,0,width,height).data;
  }
  function whitenFlowerPaper(ctx,width,height,frame){
    const image=ctx.getImageData(0,0,width,height),pixels=image.data;
    // The torn sheet sits on wood. Use just the paper's cool white point
    // and leave the warm table and coloured ink outside the adjustment.
    const torn=frame.file==='registro-05.jpg';
    const light=torn?[206,213,239]:paperLightMap(pixels,width,height);
    for(let i=0;i<pixels.length;i+=4){
      const weight=torn?Math.min(1,Math.max(0,(pixels[i+2]-pixels[i]+8)/30)):1;
      if(!weight)continue;
      for(let c=0;c<3;c++){
        const value=pixels[i+c];
        const ratio=Math.min(1,value/Math.max(1,light[torn?c:i+c]));
        const tone=255*ratio*(.52+.48*ratio);
        pixels[i+c]=value+(tone-value)*weight;
      }
    }
    ctx.putImageData(image,0,0);
  }
  function paintFlower(canvas,img,frame){
    const [x,y,w,h]=frame.crop;
    const scale=Math.min(1,2048/Math.max(w,h));
    canvas.width=Math.round(w*scale);
    canvas.height=Math.round(h*scale);
    const ctx=canvas.getContext('2d');
    if(!ctx)return false;
    if(frame.transform){
      ctx.save();
      ctx.translate(0,canvas.height);
      ctx.rotate(-Math.PI/2);
      ctx.drawImage(img,frame.width-y-h,x,h,w,0,0,canvas.height,canvas.width);
      ctx.restore();
    }else{
      ctx.drawImage(img,x,y,w,h,0,0,canvas.width,canvas.height);
    }
    if(!frame.drawing)whitenFlowerPaper(ctx,canvas.width,canvas.height,frame);
    return true;
  }
  function flowerPrint(img,frame){
    img.className='flower-image'+(frame.drawing?' is-drawing':'');
    const canvas=node('canvas',img.className);
    if(!paintFlower(canvas,img,frame))return img;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',frame.alt);
    return canvas;
  }
  function flowerImage(frame,eager=true){
    const img=node('img','flower-image'+(frame.drawing?' is-drawing':''));
    img.alt=frame.alt;
    img.draggable=false;
    img.loading=eager?'eager':'lazy';
    if(eager)img.fetchPriority='high';
    // Leave the native image visible until the cropped version is ready.
    img.addEventListener('load',()=>{
      if(!img.isConnected||!img.naturalWidth)return;
      const print=flowerPrint(img,frame);
      if(print!==img)img.replaceWith(print);
    },{once:true});
    if(frame.drawing)img.addEventListener('error',()=>{
      img.src=frame.image.replace(/\.png$/,'.jpg');
    },{once:true});
    img.src=frame.image;
    return img;
  }
  function flowerPages(spread,frames,interval){
    const drawings=node('div','edition-page flower-drawings');
    const papers=node('div','edition-page sequence flower-photo');
    const row=node('div','flower-row');
    for(const [i,frame] of frames.entries()){
      if(frame.drawing)row.append(editionPlate(frame,i,false));
    }
    drawings.append(row);
    spread.append(drawings,papers);
    mountSequence(papers,frames.filter(frame=>!frame.drawing),interval,spread);
    return papers;
  }

  function makeSpread(item,frames){
    const letter=letterForItem(item),layout=editions[letter],single=frames.length===1;
    const type=layout.pages?'edition-pages':layout.calder?'calder':layout.sequence?'sequence':single?'solo':'series';
    const spread=node('div','edition-spread '+type);
    spread.dataset.letter=letter;
    let captionParent=spread,referenceParent;
    if(layout.flowers){
      captionParent=flowerPages(spread,frames,item.sequenceInterval);
    }else if(layout.cover!=null){
      const first=node('div',letter==='V'?'edition-page series-cover':'edition-page sequence sequence-cover');
      const cover=editionPlate(frames[layout.cover],layout.cover,false);
      cover.style.setProperty('--ratio',String(ratioFor(frames[layout.cover])));
      first.append(cover);
      spread.append(first);
      captionParent=first;
      const second=node('div','edition-page sequence');
      spread.append(second);
      mountSequence(second,frames.filter((_,i)=>i!==layout.cover),layout.interval,spread);
    }else if(layout.pages){
      const first=node('div','edition-page'),second=node('div','edition-page');
      const photos=node('div',layout.references?'reference-photos':'lichen-photos');
      if(layout.references){
        spread.classList.add('with-references');
        referenceParent=second;
      }
      first.append(editionPlate(frames[0],0,false));
      for(let i=1;i<frames.length;i++)photos.append(editionPlate(frames[i],i,false));
      second.append(photos);
      spread.append(first,second);
      captionParent=first;
    }else if(layout.calder){
      const pair=node('div','calder-layout'),lead=node('div','calder-lead'),archive=node('div','calder-archive');
      for(const [i,frame] of frames.entries()){
        const plate=editionPlate(frame,i,false);
        plate.style.setProperty('--ratio',String(ratioFor(frame)));
        (i===0?lead:archive).append(plate);
      }
      pair.append(lead,archive);
      spread.append(pair);
      captionParent=lead;
    }else if(layout.sequence){
      mountSequence(spread,frames,item.sequenceInterval);
    }else if(single){
      spread.style.setProperty('--focus',layout.focus);
      spread.append(editionPlate(frames[0],0,true));
    }else{
      const scroll=node('div','edition-scroll'),sheet=node('div','edition-sheet');
      const gap=layout.gap??.65;
      spread.style.setProperty('--gutter',gap+'cqw');
      for(const indices of layout.rows){
        const row=node('div','edition-row');
        const ratios=indices.map(i=>ratioFor(frames[i])||.85);
        const scales=indices.map(i=>layout.scale?.[i]||1);
        const fit=()=>{
          const units=ratios.reduce((total,r,k)=>total+r*scales[k],0);
          row.style.setProperty('--ideal',(layout.width-gap*(indices.length-1))/units+'cqw');
        };
        for(const [k,i] of indices.entries()){
          const frame=frames[i];
          const plate=editionPlate(frame,i,false);
          plate.style.setProperty('--size',String(scales[k]));
          plate.style.setProperty('--ratio',String(ratios[k]));
          if(!ratioFor(frame)){
            const image=plate.querySelector('img');
            const measure=()=>{
              if(!image.naturalHeight)return;
              ratios[k]=image.naturalWidth/image.naturalHeight;
              plate.style.setProperty('--ratio',String(ratios[k]));
              fit();
            };
            image.addEventListener('load',measure,{once:true});
            if(image.complete)measure();
          }
          row.append(plate);
        }
        fit();
        row.style.setProperty('--cap',layout.cap+'cqh');
        row.style.setProperty('--peak',String(Math.max(...scales)));
        sheet.append(row);
      }
      scroll.append(sheet);spread.append(scroll);
    }
    const copy=itemText(item),caption=node(gallery.reading?'button':'div','edition-caption');
    caption.append(node('span','',copy.title));
    const reference=frames.find(frame=>frame.credit)?.credit.split('\n')[0];
    const byline=copy.artworkCredit||item.raw?.author||(reference?(lang()==='es'?'Referencia · ':'Reference · ')+reference:'');
    if(byline)(referenceParent||caption).append(node('span','edition-author',byline));
    if(gallery.reading){
      caption.type='button';
      caption.setAttribute('aria-label',t('readPage')+' · '+copy.title);
      caption.addEventListener('click',()=>openReading());
    }
    captionParent.append(caption);
    return spread;
  }
  function showSpread(){
    const {stage,item,frames}=gallery;
    stopObjectMedia();
    gallery.index=-1;
    gallery.readingPhoto=undefined;
    stage.replaceChildren();
    stage.className='slide-stage showing-edition';
    stage.dataset.object=item.id;
    const view=$('#archive-object-view');
    view.classList.remove('reading','fit');
    view.classList.add('in-edition');
    $('.archive-preview-close').setAttribute('aria-label',t('backArchive'));
    view.classList.toggle('edge-print',item.id==='flores-de-mama'||(frames.length===1&&!frames[0].drawing));
    $('#reading-page').hidden=true;
    $('#archive-object-display').hidden=false;
    $('.slide-play').hidden=true;
    $('.slide-caption').hidden=true;
    $('#slide-letter').hidden=true;
    $('#slide-status').textContent=itemText(item).title;
    const spread=makeSpread(item,frames);
    stage.append(spread);
    if(gallery.pageScroll)spread.scrollTop=gallery.pageScroll;
    const scroller=stage.querySelector('.edition-scroll');
    if(scroller){
      scroller.scrollLeft=gallery.offset||0;
      scroller.addEventListener('wheel',event=>{
        if(event.ctrlKey||event.deltaX||!event.deltaY||scroller.scrollWidth<=scroller.clientWidth)return;
        event.preventDefault();
        scroller.scrollLeft+=event.deltaY*(event.deltaMode===1?16:1);
      },{passive:false});
    }
    objectSequence?.sync();
  }
  function returnToSpread(){
    const origin=gallery.origin??0;
    showSpread();
    const target=gallery.stage.querySelector('[data-number="'+origin+'"]')||gallery.stage.querySelector('.edition-plate');
    target?.focus({preventScroll:true});
  }

  function openReading(photo){
    gallery.readingPhoto=photo;
    showFrame(gallery.frames.length);
  }
  function showFrame(index){
    const previousRow=gallery.stage.querySelector('.edition-scroll');
    if(previousRow)gallery.offset=previousRow.scrollLeft;
    const pages=gallery.stage.querySelector('.edition-pages');
    if(pages)gallery.pageScroll=pages.scrollTop;
    const view=$('#archive-object-view');
    view.classList.remove('in-edition','edge-print');
    gallery.stage.classList.remove('showing-edition');
    $('.archive-preview-close').setAttribute('aria-label',gallery.hasSpread?t('backSpread'):t('backArchive'));
    const {frames,item,stage,reading}=gallery;
    const count=frames.length+Number(reading);
    gallery.index=(index+count)%count;
    const page=$('#reading-page'),onPage=gallery.index===frames.length;
    const wasReading=!page.hidden;
    stopObjectMedia();
    stage.replaceChildren();
    stage.classList.remove('is-portrait');
    stage.classList.remove('has-print');
    $('#archive-object-view').classList.toggle('reading',onPage);
    page.hidden=!onPage;
    $('.slide-play').hidden=true;
    $('#archive-object-display').hidden=onPage;
    $('.slide-caption').hidden=onPage;
    $('#slide-letter').hidden=onPage;
    if(onPage){
      $('#slide-status').textContent=t('readPage')+' · '+itemText(item).title;
      page.scrollTop=0;page.focus({preventScroll:true});
      return;
    }
    gallery.readingPhoto=undefined;
    const frame=frames[gallery.index];
    stage.dataset.object=item.id;
    if(frame.whitePoint){
      document.querySelectorAll('#archive-paper-white feComponentTransfer > *').forEach((channel,i)=>
        channel.setAttribute('tableValues',paperChannelTable(frame.whitePoint[i])));
    }
    stage.classList.toggle('paper-scan',Boolean(frame.whitePoint));
    if(frame.diptych){
      setFit(false);
      const pair=node('div','lichen-pair');
      pair.setAttribute('role','img');
      pair.setAttribute('aria-label',lang()==='es'?'Díptico de líquenes. Borde de la piedra y detalle de las ramificaciones.':'Lichen diptych. The edge of the stone and a detail of the branching patterns.');
      pair.append(...lichenCrops.map(crop=>lichenDetail(frame,crop)));
      stage.append(pair);
    }else if(frame.video){
      renderObjectVideo(item,stage,itemText(item));
      sizePrint(stage,frame.width,frame.height);
      setFit(false);
    }else{
      const compactDrawing=['amapola','flores-de-mama','caballito'].includes(item.id);
      renderStillFrame(frame,stage,compactDrawing);
    }
    const credit=$('#slide-credit'),copy=itemText(item);
    credit.textContent=frame.credit||item.raw?.author||copy.artworkCredit||'';
    credit.hidden=!credit.textContent;
    // Leave the photograph clear after the introduction. Keep frame-specific credits.
    $('.slide-caption').hidden=!frame.credit;
    const status=(gallery.index+1)+' / '+frames.length+' · '+frame.alt;
    $('#slide-status').textContent=count>1?status:'';
    if(count>1){
      const next=node('button','slide-next');next.type='button';
      const toPage=reading&&gallery.index===frames.length-1;
      next.setAttribute('aria-label',(toPage?t('readPage'):t('nextFrame'))+' · '+status);
      next.addEventListener('click',()=>{
        showFrame(gallery.index+1);
        if(page.hidden)stage.querySelector('.slide-next')?.focus({preventScroll:true});
      });
      stage.append(next);
      if(wasReading)next.focus({preventScroll:true});
      if(!toPage){gallery.preload=new Image();gallery.preload.src=frames[(gallery.index+1)%frames.length].image;}
    }
  }
  $('#reading-page').addEventListener('click',()=>{
    if(window.getSelection()?.toString())return;
    // Click the sheet to see the selected photo. Close or Escape restores the spread.
    if(gallery.frames.length>1&&gallery.readingPhoto!=null)
      showFrame(gallery.readingPhoto);
    else if(gallery.hasSpread)returnToSpread();
    else showFrame(0);
  });
  function showIntro(visible){
    gallery.intro=visible;
    const view=$('#archive-object-view');
    view.classList.toggle('with-intro',visible);
    $('#work-intro').inert=!visible;
    $('#archive-object-display').inert=visible;
    $('#slide-letter').inert=visible;
    $('.slide-play').inert=visible;
    objectSequence?.sync();
  }
  function buildIntro(item,copy,letter){
    const intro=$('#work-intro'),body=$('.intro-text');
    intro.lang=copy===item.es?'es':lang();
    const paragraphs=copy.paragraphs?.length?copy.paragraphs:copy.sections?.[0]?.paragraphs||[];
    const lines=paragraphs.length?paragraphs:[copy.title];
    body.replaceChildren(...lines.map(p=>projectParagraph(p,copy.formatting)));
    body.scrollTop=0;
    const title=$('.intro-title');
    title.textContent=paragraphs.length?copy.title:copy.word!==copy.title?copy.word:'';
    $('.intro-credit').textContent=item.raw?.author||copy.artworkCredit||copy.medium||'';
    const position=letterAlphabet.indexOf(letter)+1;
    $('.intro-number').textContent=position?String(position).padStart(2,'0')+' / '+letterAlphabet.length:'';
  }
  function revealWork(){
    if(!gallery?.intro)return;
    showIntro(false);
    (gallery.stage.querySelector('.edition-plate')||gallery.stage.querySelector('.slide-next')||$('#archive-object-title')).focus({preventScroll:true});
  }
  $('#work-intro').addEventListener('click',event=>{
    if(event.target.closest('button')||!window.getSelection()?.toString())revealWork();
  });
  function renderObject(item){
    const copy=itemText(item),frames=editionFrames(item);
    const stage=node('div','slide-stage'),letter=entryLetter||letterForItem(item);
    const previous=gallery?.item.id===item.id?gallery:null;
    const params=new URLSearchParams(location.hash.slice(1));
    const hasSpread=letterPortals.some(p=>p.id===item.id),reading=hasSpread&&hasReading(item,copy);
    const directSpread=params.get('vista')==='edicion';
    const startOnPaper=reading&&params.get('vista')==='lectura';
    const offset=item.id==='liquenes'?1:0;
    // Existing foto links refer to the original file order.
    const requested=editions[letterForItem(item)]?.order?.indexOf(entryFrame)??(entryFrame+offset);
    const first=hasSpread&&(!params.has('foto')||item.id==='remedios-varo')?-1:(frames[requested]?requested:0);
    gallery={item,frames,stage,reading,hasSpread,index:0,sequenceIndex:previous?.sequenceIndex,paused:previous?.paused,origin:previous?.origin,offset:previous?.offset,pageScroll:previous?.pageScroll,readingPhoto:previous?.readingPhoto};
    $('#archive-object-display').replaceChildren(stage);
    $('#archive-object-title').textContent=copy.title;
    const label=$('#slide-letter');
    label.textContent=letter;
    if(reading){
      buildReading(item,copy,letter);
      const shortcut=node('button','reading-shortcut',letter);
      shortcut.type='button';shortcut.title=t('readPage');
      shortcut.setAttribute('aria-label',letter+' · '+t('readPage'));
      shortcut.addEventListener('click',()=>openReading(gallery.index));
      label.replaceChildren(shortcut);
    }
    buildIntro(item,copy,letter);
    const index=previous?.index??(startOnPaper?frames.length:first);
    if(index===-1)showSpread();else showFrame(index);
    showIntro(previous?.intro??(!directSpread&&!startOnPaper));
  }

  function renderCollection({refresh=false}={}){
    const item=items().find(i=>i.id===selected);
    if(!item)return;
    $('#archive-object-view').hidden=false;
    document.body.classList.add('viewing-slide');
    if(refresh||gallery?.item!==item)renderObject(item);
  }

  const canvas=$('#archive-stamp'),ctx=canvas.getContext('2d'),form=$('#archive-piece-form');
  const fields={title:$('#archive-piece-name'),word:$('#archive-piece-word'),text:$('#archive-piece-story'),author:$('#archive-piece-author'),sourceId:$('#archive-piece-origin')};
  let paths=[],stroke=null,ink='#151515',tool='draw',photo=null,photoPosition={x:.5,y:.45},pointer=null,dirty=false,saving=false,session=0,draftId=crypto.randomUUID(),paintFrame=0,imageRequest=0;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function status(key){notice=key;$('#archive-save-status').textContent=key?t(key):'';}
  function paint(){
    paintFrame=0;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,600,800);ctx.fillStyle='#fff';ctx.fillRect(0,0,600,800);
    if(photo){const scale=Number($('#archive-image-size').value)/100,fit=Math.min(520/photo.width,610/photo.height)*scale,w=photo.width*fit,h=photo.height*fit;ctx.save();ctx.filter='grayscale(1)';ctx.drawImage(photo,photoPosition.x*600-w/2,photoPosition.y*800-h/2,w,h);ctx.restore();}
    ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=2.6;
    for(const path of [...paths,...(stroke?[stroke]:[])]){ctx.strokeStyle=path.ink;ctx.beginPath();for(const[p,i]of path.points.map((p,i)=>[p,i]))i?ctx.lineTo(p[0]*600,p[1]*800):ctx.moveTo(p[0]*600,p[1]*800);if(path.points.length===1){const p=path.points[0];ctx.lineTo(p[0]*600+.1,p[1]*800+.1);}ctx.stroke();}
    const word=fields.word.value.trim();if(word){ctx.fillStyle='#151515';ctx.font='300 38px Helvetica, Arial, sans-serif';ctx.fillText(word,35,731,530);}
    ctx.strokeStyle='#151515';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(35,758);ctx.lineTo(85,758);ctx.stroke();ctx.fillStyle='#151515';ctx.font='400 12px Helvetica, Arial, sans-serif';ctx.fillText('COLECCIÓN / ARCHIVO DE OBJETOS',35,780);
    $('#archive-stamp-undo').disabled=!paths.length;$('#archive-stamp-clear').disabled=!paths.length;
  }
  function schedulePaint(){if(!paintFrame)paintFrame=requestAnimationFrame(paint);}
  function changed(){dirty=true;draftId=crypto.randomUUID();status('');schedulePaint();}
  function setTool(value){tool=value;canvas.dataset.tool=value;document.querySelectorAll('[data-stamp-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stampTool===value)));}
  function releasePointer(){const id=pointer?.id;pointer=null;stroke=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}
  function resetComposer(){session++;imageRequest++;releasePointer();paths=[];photo=null;photoPosition={x:.5,y:.45};ink='#151515';dirty=false;saving=false;draftId=crypto.randomUUID();form.reset();status('');form.querySelectorAll('input,textarea,select,button').forEach(n=>n.disabled=false);$('#archive-save').disabled=false;$('#archive-save').textContent=t('savePiece');$('#archive-image-controls').hidden=true;document.querySelectorAll('[data-stamp-ink]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stampInk===ink)));setTool('draw');schedulePaint();}
  function renderOrigin(){const value=fields.sourceId.value;const free=node('option','',t('free'));free.value='';const list=items().filter(item=>!item.placeholder&&item.image).map(item=>{const o=node('option','',itemText(item).word);o.value=item.id;return o;});fields.sourceId.replaceChildren(free,...list);fields.sourceId.value=value;}
  async function loadImage(url){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=url;});}
  async function useSource(id){const item=items().find(i=>i.id===id);if(!item||!item.image)return;fields.sourceId.value=id;const request=++imageRequest,current=session;try{const image=await loadImage(item.image);if(session!==current||request!==imageRequest||route!=='compose')return;photo=image;photoPosition={x:.5,y:.43};$('#archive-image-controls').hidden=false;setTool('move');changed();}catch(_){status('imageError');}}
  function currentPoint(e){const r=canvas.getBoundingClientRect();return[clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)];}
  canvas.addEventListener('pointerdown',e=>{if(saving||pointer||e.button!==0)return;e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);const p=currentPoint(e);pointer={id:e.pointerId,last:p};if(tool==='draw')stroke={ink,points:[p]};schedulePaint();});
  canvas.addEventListener('pointermove',e=>{if(pointer?.id!==e.pointerId)return;const p=currentPoint(e);if(stroke){const last=stroke.points.at(-1);if(Math.hypot((p[0]-last[0])*600,(p[1]-last[1])*800)>1)stroke.points.push(p);}else if(photo&&tool==='move'){photoPosition.x=clamp(photoPosition.x+p[0]-pointer.last[0],-.5,1.5);photoPosition.y=clamp(photoPosition.y+p[1]-pointer.last[1],-.5,1.5);}pointer.last=p;schedulePaint();});
  function finishStroke(e){if(pointer?.id!==e.pointerId)return;if(stroke&&e.type!=='pointercancel')paths.push(stroke);releasePointer();changed();}
  canvas.addEventListener('pointerup',finishStroke);canvas.addEventListener('pointercancel',finishStroke);canvas.addEventListener('lostpointercapture',e=>{if(pointer?.id===e.pointerId){pointer=null;stroke=null;schedulePaint();}});
  canvas.addEventListener('keydown',e=>{if(saving)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('#archive-stamp-undo').click();}else if(tool==='move'&&photo&&e.key.startsWith('Arrow')){e.preventDefault();const d=e.shiftKey ? .05 : .01;photoPosition.x+=e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0;photoPosition.y+=e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0;changed();}});
  document.querySelectorAll('[data-stamp-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.stampTool)));
  document.querySelectorAll('[data-stamp-ink]').forEach(b=>b.addEventListener('click',()=>{ink=b.dataset.stampInk;document.querySelectorAll('[data-stamp-ink]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));}));
  $('#archive-stamp-undo').addEventListener('click',()=>{if(saving)return;paths.pop();changed();});$('#archive-stamp-clear').addEventListener('click',()=>{if(saving)return;paths=[];changed();});
  Object.values(fields).forEach(field=>field.addEventListener('input',changed));
  $('#archive-image-size').addEventListener('input',changed);$('#archive-image-remove').addEventListener('click',()=>{if(saving)return;imageRequest++;photo=null;$('#archive-image-controls').hidden=true;$('#archive-stamp-file').value='';setTool('draw');changed();});
  $('#archive-stamp-file').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file||saving)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024){status('imageError');e.target.value='';return;}
    const url=URL.createObjectURL(file),request=++imageRequest,current=session;
    try{const image=await loadImage(url);if(current!==session||request!==imageRequest)return;const max=1600,ratio=Math.min(1,max/Math.max(image.width,image.height)),buffer=document.createElement('canvas');buffer.width=Math.max(1,Math.round(image.width*ratio));buffer.height=Math.max(1,Math.round(image.height*ratio));buffer.getContext('2d').drawImage(image,0,0,buffer.width,buffer.height);photo=buffer;photoPosition={x:.5,y:.43};$('#archive-image-size').value='85';$('#archive-image-controls').hidden=false;setTool('move');changed();}catch(_){status('imageError');}finally{URL.revokeObjectURL(url);}
  });
  function artwork(){paint();return canvas.toDataURL('image/jpeg',.9);}
  $('#archive-download').addEventListener('click',()=>{paint();const a=node('a');a.href=canvas.toDataURL('image/png');a.download=(fields.title.value.trim()||'coleccion-estampita').replace(/[^\p{L}\p{N}\- _]/gu,'').slice(0,80)+'.png';a.click();});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(saving)return;fields.title.value=fields.title.value.trim();fields.text.value=fields.text.value.trim();if(!form.reportValidity())return;
    if(!photo&&!paths.length){status('artRequired');canvas.focus();return;}if(!endpoint){status('unconfigured');return;}if(!navigator.onLine){status('offline');return;}
    const payload={version:1,id:draftId,title:fields.title.value.trim(),text:fields.text.value.trim(),author:fields.author.value.trim(),sourceId:fields.sourceId.value,image:artwork()},savedSession=session;
    if(!payload.title||!payload.text){form.reportValidity();return;}saving=true;form.querySelectorAll('input,textarea,select,button').forEach(n=>n.disabled=true);$('#archive-save').disabled=true;$('#archive-save').textContent=t('saving');status('saving');
    try{const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error(response.status===429?'daily':'saveError');const data=await response.json(),item=normalizeContribution(data.entry);if(!item||item.id!==payload.id)throw Error('saveError');shared.set(item.id,item);if(session===savedSession){saving=false;resetComposer();location.hash=objectHref(item.id);$('#archive-announcement').textContent=t('saved');}loadShared();}
    catch(error){if(session===savedSession){saving=false;form.querySelectorAll('input,textarea,select,button').forEach(n=>n.disabled=false);$('#archive-save').disabled=false;$('#archive-save').textContent=t('savePiece');status(error.message==='daily'?'daily':'saveError');}}
  });
  async function loadShared(){
    if(!endpoint||loading)return;loading=true;const before=shared.size,failedBefore=loadFailed;
    try{let more=true;while(more){const response=await fetch(endpoint+'?after='+cursor,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error();const data=await response.json();if(!Array.isArray(data.entries)||!Number.isSafeInteger(data.cursor)||data.cursor<cursor)throw Error();for(const raw of data.entries){const item=normalizeContribution(raw);if(item)shared.set(item.id,item);}const next=data.cursor;more=Boolean(data.hasMore)&&next>cursor;cursor=next;}loadFailed=false;}
    catch(_){loadFailed=true;}finally{loading=false;if(pendingSelection&&shared.has(pendingSelection))showRoute();else if(isBrowsing()&&(before!==shared.size||failedBefore!==loadFailed))renderCollection({refresh:before!==shared.size});}
  }
  function localize(){
    document.querySelectorAll('[data-archive-copy]').forEach(n=>n.textContent=t(n.dataset.archiveCopy));
    document.querySelectorAll('[data-archive-label]').forEach(n=>n.setAttribute('aria-label',t(n.dataset.archiveLabel)));
    document.querySelectorAll('[data-archive-alt]').forEach(n=>n.alt=t(n.dataset.archiveAlt));
    canvas.setAttribute('aria-label',t('stampLabel'));
    for(const [selector,key]of [['[data-stamp-tool=draw]','draw'],['[data-stamp-tool=move]','move'],['#archive-stamp-undo','undo'],['#archive-stamp-clear','clear']])$(selector).setAttribute('aria-label',t(key));
    renderOrigin();if(notice)status(notice);if(saving)$('#archive-save').textContent=t('saving');if(isBrowsing())renderCollection({refresh:true});schedulePaint();
  }
  history.scrollRestoration='manual';
  // A draw opens one work. Closing it starts another draw.
  const cover=$('#archive-cover'),glyph=$('.oracle-letter');
  const field=$('.oracle-field');
  let drawTimer,drawIndex=-1,inspecting=false,pressing=false;
  function shuffleLetter(){
    if(document.hidden&&drawIndex>=0)return;
    const total=letterPortals.length;
    drawIndex=drawIndex<0?Math.floor(Math.random()*total):
      (drawIndex+1+Math.floor(Math.random()*(total-1)))%total;
    glyph.textContent=letterAlphabet[drawIndex];
    // Six columns, nine rows. CSS background positions span five and eight steps.
    field.style.setProperty('--pair',(drawIndex%3)*40+'%');
    field.style.setProperty('--row',Math.floor(drawIndex/3)*12.5+'%');
  }
  function timeDraw(){
    clearInterval(drawTimer);
    if(route==='home'&&!motionPreference.matches&&!inspecting&&!pressing)
      drawTimer=setInterval(shuffleLetter,3700);
  }
  function centerDetails(){
    field.style.setProperty('--drift-x','0%');
    field.style.setProperty('--drift-y','0%');
  }
  function syncOracle(){
    inspecting=pressing=false;
    centerDetails();
    if(route==='home')shuffleLetter();
    timeDraw();
  }
  // Only the print moves, never the apertures or the letter.
  cover.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||motionPreference.matches)return;
    const over=!!e.target.closest('.oracle-detail');
    if(inspecting!==over){inspecting=over;timeDraw();}
    const drift=f=>Math.max(-12,Math.min(12,(f-.5)*23.5))+'%';
    field.style.setProperty('--drift-x',drift(e.clientX/window.innerWidth));
    field.style.setProperty('--drift-y',drift(e.clientY/window.innerHeight));
  });
  cover.addEventListener('pointerleave',()=>{
    centerDetails();
    if(inspecting){inspecting=false;timeDraw();}
  });
  // Keep the visible letter steady between pressing and releasing.
  cover.addEventListener('pointerdown',()=>{pressing=true;timeDraw();});
  function releaseDraw(){
    if(pressing){pressing=false;timeDraw();}
  }
  window.addEventListener('pointerup',releaseDraw);
  window.addEventListener('pointercancel',releaseDraw);
  window.addEventListener('blur',releaseDraw);
  motionPreference.addEventListener('change',syncOracle);
  cover.addEventListener('click',event=>{
    if(route!=='home'||event.target.closest('a'))return;
    const {id,letter}=letterPortals[drawIndex];
    history.pushState({fromOracle:true},'',objectHref(id,letter));
    showRoute();
  });

  function showRoute(initial=false){
    const hash=location.hash.slice(1),params=new URLSearchParams(hash);
    const id=hash.startsWith('objeto=')?params.get('objeto'):null;
    const item=id&&id!=='dibujo-01'?items().find(i=>i.id===id):null;
    // Old links to the sheet and unknown records land on the alphabet.
    pendingSelection=item?null:id;
    selected=item?.id||null;
    if(hash==='edicion')history.replaceState(null,'',location.pathname+location.search);
    route=item?'object':'home';
    entryLetter=letterForItem(item);
    const number=Number(params.get('foto'));
    entryFrame=Number.isSafeInteger(number)&&number>0?number-1:0;
    document.body.dataset.archiveView=route;
    cover.hidden=route!=='home';
    $('#archive-index').hidden=!item;
    $('#archive-composer').hidden=true;
    syncOracle();
    if(item)renderCollection();
    else{
      stopObjectMedia();gallery=null;
      document.body.classList.remove('viewing-slide');
      $('#archive-object-view').hidden=true;
      $('#archive-object-display').replaceChildren();
    }
    if(initial)return;
    window.scrollTo({top:0,behavior:'instant'});
    $(item?'#archive-object-title':'#oracle').focus({preventScroll:true});
  }
  function closePreview(){
    if(gallery?.hasSpread&&!gallery.intro&&gallery.index!==-1){
      returnToSpread();return;
    }
    if(history.state?.fromOracle&&history.length>1){
      history.back();
    }else{
      history.replaceState(null,'',location.pathname+location.search);
      showRoute();
    }
  }
  $('.archive-preview-close').addEventListener('click',closePreview);
  window.addEventListener('hashchange',()=>showRoute());
  document.addEventListener('visibilitychange',()=>objectSequence?.sync());
  motionPreference.addEventListener('change',()=>objectSequence?.motionChanged());
  window.addEventListener('pagehide',stopObjectMedia);
  window.addEventListener('pageshow',e=>{if(e.persisted&&isBrowsing())renderCollection({refresh:true});});
  document.addEventListener('keydown',e=>{
    if(gallery?.intro&&['Enter',' ','ArrowRight'].includes(e.key)&&!e.target.closest('button,a')){
      e.preventDefault();revealWork();return;
    }
    if(gallery&&!gallery.intro&&(gallery.reading||gallery.frames.length>1)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      const delta=e.key==='ArrowLeft'?-1:1;
      if(objectSequence?.step?.(delta))return;
      if(gallery.index===-1){
        const choices=Array.from(gallery.stage.querySelectorAll('.edition-plate'));
        const current=choices.indexOf(document.activeElement);
        const index=current<0?(delta>0?0:choices.length-1):(current+delta+choices.length)%choices.length;
        choices[index].focus({preventScroll:true});
        const page=choices[index].closest('.edition-page');
        (page||choices[index]).scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      }else showFrame(gallery.index+delta);
      return;
    }
    if(e.key==='Escape'&&isBrowsing())closePreview();
  });
  window.addEventListener('pagehide',resetComposer);window.addEventListener('online',loadShared);window.addEventListener('focus',loadShared);setInterval(()=>{if(!document.hidden)loadShared();},30000);
  new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  localize();loadShared();showRoute(true);
}());
