import projectFonts from '../config/fonts.json';
export const GOOGLE_FONTS={"google_greatvibes": "Great Vibes", "google_alexbrush": "Alex Brush", "google_allura": "Allura", "google_dancing": "Dancing Script", "google_parisienne": "Parisienne", "google_satisfy": "Satisfy", "google_pacifico": "Pacifico", "google_lobster": "Lobster", "google_yellowtail": "Yellowtail", "google_courgette": "Courgette", "google_sacramento": "Sacramento", "google_kaushan": "Kaushan Script", "google_cookie": "Cookie", "google_marck": "Marck Script", "google_playball":"Playball", "google_norican":"Norican", "google_lobstertwo":"Lobster Two", "google_pattaya":"Pattaya"};
export const FONT_NAMES={segoe:'Segoe Script',brush:'Brush Script MT',lucida:'Lucida Handwriting',chancery:'Apple Chancery',custom:'UserJewelryFont',...GOOGLE_FONTS};
const projectCatalog = new Map(projectFonts.map(font => [font.id, font]));
const projectFaces = new Map();
let customLoaded = false, customFace = null;
for (const font of projectFonts) FONT_NAMES[font.id] = font.family;
export function registerProjectFonts() {
  const group = document.getElementById('projectFonts');
  for (const font of projectFonts) {
    const option = document.createElement('option');
    option.value = font.id; option.textContent = font.label;
    group.append(option);
  }
  group.hidden = projectFonts.length === 0;
}
export function managedFont(key) { return Object.hasOwn(GOOGLE_FONTS,key) || projectCatalog.has(key); }
export function fontLabel(key) { return projectCatalog.get(key)?.label || FONT_NAMES[key]; }
export async function loadCustomFont(file) {
  if (file.size > 20000000) throw Error('La fuente es demasiado grande.');
  const face = new FontFace('UserJewelryFont', await file.arrayBuffer());
  await face.load();
  if (customFace) document.fonts.delete(customFace);
  document.fonts.add(face); customFace = face; customLoaded = true;
}
export function fontSpec(style){return style==='google_lobstertwo'?'italic 700':'normal 400'}
export function fontAvailable(family,style){if(family==='UserJewelryFont')return customLoaded;if(projectCatalog.has(style))return projectFaces.get(style)?.status==='loaded';const c=document.createElement('canvas').getContext('2d');const text='Brihanna Marieli Juana wMWi';let different=false;for(const fallback of ['monospace','serif']){c.font=`${fontSpec(style)} 80px ${fallback}`;const base=c.measureText(text).width;c.font=`${fontSpec(style)} 80px "${family}", ${fallback}`;if(Math.abs(c.measureText(text).width-base)>.01)different=true}return different}
const googleStyles=new Map();
function timeout(p,ms,message){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(message)),ms)})]).finally(()=>clearTimeout(timer))}
function loadGoogleStyles(key){if(googleStyles.has(key))return googleStyles.get(key);const family=GOOGLE_FONTS[key];const link=document.createElement('link');link.rel='stylesheet';link.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(family).replace(/%20/g,'+')+(key==='google_lobstertwo'?':ital,wght@1,700':'')+'&display=swap';const promise=timeout(new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=()=>reject(Error('No se pudo conectar con Google Fonts.'));document.head.append(link)}),12000,'Tiempo de espera agotado al conectar con Google Fonts.').catch(e=>{link.remove();googleStyles.delete(key);throw e});googleStyles.set(key,promise);return promise}
const pendingProject = new Map();
export async function ensureFont(key, word) {
  if (projectCatalog.has(key)) {
    if (projectFaces.get(key)?.status === 'loaded') return;
    if (!pendingProject.has(key)) {
      const font = projectCatalog.get(key);
      const promise = (async () => {
        const face = new FontFace(font.family, `url("${font.url}")`);
        await timeout(face.load(), 12000, 'Tiempo de espera agotado al cargar la fuente del proyecto.');
        document.fonts.add(face); projectFaces.set(key, face);
      })().finally(() => pendingProject.delete(key));
      pendingProject.set(key, promise);
    }
    return pendingProject.get(key);
  }
  if (Object.hasOwn(GOOGLE_FONTS,key)) {
    await loadGoogleStyles(key);
    const faces = await timeout(document.fonts.load(fontSpec(key)+' 80px "'+GOOGLE_FONTS[key]+'"', word),12000,'Tiempo de espera agotado al descargar la fuente.');
    if (!faces.length || faces.some(f=>f.status!=='loaded')) throw Error('No se encontró una fuente compatible.');
  }
}
