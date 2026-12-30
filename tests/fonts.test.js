import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {scanFonts} from '../scripts/generate-fonts.mjs';
test('catalog detects supported formats, encodes paths, ignores licenses and maintains stable IDs',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'jewelry-test-'));
 try{
  await mkdir(join(dir,'sub'));await mkdir(join(dir,'licenses'));
  for(const file of ['Cursiva Elegante.OTF','sub/Mi-fuente.woff2','sub/Mi-fuente.ttf','Prueba.woff','README.md','licenses/ignore.ttf','.hidden.ttf'])await writeFile(join(dir,file),'test fixture, not a font');
  const fonts=await scanFonts(dir);assert.equal(fonts.length,4);assert.equal(new Set(fonts.map(f=>f.id)).size,4);
  assert.ok(fonts.some(f=>f.url==='/fonts/Cursiva%20Elegante.OTF'&&f.label==='Cursiva Elegante'));
  assert.deepEqual(await scanFonts(dir),fonts);
  await writeFile(join(dir,'Nueva.ttf'),'test fixture');const next=await scanFonts(dir);
  assert.ok(fonts.every(f=>next.some(n=>n.id===f.id&&n.url===f.url)));
 }finally{await rm(dir,{recursive:true,force:true})}
});
test('empty directory is valid',async()=>{const dir=await mkdtemp(join(tmpdir(),'jewelry-test-'));try{assert.deepEqual(await scanFonts(dir),[])}finally{await rm(dir,{recursive:true,force:true})}});
