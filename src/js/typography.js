export const DEFAULT_TYPOGRAPHY = Object.freeze({caseMode:'original',tracking:0,joinMode:'natural'});

export function normalizeTypography(value={}) {
  const tracking=Number(value.tracking);
  return {
    caseMode:['original','upper','lower','title'].includes(value.caseMode)?value.caseMode:'original',
    tracking:Number.isFinite(tracking)?Math.max(-15,Math.min(30,tracking)):0,
    joinMode:value.joinMode==='separate'?'separate':'natural',
  };
}

export function formatWord(word, mode='original') {
  const text=word.trim().normalize('NFC');
  switch(mode){
    case 'upper':return text.toLocaleUpperCase('es');
    case 'lower':return text.toLocaleLowerCase('es');
    case 'title':return text.toLocaleLowerCase('es').replace(/(^|[\s-])(\p{L})/gu,(_,prefix,letter)=>prefix+letter.toLocaleUpperCase('es'));
    default:return text;
  }
}

export function graphemes(text) {
  return typeof Intl.Segmenter==='function'
    ? Array.from(new Intl.Segmenter('es',{granularity:'grapheme'}).segment(text),item=>item.segment)
    : Array.from(text);
}

// Tracking is a percentage of the nominal em, not a physical gap after scaling.
export function trackingDistance(em,tracking){return em*tracking/100;}

// Independent graphemes are positioned by their ink bounds rather than their advances.
// At tracking 0 the default separation is 5% of an em; negative tracking may overlap.
export function positionSeparate(metrics,em,tracking){
  const gap=em*.05+trackingDistance(em,tracking);
  let cursor=0;
  return metrics.map(m=>{
    if(m.blank){cursor+=m.advance+gap;return {...m,x:cursor,blank:true};}
    const x=cursor-m.left;
    cursor=x+m.right+gap;
    return {...m,x};
  });
}
