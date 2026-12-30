import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_TYPOGRAPHY,normalizeTypography,formatWord,graphemes,trackingDistance,positionSeparate} from '../src/js/typography.js';
import {layout,PAPER} from '../src/js/layout.js';

test('case transformation preserves raw text and Spanish accents',()=>{
  const raw='  María-jOSÉ Ñandú  ';
  assert.equal(formatWord(raw,'original'),'María-jOSÉ Ñandú');
  assert.equal(formatWord(raw,'upper'),'MARÍA-JOSÉ ÑANDÚ');
  assert.equal(formatWord(raw,'lower'),'maría-josé ñandú');
  assert.equal(formatWord(raw,'title'),'María-José Ñandú');
  assert.equal(raw,'  María-jOSÉ Ñandú  ');
});
test('legacy settings and malformed values use compatible defaults',()=>{
  assert.deepEqual(normalizeTypography({}),DEFAULT_TYPOGRAPHY);
  assert.deepEqual(normalizeTypography({caseMode:'bad',tracking:'bad',joinMode:'bad'}),DEFAULT_TYPOGRAPHY);
  assert.equal(normalizeTypography({tracking:100}).tracking,30);
  assert.equal(normalizeTypography({tracking:-100}).tracking,-15);
  assert.deepEqual(normalizeTypography({caseMode:'upper',tracking:'12',joinMode:'separate'}),{caseMode:'upper',tracking:12,joinMode:'separate'});
});
test('accented graphemes remain together',()=>{
  assert.deepEqual(graphemes('n\u0303a\u0301'),['n\u0303','a\u0301']);
});
test('separated letters use actual bounds, signed tracking and space advance',()=>{
  const glyphs=[{left:-3,right:27},{left:2,right:16},{blank:true,advance:12},{left:-5,right:15}];
  for(const tracking of [-15,0,20]){
    const out=positionSeparate(glyphs,100,tracking);
    assert.equal(out[0].x+out[0].left,0);
    assert.equal(out[1].x+out[1].left-(out[0].x+out[0].right),5+trackingDistance(100,tracking));
    assert.equal(out[3].x+out[3].left-(out[1].x+out[1].right),12+2*(5+tracking));
  }
});
test('typography settings do not change final dimensions or copy layout',()=>{
  const s={pw:PAPER.letter[0],ph:PAPER.letter[1],margin:10,vgap:3,align:'center',labels:true,reference:true};
  const row={id:'x',word:'Brihanna',w:50,h:18,count:2,gap:3,copies:'auto',excluded:[]};
  const before=layout([row],s),after=layout([{...row,caseMode:'upper',tracking:20,joinMode:'separate'}],s);
  assert.equal(after.total,before.total);
  assert.deepEqual(after.pages[0].items.map(i=>[i.r.w,i.r.h,i.inkY,i.copies]),before.pages[0].items.map(i=>[i.r.w,i.r.h,i.inkY,i.copies]));
});
