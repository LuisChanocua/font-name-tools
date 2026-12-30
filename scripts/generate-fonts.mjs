import { readdir, writeFile, mkdir } from 'node:fs/promises';
import { join, extname, relative, sep, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const allowed = new Set(['.ttf','.otf','.woff','.woff2']);
export async function scanFonts(dir) {
  async function walk(path) {
    const entries = await readdir(path,{withFileTypes:true});
    const found=[];
    for(const entry of entries) {
      if(entry.name.startsWith('.') || entry.name.toLowerCase()==='licenses') continue;
      const full=join(path,entry.name);
      if(entry.isDirectory()) found.push(...await walk(full));
      else if(entry.isFile() && allowed.has(extname(entry.name).toLowerCase())) found.push(full);
    }
    return found;
  }
  const files = (await walk(dir)).map(file=>relative(dir,file).split(sep).join('/')).sort();
  return files.map(file=>{
    const id=createHash('sha256').update(file).digest('hex').slice(0,24);
    return {id:`project_${id}`,family:`ProjectFont_${id}`,label:basename(file,extname(file)).replace(/[-_]+/g,' '),url:'/fonts/'+file.split('/').map(encodeURIComponent).join('/')};
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir=join(root,'public','fonts');
  await mkdir(dir,{recursive:true});
  const fonts=await scanFonts(dir);
  await mkdir(join(root,'src','config'),{recursive:true});
  await writeFile(join(root,'src','config','fonts.json'),JSON.stringify(fonts,null,2)+'\n');
  console.log(`Fuentes del proyecto: ${fonts.length}`);
}
