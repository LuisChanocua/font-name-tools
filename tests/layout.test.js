import {test} from 'node:test';
import assert from 'node:assert/strict';
import {layout,rowCapacity,PAPER} from '../src/js/layout.js';
import {scaledWidth,proportionalHeight} from '../src/js/dimensions.js';
const settings={pw:PAPER.letter[0],ph:PAPER.letter[1],margin:10,vgap:3,align:'center',labels:true,reference:true};
const row={id:'row1',word:'Brihanna',w:50,h:18,count:2,gap:3,copies:'auto',excluded:[]};
test('two 50 x 18 mm special rows preserve physical dimensions',()=>{
 const result=layout([row],settings);
 assert.equal(result.pages.length,1); assert.equal(rowCapacity(row,settings),3);assert.equal(result.total,6);
 for(const item of result.pages[0].items){assert.equal(item.r.w,50);assert.equal(item.r.h,18);assert.equal(item.copies.length,3);assert.equal(item.copies[1].x-item.copies[0].x,53)}
});
test('pagination and reference margin',()=>{
 const r={...row,count:30};const result=layout([r],settings);assert.ok(result.pages.length>1);assert.equal(result.total,90);
 for(const page of result.pages)for(const item of page.items)assert.ok(item.inkY+item.r.h<=result.bottom+1e-6);
});
test('excluding a single name does not affect positions',()=>{
 const original=layout([row],settings);const changed=layout([{...row,excluded:['0:1']}],settings);
 assert.equal(changed.total,5); assert.deepEqual(changed.pages[0].items[0].copies.map(c=>c.x),original.pages[0].items[0].copies.map(c=>c.x));
});
test('invalid row cannot fit',()=>{const result=layout([{...row,w:250}],settings);assert.equal(result.invalid.length,1);assert.equal(result.total,0)});
test('horizontal scaling keeps height independent',()=>{assert.equal(scaledWidth(1.8,3,1.25),6.75);assert.equal(proportionalHeight(5,2.5),2)});
