(function(){
  'use strict';
  const $=s=>document.querySelector(s),baseItems=window.NireArchiveItems||[],shared=new Map();
  const labels={
    es:{think:"Pensá en algo. Hacé clic cuando quieras.",draw:"Detener la letra y abrir la obra",explore:"Explorar el archivo ↗",again:"Otra consulta",zoomIn:"Acercar",zoomOut:"Alejar",zoomFit:"Ver toda la colección",reveal:"Ver imagen",coverOracle:"Una suerte de I Ching Cultural. La letra del abecedario que te toque es una manifestación de archivo entre el arte y la cultura para vos.",galleryMission:"Archivo de investigación y experimentación en arte y cultura",aboutArchive:"Sobre el archivo ↗",galleryLabel:"Galería",galleryRoute:"Recorrido de la colección",alphabetIndex:"Índice alfabético",previousRecord:"Registro anterior",nextRecord:"Registro siguiente",galleryQuestion:"¿Qué tienen en común un dibujo hecho al teléfono, una piedra levantada en la playa y una obra vista en un museo?",galleryDescription:"Colección reúne fotografías, dibujos, objetos, obras de otros artistas y notas personales. El archivo crece a partir de lo que despierta una pregunta o merece una segunda mirada.",readPage:'Leer el texto',firstFrame:'Volver a la primera imagen',nextFrame:'Siguiente imagen',coverNote:'El diseño como el espacio donde suceden la experimentación y el intercambio.',all:'Todo',alphabetLabel:'Filtrar por letra',readEntry:'Leer la ficha',entryLabel:'Ficha del objeto',referencesLabel:'Referencias visuales',references:'Referencias',reserved:'Por incorporar',objects:'objetos',object:'objeto',skip:'Ir a la colección',indexTitle:'Colección',enter:'Abrir la colección',drawingAlt:'Dibujo de Elisa Cipriani',backHome:'Volver al inicio',backArchive:'← Volver a la colección',collectionOptions:'Opciones de la colección',chance:'Abrir al azar',addPiece:'Sumar una pieza',empty:'Esta parte de la colección todavía está en blanco.',connections:'Se encuentra con',respond:'Sumar una asociación',newEntry:'UNA NUEVA FICHA',composerTitle:'Una pieza para conservar.',composerIntro:'Una imagen, un trazo, una palabra. Armá una estampita y contá por qué merece un lugar en esta colección.',image:'Imagen',imageSize:'Tamaño de imagen',removeImage:'Quitar imagen',stampHint:'El rectángulo es tu papel. Podés combinar una imagen propia, dibujo y una palabra.',pieceName:'Nombre de la pieza',pieceWord:'Una palabra para tu estampita',pieceStory:'Su pequeña historia',storyHint:'Algo que encontraste, recordaste, leíste o imaginaste.',pieceOrigin:'Se encuentra con',pieceAuthor:'Tu nombre (opcional)',savePiece:'Conservar en el archivo ↗',download:'Descargar estampita',publishHint:'Tu pieza y tu texto se suman a la colección compartida.',footer:'UN ARCHIVO EN CONSTRUCCIÓN. UNA COLECCIÓN QUE CONTINÚA.',indexLink:'ÍNDICE ↗',free:'Una asociación libre',piece:'pieza',pieces:'piezas',contribution:'Aporte a la colección',anonymous:'Sin firma',saved:'Tu pieza ya forma parte de la colección.',saving:'Conservando…',unconfigured:'La conservación compartida todavía no está habilitada en la web pública. Podés descargar tu estampita.',offline:'No hay conexión. Tu pieza sigue acá mientras permanecés en esta página.',saveError:'No se pudo conservar la pieza. Sigue acá para que vuelvas a intentarlo.',daily:'Por hoy ya se sumaron muchos aportes. Podés volver mañana.',artRequired:'Agregá una imagen o hacé un trazo para crear tu estampita.',imageError:'Elegí una imagen JPG, PNG o WebP de hasta 20 MB.',loading:'Conectando con la colección compartida…',loadError:'Los aportes compartidos no se pudieron cargar. Podés seguir recorriendo la colección.',stampLabel:'Tu estampita. Dibujá con el lápiz o seleccioná la flecha para mover la imagen.',draw:'Dibujar',move:'Mover imagen',undo:'Deshacer',clear:'Borrar dibujo',notFound:'Esa ficha todavía no está en la colección.'},
    en:{think:"Think of something. Click when you’re ready.",draw:"Stop on a letter and open the work",explore:"Explore the archive ↗",again:"New reading",zoomIn:"Zoom in",zoomOut:"Zoom out",zoomFit:"View entire collection",reveal:"View image",coverOracle:"A kind of cultural I Ching. The letter you draw is a piece from the archive, between art and culture, for you.",galleryMission:"An archive for research and experimentation in art and culture",aboutArchive:"About the archive ↗",galleryLabel:"Gallery",galleryRoute:"Collection gallery",alphabetIndex:"Alphabetical index",previousRecord:"Previous entry",nextRecord:"Next entry",galleryQuestion:"What do a drawing made during a phone call, a stone picked up on the beach, and a work seen in a museum have in common?",galleryDescription:"Collection brings together photographs, drawings, objects, works by other artists, and personal notes. The archive grows from whatever prompts a question or deserves a second look.",readPage:'Read the text',firstFrame:'Return to the first image',nextFrame:'Next image',coverNote:'Design as a space where experimentation and exchange take place.',all:'All',alphabetLabel:'Filter by letter',readEntry:'Read the entry',entryLabel:'Object entry',referencesLabel:'Visual references',references:'References',reserved:'To be added',objects:'objects',object:'object',skip:'Skip to the collection',indexTitle:'Collection',enter:'Open the collection',drawingAlt:'Drawing by Elisa Cipriani',backHome:'Back to the entrance',backArchive:'← Back to the collection',collectionOptions:'Collection options',chance:'Open at random',addPiece:'Add a piece',empty:'This part of the collection is still blank.',connections:'Meets with',respond:'Add an association',newEntry:'A NEW ENTRY',composerTitle:'A piece to keep.',composerIntro:'An image, a line, a word. Make a small print and tell us why it deserves a place in this collection.',image:'Image',imageSize:'Image size',removeImage:'Remove image',stampHint:'The rectangle is your paper. Combine your own image, drawing and a word.',pieceName:'Name of the piece',pieceWord:'A word for your print',pieceStory:'Its small story',storyHint:'Something you found, remembered, read or imagined.',pieceOrigin:'Meets with',pieceAuthor:'Your name (optional)',savePiece:'Keep in the archive ↗',download:'Download print',publishHint:'Your piece and text will join the shared collection.',footer:'AN ARCHIVE IN THE MAKING. A COLLECTION THAT CONTINUES.',indexLink:'INDEX ↗',free:'A free association',piece:'piece',pieces:'pieces',contribution:'A contribution to the collection',anonymous:'Unsigned',saved:'Your piece is now part of the collection.',saving:'Keeping…',unconfigured:'Shared storage is not enabled on the public website yet. You can download your print.',offline:'You are offline. Your piece stays here while you remain on this page.',saveError:'The piece could not be saved. It is still here for you to try again.',daily:'Many contributions have already been added today. Come back tomorrow.',artRequired:'Add an image or make a mark to create your print.',imageError:'Choose a JPG, PNG or WebP image up to 20 MB.',loading:'Connecting with the shared collection…',loadError:'Shared contributions could not be loaded. You can still explore the collection.',stampLabel:'Your print. Draw with the pencil or select the arrow to move the image.',draw:'Draw',move:'Move image',undo:'Undo',clear:'Clear drawing',notFound:'This entry is not in the collection yet.'}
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
  let route='home',selected=null,pendingSelection=null,cursor=0,loading=false,loadFailed=false,notice='',entryLetter='',indexScroll=0,entryFrame=0;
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
  const isBrowsing=()=>route==='index'||route==='object';
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  function stopObjectMedia(){objectSequence?.destroy();objectSequence=null;}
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
  function coverFrame(item){
    const frame=framesFor(item)[0];
    return item.id==='liquenes'?{...frame,crop:lichenCrops[1],width:1024,height:768}:frame;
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

  function slideImage(frame,thumbnail=false){
    const image=node('img',frame.drawing?'is-drawing':'');
    image.alt=thumbnail?'':frame.alt;image.decoding='async';image.draggable=false;
    if(thumbnail)image.loading='lazy';
    image.src=frame.image;
    return image;
  }

  // Center x/y and paper width/height, in the same coordinates at every zoom.
  const galleryLayout = [
    [-887,-460,176,205],[-590,-435,227,175],[-286,-538,160,152],
    [  14,-433,262,176],[ 355,-518,158,206],[ 747,-459,252,227],
    [-821,-148,289,167],[-527,-165,150,186],[-297,-128,210,183],
    [-214, 106, 66,219],[   0,   0,258,186],[ 269,-164,139,214],
    [ 543, -74,226,231],[ 844,-128,158,196],[-913, 185,173,213],
    [-625, 160,282,204],[-352, 280,139,189],[ -61, 296,144,183],
    [ 259, 176,255,200],[ 547, 222,155,165],[ 829, 208,212,239],
    [-775, 479,269,188],[-423, 557,180,185],[ -66, 570,266,155],
    [ 238, 483,185,151],[ 522, 495,184,187],[ 830, 529,221,175]
  ];

  function renderSheet(){
    const sheet=$('#archive-collection');
    if(sheet.dataset.language===lang())return;
    const covers=letterPortals.map(({letter,id},index)=>{
      const item=baseItems.find(i=>i.id===id);
      const frame=coverFrame(item);
      const link=node('a','archive-thumbnail');
      link.href=objectHref(id,letter);
      link.id='plate-'+letter+'1';
      link.dataset.entryLetter=letter;link.dataset.object=id;link.dataset.title=itemText(item).title;
      link.setAttribute('aria-label',letter+' — '+itemText(item).title);
      const [x,y,width,height]=galleryLayout[index];
      Object.assign(link.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
      link.style.zIndex=index+1;
      const paper=node('span',frame.drawing?'plate-image drawing':'plate-image');
      const image=frame.crop?croppedImage(frame):slideImage(frame,true);
      if(frame.crop)image.setAttribute('aria-hidden','true');
      else if(Math.abs(index-focusedPlate)<=4)image.loading='eager';
      paper.append(image);
      link.append(paper);
      return link;
    });
    track.replaceChildren(...covers);
    alphabet.replaceChildren(...letterPortals.map(({letter},position)=>{
      const button=node('button','',letter);
      button.type='button';
      button.addEventListener('click',()=>moveGalleryFocus(position));
      return button;
    }));
    sheet.dataset.language=lang();
    setGalleryFocus(focusedPlate);
  }

  let gallery=null;
  function setFit(fit){
    $('#archive-object-view').classList.toggle('fit',fit);
    $('#archive-object-display svg')?.setAttribute('preserveAspectRatio','xMidYMid meet');
  }

  // Select pieces with an extended text explicitly, so both languages follow the same path.
  const readingIds=new Set([
    'fernanda-laguna','la-lluvia','hermann-finsterlin','primera-piel','las-metamorfosis',
    'angeles-de-mar','la-siesta','piedra','bateria-popular','rollo-con-sales',
    'sistema-nervioso','teatro-anatomico-leiden','bed-in','bang-hai-ja'
  ]);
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
    const media=frame.crop?croppedImage(frame):slideImage(frame);
    const applyOrientation=()=>{
      if(media.parentElement!==stage||stage!==gallery?.stage)return;
      const [width,height]=frame.crop
        ? frame.crop.slice(2)
        : [media.naturalWidth||frame.width,media.naturalHeight||frame.height];
      const portrait=height>width;
      stage.classList.toggle('is-portrait',portrait);
      setFit(portrait||compactDrawing);
      if(!frame.drawing&&!frame.whitePoint)sizePrint(stage,width,height);
    };
    if(!frame.crop&&!media.complete)media.addEventListener('load',applyOrientation,{once:true});
    stage.append(media);
    applyOrientation();
  }
  function showFrame(index){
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
  $('#reading-page').addEventListener('click',e=>{
    if(e.target.closest('button')||!window.getSelection()?.toString())showFrame(0);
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
    $('.intro-letter').textContent=letter;
    const position=letterAlphabet.indexOf(letter)+1;
    $('.intro-number').textContent=position?String(position).padStart(2,'0')+' / '+letterAlphabet.length:'';
  }
  function revealWork(){
    if(!gallery?.intro)return;
    showIntro(false);
    (gallery.stage.querySelector('.slide-next')||$('#archive-object-title')).focus({preventScroll:true});
  }
  $('#work-intro').addEventListener('click',event=>{
    if(event.target.closest('button')||!window.getSelection()?.toString())revealWork();
  });
  function renderObject(item){
    const copy=itemText(item),frames=framesFor(item),reading=readingIds.has(item.id);
    const stage=node('div','slide-stage'),letter=entryLetter||letterForItem(item);
    const previous=gallery?.item.id===item.id?gallery:null;
    // Preserve links to the numbered originals when adding an opening spread.
    let first=entryFrame<frames.length?entryFrame:0;
    if(item.id==='liquenes'){
      frames.unshift({...frames[0],diptych:true});
      if(new URLSearchParams(location.hash.slice(1)).has('foto'))first++;
    }
    gallery={item,frames,stage,reading,index:0};
    $('#archive-object-display').replaceChildren(stage);
    $('#archive-object-title').textContent=copy.title;
    const label=$('#slide-letter');
    label.textContent=letter;
    if(reading){
      buildReading(item,copy,letter);
      const shortcut=node('button','reading-shortcut',letter);
      shortcut.type='button';shortcut.title=t('readPage');
      shortcut.setAttribute('aria-label',letter+' · '+t('readPage'));
      shortcut.addEventListener('click',()=>showFrame(frames.length));
      label.replaceChildren(shortcut);
    }
    buildIntro(item,copy,letter);
    showFrame(previous?.index??first);
    showIntro(previous?.intro??true);
  }

  function renderCollection({refresh=false}={}){
    renderSheet();
    const item=items().find(i=>i.id===pendingSelection||i.id===selected);
    selected=item?.id||null;
    if(item)pendingSelection=null;
    $('#archive-sheet').hidden=Boolean(item);
    $('#archive-object-view').hidden=!item;
    document.body.classList.toggle('viewing-slide',Boolean(item));
    if(item){
      if(refresh||gallery?.item!==item)renderObject(item);
    }else{
      stopObjectMedia();gallery=null;
      $('#archive-object-display').replaceChildren();
    }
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
    catch(_){loadFailed=true;}finally{loading=false;if(isBrowsing()&&(before!==shared.size||failedBefore!==loadFailed))renderCollection({refresh:before!==shared.size});}
  }
  function localize(){
    document.querySelectorAll('[data-archive-copy]').forEach(n=>n.textContent=t(n.dataset.archiveCopy));
    document.querySelectorAll('[data-archive-label]').forEach(n=>n.setAttribute('aria-label',t(n.dataset.archiveLabel)));
    document.querySelectorAll('[data-archive-alt]').forEach(n=>n.alt=t(n.dataset.archiveAlt));
    const galleryHome=$('#gallery-home');
    if(galleryHome)galleryHome.href='/?lang='+lang();
    canvas.setAttribute('aria-label',t('stampLabel'));
    for(const [selector,key]of [['[data-stamp-tool=draw]','draw'],['[data-stamp-tool=move]','move'],['#archive-stamp-undo','undo'],['#archive-stamp-clear','clear']])$(selector).setAttribute('aria-label',t(key));
    renderOrigin();if(notice)status(notice);if(saving)$('#archive-save').textContent=t('saving');if(isBrowsing())renderCollection({refresh:true});schedulePaint();
  }
  history.scrollRestoration='manual';
  // The same letter, crop and record stay together through the three views.
  const cover=$('#archive-cover'),glyph=$('.oracle-letter'),proof=$('.oracle-print');
  let drawTimer,openTimer,drawIndex=-1,drawLocked=false;
  function shuffleLetter(){
    if((document.hidden&&drawIndex>=0)||drawLocked)return;
    const total=letterPortals.length;
    drawIndex=drawIndex<0?Math.floor(Math.random()*total):
      (drawIndex+1+Math.floor(Math.random()*(total-1)))%total;
    glyph.textContent=letterAlphabet[drawIndex];
  }
  function syncOracle(){
    clearInterval(drawTimer);
    clearTimeout(openTimer);
    drawLocked=false;
    cover.classList.remove('is-drawn');
    proof.replaceChildren();
    if(route!=='home')return;
    shuffleLetter();
    if(!motionPreference.matches)drawTimer=setInterval(shuffleLetter,620);
  }
  motionPreference.addEventListener('change',()=>{if(!drawLocked)syncOracle();});
  cover.addEventListener('click',event=>{
    if(route!=='home'||drawLocked||event.target.closest('a'))return;
    if(drawIndex<0)shuffleLetter();
    drawLocked=true;
    clearInterval(drawTimer);
    const {id,letter}=letterPortals[drawIndex];
    const frame=coverFrame(baseItems.find(item=>item.id===id));
    const image=frame.crop?croppedImage(frame):slideImage(frame);
    proof.dataset.object=id;
    proof.classList.toggle('drawing',Boolean(frame.drawing));
    proof.replaceChildren(image);
    cover.classList.add('is-drawn');
    openTimer=setTimeout(()=>{
      if(route!=='home')return;
      setGalleryFocus(drawIndex);
      cancelAnimationFrame(drawId);
      drawId=lastTick=0;
      camera=previousView=null;
      location.hash=objectHref(id,letter);
    },motionPreference.matches?0:1000);
  });

  function showRoute(initial=false){
    const hash=location.hash.slice(1),old=route,previousLetter=entryLetter;
    if(isBrowsing()&&!selected)indexScroll=window.scrollY;
    const params=new URLSearchParams(hash);
    selected=null;pendingSelection=null;entryLetter='';
    const number=Number(params.get('foto'));
    entryFrame=Number.isSafeInteger(number)&&number>0?number-1:0;
    if(hash.startsWith('objeto=')&&params.get('objeto')!=='dibujo-01'){
      route='object';pendingSelection=params.get('objeto');
      const letter=normalizeLetter(params.get('letra')||'');
      entryLetter=letterAlphabet.includes(letter)?letter:'';
    }else route=hash==='archivo'||hash.startsWith('sumar')?'index':'home';
    if(old==='compose')resetComposer();
    $('#archive-cover').hidden=route!=='home';
    $('#archive-index').hidden=!isBrowsing();
    $('#archive-composer').hidden=true;
    document.body.dataset.archiveView=route;
    syncOracle();
    if(isBrowsing())renderCollection();
    else{
      stopObjectMedia();gallery=null;document.body.classList.remove('viewing-slide');
      $('#archive-object-display').replaceChildren();
    }
    const sheet=isBrowsing()&&!selected;
    if(sheet)sizeGallery();
    if(initial)return;
    window.scrollTo({top:sheet?indexScroll:0,behavior:'instant'});
    const last=sheet&&previousLetter&&(
      document.getElementById(history.state?.thumbnailId)||
      [...document.querySelectorAll('.archive-thumbnail')].find(link=>link.dataset.entryLetter===previousLetter)
    );
    const heading=$(selected?'#archive-object-title':sheet?'#archive-index-title':'#archive-title');
    heading.tabIndex=-1;
    (last||heading).focus({preventScroll:true});
  }
  const timeline=$('#archive-collection'),stage=$('.gallery-stage');
  const track=$('.gallery-track'),alphabet=$('.gallery-index');
  const about=$('#statement');
  $('#about')?.addEventListener('click',()=>about?.showModal());
  about?.addEventListener('keydown',event=>event.stopPropagation());
  const previous=$('#gallery-previous'), next=$('#gallery-next');
  const galleryLetter=$('#gallery-letter'), galleryTitle=$('#gallery-title'), galleryCount=$('#gallery-count');
  let focusedPlate=letterAlphabet.indexOf('K');
  let suppressClick=false,opening=false;

  function setGalleryFocus(index){
    focusedPlate=clamp(index,0,letterPortals.length-1);
    const {letter,id}=letterPortals[focusedPlate];
    for(const [position,link] of Array.from(track.children).entries()){
      const current=position===focusedPlate;
      link.tabIndex=current?0:-1;
      const button=alphabet.children[position];
      if(current)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
    galleryLetter.textContent=letter;
    galleryTitle.textContent=itemText(baseItems.find(item=>item.id===id)).title;
    galleryTitle.href=objectHref(id,letter);
    galleryCount.textContent=`${String(focusedPlate+1).padStart(2,'0')} / ${letterPortals.length}`;
    previous.disabled=focusedPlate===0;
    next.disabled=focusedPlate===letterPortals.length-1;
  }

  // World coordinates at the center of the viewport. The sheet stays mounted
  // while reading, so going back recovers the exact crop, even between plates.
  let camera=null, destination=null, drawId=0, lastTick=0;
  let minZoom=0, maxZoom=0, viewWidth=0, viewHeight=0;
  const world={
    left:Math.min(...galleryLayout.map(([x,,w])=>x-w/2)),
    right:Math.max(...galleryLayout.map(([x,,w])=>x+w/2)),
    top:Math.min(...galleryLayout.map(([,y,,h])=>y-h/2)),
    bottom:Math.max(...galleryLayout.map(([,y,,h])=>y+h/2))
  };
  const pointers=new Map();
  let drag=null, pinch=null, safariScale=0;
  function limit({x,y,z}){
    // Keep edge works reachable without letting the entire archive drift away.
    const marginX=Math.min(120,viewWidth*.2/z), marginY=Math.min(96,viewHeight*.2/z);
    return {x:clamp(x,world.left+marginX,world.right-marginX),
            y:clamp(y,world.top+marginY,world.bottom-marginY),z};
  }
  // A signed depth for each letter. Neighbours pass one another at different
  // speeds, while the original paper positions remain the overview at rest.
  const depths=[
    .41,-.71,.94,-.33,.63,-.82, .78,-.55,.92,-.88,.48,-.67,
    .76,-.24,.56,-.73,.89,-.52, .68,-.94,.38,-.46,.81,-.64,
    .53,-.79,.97
  ];
  const plates=galleryLayout.map(([x,y],i)=>({
    x,y,depth:depths[i],response:85+(i*67)%154,
    dx:0,dy:0,zoom:0,offsetX:0,offsetY:0
  }));
  let plateFrame=0,plateTime=0,lookX=0,lookY=0,previousView=null;
  function requestPlateMotion(){
    if(!plateFrame&&camera&&!opening&&!selected)plateFrame=requestAnimationFrame(animatePlates);
  }
  function followCamera(){
    // Measure each image's own screen displacement, including its distance
    // from the zoom anchor. Limit the lag on fast swipes and long key jumps.
    if(previousView&&!motionPreference.matches){
      const prev=previousView,{x,y,z}=camera;
      const dz=z-prev.z;
      const bound=Math.min(76,viewWidth*.1,viewHeight*.14,72*z);
      for(const p of plates){
        const weight=p.depth*.48;
        const dx=(prev.x-x)*z+(p.x-prev.x)*dz;
        const dy=(prev.y-y)*z+(p.y-prev.y)*dz;
        p.dx=clamp(p.dx+dx*weight,-bound,bound);
        p.dy=clamp(p.dy+dy*weight,-bound,bound);
        p.zoom=clamp(p.zoom+dz/z*weight,-.13,.13);
      }
    }
    previousView=camera;
    requestPlateMotion();
  }
  function animatePlates(time){
    plateFrame=0;
    if(opening||selected||route!=='index'){plateTime=0;return;}
    const dt=plateTime?Math.min(64,time-plateTime):16;
    const {x,y,z}=camera;
    const amount=motionPreference.matches?0:clamp((z/minZoom-1)*1.4,0,1);
    const range=Math.min(48,viewWidth*.07,viewHeight*.09,46*z);
    let moving=false;
    plates.forEach((p,i)=>{
      const decay=motionPreference.matches?0:Math.exp(-dt/p.response);
      p.dx*=decay;p.dy*=decay;p.zoom*=decay;
      // A small persistent difference in perspective, plus local pointer drift.
      const depth=p.depth*amount;
      const tx=depth*(range*Math.tanh((p.x-x)/350)+lookX);
      const ty=depth*(range*Math.tanh((p.y-y)/280)+lookY);
      p.offsetX=tx+(p.offsetX-tx)*decay;
      p.offsetY=ty+(p.offsetY-ty)*decay;
      if(Math.abs(p.dx)+Math.abs(p.dy)+Math.abs(p.zoom)*200+
         Math.abs(tx-p.offsetX)+Math.abs(ty-p.offsetY)>.18){
        moving=true;
      }else{
        p.dx=p.dy=p.zoom=0;p.offsetX=tx;p.offsetY=ty;
      }
      const style=track.children[i].style;
      style.translate=(p.offsetX+p.dx)/z+'px '+(p.offsetY+p.dy)/z+'px';
      style.scale=String(1+p.zoom);
    });
    plateTime=moving?time:0;
    if(moving)requestPlateMotion();
  }

  function paintGallery(){
    followCamera();
    const {x,y,z}=camera;
    track.style.setProperty('--annotation-size',Math.min(22,10/z)+'px');
    track.style.transform='translate3d('+(viewWidth/2-x*z)+'px,'+(viewHeight/2-y*z)+'px,0) scale('+z+')';
    const nearest=galleryLayout.reduce((best,[cx,cy],i)=>
      Math.hypot(cx-x,cy-y)<Math.hypot(galleryLayout[best][0]-x,galleryLayout[best][1]-y)?i:best,0);
    if(nearest!==focusedPlate)setGalleryFocus(nearest);
    $('#zoom-out').disabled=destination.z<=minZoom+.0001;
    $('#zoom-in').disabled=destination.z>=maxZoom-.0001;
  }
  function tick(time){
    const k=1-Math.exp(-Math.min(50,lastTick?time-lastTick:16)/76);
    lastTick=time;
    const {x,y,z}=destination;
    // Interpolate translation in screen pixels, keeping the zoom anchor fixed.
    const scale=camera.z+(z-camera.z)*k;
    const blend=z*k/scale;
    camera={x:camera.x+(x-camera.x)*blend,y:camera.y+(y-camera.y)*blend,z:scale};
    if(Math.hypot(camera.x-x,camera.y-y)*z<.18&&Math.abs(z-scale)<.0002){
      camera=destination;drawId=lastTick=0;
    }else drawId=requestAnimationFrame(tick);
    paintGallery();
  }
  function moveTo(p,smooth=true){
    destination=limit(p);
    if(!smooth||motionPreference.matches){
      cancelAnimationFrame(drawId);drawId=lastTick=0;
      camera=destination;paintGallery();
    }else if(!drawId)drawId=requestAnimationFrame(tick);
  }
  function sizeGallery(){
    if(!timeline.clientWidth||!timeline.clientHeight)return;
    viewWidth=timeline.clientWidth;viewHeight=timeline.clientHeight;
    const oldFit=minZoom;
    minZoom=.94*Math.min(viewWidth/(world.right-world.left),viewHeight/(world.bottom-world.top));
    maxZoom=Math.max(1.2,Math.min(viewWidth/330,viewHeight/235),minZoom*2);
    const startZoom=Math.max(minZoom,Math.min(maxZoom,Math.max(.62,Math.min(viewWidth/1220,viewHeight/615))));
    if(!camera){
      const [x,y]=galleryLayout[focusedPlate];
      moveTo({x,y,z:startZoom},false);
    }else if(camera.z===oldFit&&minZoom!==oldFit)fitGallery(false);
    else moveTo({...camera,z:clamp(camera.z,minZoom,maxZoom)},false);
  }
  function fitGallery(smooth=true){
    moveTo({x:(world.left+world.right)/2,y:(world.top+world.bottom)/2,z:minZoom},smooth);
  }
  function zoomAt(factor,point={x:0,y:0},from=point,base=destination,smooth=true){
    const z=clamp(base.z*factor,minZoom,maxZoom);
    if(z===minZoom&&factor<1){fitGallery(smooth);return;}
    moveTo({x:base.x+from.x/base.z-point.x/z,y:base.y+from.y/base.z-point.y/z,z},smooth);
  }
  function pointInView(event){
    const box=timeline.getBoundingClientRect();
    return {x:event.clientX-box.left-viewWidth/2,y:event.clientY-box.top-viewHeight/2};
  }
  function moveGalleryFocus(index){
    if(opening||!camera)return;
    const [x,y]=galleryLayout[clamp(index,0,letterPortals.length-1)];
    moveTo({x,y,z:camera.z});
  }
  galleryTitle.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    track.children[focusedPlate].click();
  });
  previous.addEventListener('click',()=>moveGalleryFocus(focusedPlate-1));
  next.addEventListener('click',()=>moveGalleryFocus(focusedPlate+1));
  $('#zoom-out').addEventListener('click',()=>zoomAt(1/1.4));
  $('#zoom-in').addEventListener('click',()=>zoomAt(1.4));
  $('#zoom-fit').addEventListener('click',()=>fitGallery());
  new ResizeObserver(sizeGallery).observe(timeline);

  function setGalleryLook(x=0,y=0){
    lookX=x*2.7;lookY=y*3.6;
    requestPlateMotion();
  }
  timeline.addEventListener('pointerleave',()=>setGalleryLook(),{passive:true});
  motionPreference.addEventListener('change',()=>setGalleryLook());
  timeline.addEventListener('wheel',event=>{
    event.preventDefault();
    if(opening||pointers.size||safariScale)return;
    const unit=event.deltaMode===1?16:event.deltaMode===2?viewHeight:1;
    if(!event.ctrlKey&&(Math.abs(event.deltaX)>1||event.shiftKey)){
      const {x,y,z}=destination;
      moveTo({x:x+(event.deltaX||event.deltaY)*unit/z,y:y+(event.shiftKey?0:event.deltaY)*unit/z,z});
    }else{
      const delta=event.deltaY*unit*(event.ctrlKey ? .01 : .0024);
      zoomAt(Math.exp(clamp(-delta,-.6,.6)),pointInView(event));
    }
  },{passive:false});
  // Safari on a Mac sends gesture events for a trackpad pinch.
  timeline.addEventListener('gesturestart',event=>{
    event.preventDefault();
    if(!pointers.size&&!opening)safariScale=event.scale||1;
  });
  timeline.addEventListener('gesturechange',event=>{
    event.preventDefault();
    if(!safariScale||pointers.size||opening)return;
    zoomAt(event.scale/safariScale,pointInView(event));
    safariScale=event.scale;
  });
  timeline.addEventListener('gestureend',()=>{safariScale=0;});
  function pair(){
    const [a,b]=pointers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function beginDrag(){
    const [start]=pointers.values();
    drag={start,base:camera,last:start,time:0,vx:0,vy:0};
  }
  timeline.addEventListener('pointerdown',event=>{
    if(opening||event.button!==0||pointers.size>=2)return;
    if(!pointers.size){
      suppressClick=false;setGalleryLook();moveTo(camera,false);
    }
    pointers.set(event.pointerId,pointInView(event));
    if(pointers.size===1)beginDrag();
    else{
      suppressClick=true;
      pinch={...pair(),base:camera};
      for(const id of pointers.keys())timeline.setPointerCapture(id);
    }
  });
  window.addEventListener('pointermove',event=>{
    if(opening||!camera||selected)return;
    if(!pointers.has(event.pointerId)){
      if(!pointers.size&&event.pointerType==='mouse'&&!motionPreference.matches&&timeline.contains(event.target)){
        const p=pointInView(event);
        setGalleryLook(p.x/viewWidth*18,p.y/viewHeight*10);
      }
      return;
    }
    const p=pointInView(event);
    pointers.set(event.pointerId,p);
    if(pinch){
      const now=pair();
      zoomAt(now.distance/pinch.distance,now,pinch,pinch.base,false);
      return;
    }
    const dx=p.x-drag.start.x,dy=p.y-drag.start.y;
    if(!suppressClick&&Math.hypot(dx,dy)<6)return;
    if(!suppressClick){
      suppressClick=true;timeline.setPointerCapture(event.pointerId);
      timeline.classList.add('is-dragging');
    }
    const dt=Math.max(8,event.timeStamp-drag.time);
    drag.vx=drag.vx*.55+(drag.last.x-p.x)/dt*.45;
    drag.vy=drag.vy*.55+(drag.last.y-p.y)/dt*.45;
    drag.time=event.timeStamp;drag.last=p;
    const {x,y,z}=drag.base;
    moveTo({x:x-dx/z,y:y-dy/z,z},false);
  });
  function finishGalleryDrag(event){
    if(!pointers.delete(event.pointerId))return;
    pinch=null;
    if(pointers.size){beginDrag();return;}
    timeline.classList.remove('is-dragging');
    if(suppressClick&&event.type==='pointerup'&&drag.time&&event.timeStamp-drag.time<75&&!motionPreference.matches){
      const {x,y,z}=camera;
      moveTo({x:x+clamp(drag.vx*100,-140,140)/z,y:y+clamp(drag.vy*100,-140,140)/z,z});
    }
    drag=null;
  }
  window.addEventListener('pointerup',finishGalleryDrag);
  window.addEventListener('pointercancel',finishGalleryDrag);
  window.addEventListener('blur',()=>{
    pointers.clear();drag=pinch=null;safariScale=0;timeline.classList.remove('is-dragging');
  });
  timeline.addEventListener('dragstart',event=>event.preventDefault());
  document.addEventListener('keydown',event=>{
    if(!camera||selected||route!=='index'||opening||event.altKey||event.ctrlKey||event.metaKey)return;
    if(['+','=','-','0'].includes(event.key)){
      event.preventDefault();
      if(event.key==='0')fitGallery();else zoomAt(event.key==='-'?1/1.4:1.4);
      return;
    }
    if(!timeline.contains(event.target))return;
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[event.key];
    const index=event.key==='Home'?0:event.key==='End'?letterPortals.length-1:focusedPlate+step;
    if(!Number.isFinite(index))return;
    event.preventDefault();
    const target=clamp(index,0,letterPortals.length-1);
    moveGalleryFocus(target);
    track.children[target].focus({preventScroll:true});
  });

  async function openGalleryWork(link){
    moveTo(camera,false);
    const hash=location.hash;
    const animations=[];
    const animate=!motionPreference.matches&&typeof link.animate==='function';
    if(animate){
      opening=true;
      stage.classList.add('is-opening');
      const bounds=stage.getBoundingClientRect();
      const selectedBounds=link.getBoundingClientRect();
      const center=selectedBounds.left+selectedBounds.width/2;
      for(const [i,card] of Array.from(track.children).entries()){
        const box=card.getBoundingClientRect();
        if(box.right<bounds.left||box.left>bounds.right||box.bottom<bounds.top||box.top>bounds.bottom)continue;
        const delta=box.left+box.width/2-center;
        const distance=card===link?0:Math.sign(delta)*clamp(bounds.width*.14+Math.abs(delta)*.15,100,300);
        const duration=card===link?490:420+depths[i]*74;
        animations.push(card.animate([
          {transform:'translate(-50%, -50%) translateX(0)',opacity:1,offset:0},
          {opacity:card===link ? .66 : .48,offset:.44},
          {transform:'translate(-50%, -50%) translateX('+distance/camera.z+'px)',opacity:0,offset:1}
        ],{duration,easing:'cubic-bezier(.28,.66,.24,1)',fill:'forwards'}));
      }
      await Promise.allSettled(animations.map(animation=>animation.finished));
    }
    try{
      if(location.hash!==hash||!isBrowsing()||selected)return;
      setGalleryFocus(letterAlphabet.indexOf(link.dataset.entryLetter));
      history.replaceState({...history.state,thumbnailId:link.id},'',location.href);
      history.pushState({fromSheet:true},'',link.href);
      showRoute();
      if(animate&&selected)$('#archive-object-view').animate([{opacity:0},{opacity:1}],{
        duration:380,easing:'cubic-bezier(.24,.55,.32,1)'
      });
    }finally{
      animations.forEach(animation=>animation.cancel());
      stage.classList.remove('is-opening');
      setGalleryLook();
      opening=false;
    }
  }

  timeline.addEventListener('click',event=>{
    if(suppressClick&&event.detail){
      suppressClick=false;
      event.preventDefault();
      return;
    }
    const link=event.target.closest('.archive-thumbnail');
    if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(!opening)openGalleryWork(link);
  });
  function closePreview(){
    if(history.state?.fromSheet)history.back();
    else{history.replaceState(null,'','#archivo');showRoute();}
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
      e.preventDefault();showFrame(gallery.index+(e.key==='ArrowLeft'?-1:1));return;
    }
    if(e.key==='Escape'&&route!=='home'){if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&route==='compose')return;if(isBrowsing()&&selected){closePreview();return;}location.hash=route==='index'?'inicio':'archivo';}
  });
  window.addEventListener('pagehide',resetComposer);window.addEventListener('online',loadShared);window.addEventListener('focus',loadShared);setInterval(()=>{if(!document.hidden)loadShared();},30000);
  new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  localize();loadShared();showRoute(true);
}());
