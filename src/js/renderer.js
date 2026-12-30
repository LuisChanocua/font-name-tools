import { G } from './alphabet.js';
import { $, mk, round } from './utils.js';
import { FONT_NAMES, fontSpec, fontAvailable } from './fonts.js';
import { formatWord, normalizeTypography, graphemes, trackingDistance, positionSeparate } from './typography.js';
const cache=new Map();
export const clearShapeCache=()=>cache.clear();
function vectorShape(word,style,thick,typography){const width=(style==='fine'?3.2:4.8)+thick*.078;const skew=style==='upright'?0.025:style==='fine'?.32:.21;let x=0,paths=[],metrics=[];for(const original of graphemes(word)){const decomp=original.normalize('NFD');const c=decomp[0];const item=G[c];if(!item)throw Error('La caligrafía integrada admite letras latinas, espacios, guiones y apóstrofos. Para otros caracteres, carga una fuente.');let [advance,d]=item;let accents=decomp.slice(1);if(accents){const cx=advance/2+(c===c.toUpperCase()?6:3),cy=/[A-Zbdfhklt]/.test(c)?0:25;for(const mark of accents){if(mark==='\u0301')d+=` M ${cx-3} ${cy} L ${cx+5} ${cy-9}`;else if(mark==='\u0300')d+=` M ${cx-5} ${cy-9} L ${cx+3} ${cy}`;else if(mark==='\u0303')d+=` M ${cx-8} ${cy-2} Q ${cx-4} ${cy-8} ${cx} ${cy-3} Q ${cx+4} ${cy+2} ${cx+8} ${cy-4}`;else if(mark==='\u0308')d+=` M ${cx-5} ${cy-3} L ${cx-5} ${cy-2.8} M ${cx+5} ${cy-3} L ${cx+5} ${cy-2.8}`;else throw Error('Este acento requiere una tipografía del equipo.')}}if(d){
    d=d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,(_,a,b)=>`${round(+a+(typography.joinMode==='separate'?0:x)+skew*(70-+b),4)} ${b}`);
    if(typography.joinMode==='separate'){
      const glyph=mk('path',{d});$('measure').replaceChildren(glyph);const b=glyph.getBBox();
      metrics.push({d,left:b.x-width/2,right:b.x+b.width+width/2});
    }else paths.push(d);
  }else if(typography.joinMode==='separate')metrics.push({blank:true,advance});
  x+=advance+trackingDistance(100,typography.tracking);
}
if(typography.joinMode==='separate'){
  paths=positionSeparate(metrics,100,typography.tracking).filter(m=>!m.blank).map(m=>m.d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,(_,a,b)=>`${round(+a+m.x,4)} ${b}`));
}
if(!paths.length)throw Error('Escribe un nombre.');const g=mk('g');const p=mk('path',{d:paths.join(' '),fill:'none',stroke:'#000','stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});g.append(p);$('measure').replaceChildren(g);const b=p.getBBox();const pad=width/2;return {kind:'vector',d:paths.join(' '),stroke:width,bx:b.x-pad,by:b.y-pad,bw:b.width+width,bh:b.height+width}}
function fontShape(word,style,thick,typography){
  const family=FONT_NAMES[style];
  if(!family||!fontAvailable(family,style))throw Error('Esa tipografía no está disponible. Elige una integrada o carga el archivo de fuente desde tu equipo.');
  const canvas=document.createElement('canvas');
  let c=canvas.getContext('2d',{willReadFrequently:true});
  let em=380;
  function configure(ctx){
    ctx.font=`${fontSpec(style)} ${em}px "${family}"`;
    ctx.textBaseline='alphabetic';ctx.textAlign='left';
    if(typography.joinMode==='natural'&&typography.tracking!==0){
      if(!('letterSpacing' in ctx))throw Error('Tu navegador no admite espaciado natural en Canvas. Usa el modo Separadas o actualiza el navegador.');
      ctx.letterSpacing=trackingDistance(em,typography.tracking)+'px';
    }
  }
  function measure(){
    configure(c);
    const stroke=em*thick*.0015;
    const metric=text=>{
      const m=c.measureText(text);
      return {text,left:-m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,top:-m.actualBoundingBoxAscent,bottom:m.actualBoundingBoxDescent,advance:m.width,blank:!text.trim()};
    };
    const glyphs=typography.joinMode==='separate'
      ? positionSeparate(graphemes(word).map(text=>{
          const m=metric(text);return {...m,left:m.left-stroke/2,right:m.right+stroke/2};
        }),em,typography.tracking)
      : [{...metric(word),x:0}];
    const ink=glyphs.filter(g=>!g.blank);
    if(!ink.length)throw Error('Escribe un nombre.');
    const minX=Math.min(...ink.map(g=>g.x+g.left));
    const maxX=Math.max(...ink.map(g=>g.x+g.right));
    const minY=Math.min(...ink.map(g=>g.top));
    const maxY=Math.max(...ink.map(g=>g.bottom));
    return {ink,minX,maxX,minY,maxY,stroke};
  }
  let measured=measure();
  if(measured.maxX-measured.minX>6500){
    em=Math.max(1,Math.floor(em*6500/(measured.maxX-measured.minX)));
    measured=measure();
  }
  const {ink,minX,maxX,minY,maxY,stroke:s}=measured;
  const pad=Math.ceil(s/2+6);
  canvas.width=Math.max(1,Math.ceil(maxX-minX+pad*2));
  canvas.height=Math.max(1,Math.ceil(maxY-minY+pad*2));
  if(canvas.width>8192||canvas.height>8192)throw Error('Nombre demasiado largo.');
  c=canvas.getContext('2d',{willReadFrequently:true});configure(c);
  c.lineJoin='round';c.lineCap='round';c.lineWidth=s||1;c.fillStyle='#000';c.strokeStyle='#000';
  for(const g of ink){
    const px=g.x-minX+pad,py=-minY+pad;
    if(s>0)c.strokeText(g.text,px,py);
    c.fillText(g.text,px,py);
  }
  const a=c.getImageData(0,0,canvas.width,canvas.height).data;
  let x0=canvas.width,y0=canvas.height,x1=-1,y1=-1;
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(a[(y*canvas.width+x)*4+3]>0){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<0)throw Error('No se pudo dibujar el nombre.');
  const out=document.createElement('canvas');out.width=x1-x0+1;out.height=y1-y0+1;
  out.getContext('2d').drawImage(canvas,x0,y0,out.width,out.height,0,0,out.width,out.height);
  return {kind:'raster',url:out.toDataURL('image/png'),bx:0,by:0,bw:out.width,bh:out.height};
}
export function getShape(word,font,thick,options={}){
  if(word.trim().length>48)throw Error('Usa como máximo 48 caracteres.');
  const typography=normalizeTypography(options);
  word=formatWord(word,typography.caseMode);
  if(!word)throw Error('Escribe un nombre.');
  if(!Object.hasOwn(FONT_NAMES,font)&&!['elegant','upright','fine'].includes(font))throw Error('La tipografía guardada no está disponible. Selecciona otra fuente.');
  const key=JSON.stringify([word,font,thick,typography.tracking,typography.joinMode]);
  if(cache.has(key))return cache.get(key);
  const result=Object.hasOwn(FONT_NAMES,font)?fontShape(word,font,thick,typography):vectorShape(word,font,thick,typography);
  if(cache.size>80)cache.clear();cache.set(key,result);return result;
}
export function drawShape(s,x,y,w,h,mirror=false){const svg=mk('svg',{x,y,width:w,height:h,viewBox:`${s.bx} ${s.by} ${s.bw} ${s.bh}`,preserveAspectRatio:'none',overflow:'visible'});const group=mk('g',mirror?{transform:`translate(${2*s.bx+s.bw} 0) scale(-1 1)`}:{});if(s.kind==='vector')group.append(mk('path',{d:s.d,fill:'none',stroke:'#000','stroke-width':s.stroke,'stroke-linecap':'round','stroke-linejoin':'round'}));else group.append(mk('image',{href:s.url,x:0,y:0,width:s.bw,height:s.bh}));svg.append(group);return svg}
