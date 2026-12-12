// Build from the repository root with Node and sharp. Each letter has two
// focal points in the original, plus an optional width / shorter side.
const sharp=require('sharp');
// Keep in the same order as letterPortals in nire-archive.js.
const details={
  A:["drawings/dibujo-02.svg", .312,.23,.625,.458,.19],
  B:["granada.gif", .185,.316,.589,.475,.16],
  C:["drawings/caballito-de-mar.svg", .082,.578,.559,.196,.195],
  D:["dargelos/artboard-09.jpg", .366,.546,.801,.161],
  E:["earrings-peggy-guggenheim.jpg", .354,.325,.65,.58,.096],
  F:["fernanda-laguna.jpg", .18,.324,.467,.621,.137],
  G:["la-lluvia/poster.jpg", .21,.536,.643,.818,.179],
  H:["hermann-finsterlin.jpg", .29,.597,.657,.553],
  I:["primera-piel.jpg", .172,.484,.676,.34,.124],
  J:["flores-de-mama/flor-02.jpg", .502,.568,.553,.228,.078],
  K:["fuck-me.jpg", .371,.378,.529,.688],
  L:["liquenes.jpg", .153,.23,.623,.462],
  M:["las-metamorfosis/retrato-01.jpg", .179,.572,.44,.321,.136],
  N:["angeles-de-mar.jpg", .263,.302,.509,.343,.117],
  Ñ:["momento-de-refes.jpg", .324,.364,.711,.613],
  O:["la-siesta-obra.webp", .171,.147,.781,.391],
  P:["piedra.jpg", .34,.527,.747,.249,.157],
  Q:["bateria-popular.jpg", .419,.486,.69,.241,.113],
  R:["remedios-varo-obra.webp", .342,.491,.632,.445],
  S:["rollo-con-sales/rollo-01.jpg", .151,.404,.662,.648,.182],
  T:["the-singing-angels.jpg", .264,.19,.55,.415,.122],
  U:["buenos-aires/foto-01.jpg", .263,.435,.672,.734,.198],
  V:["sistema-nervioso/barbara-brandli-sin-titulo.png", .439,.487,.643,.74,.142],
  W:["teatro-anatomico-leiden.jpg", .156,.245,.59,.775],
  X:["si-queria/poster.jpg", .462,.582,.472,.811,.141],
  Y:["bed-in.jpg", .283,.48,.751,.495,.123],
  Z:["bang-hai-ja.jpg", .407,.551,.645,.612,.149]
};
const side=192;
const file='assets/images/coleccion-recortes.webp';
async function build(){
  const tiles=[];
  for(const [i,[filename,x1,y1,x2,y2,size=.106]] of Object.values(details).entries()){
    const path='assets/images/nire/archive/'+filename;
    const source=sharp(path,path.endsWith('.svg')?{density:216}:{});
    const {width,height}=await source.metadata();
    const extent=Math.round(1.4*size*Math.min(width,height));
    for(const [k,[x,y]] of [[x1,y1],[x2,y2]].entries()){
      const left=Math.round(width*x-extent/2),top=Math.round(height*y-extent/2);
      const input=await source.clone().extract({left,top,width:extent,height:extent})
        .flatten({background:'#fff'}).resize(side,side).png().toBuffer();
      tiles.push({input,left:(i%3*2+k)*side,top:Math.floor(i/3)*side});
    }
  }
  await sharp({create:{width:6*side,height:9*side,channels:3,background:'#fff'}})
    .composite(tiles).webp({quality:79}).toFile(file);
}
build();
