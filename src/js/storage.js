export const STORAGE_KEY='joyeria-plantillas-v1';
export function saveLocal(data){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));return true}catch{return false}}
export function readLocal(){return localStorage.getItem(STORAGE_KEY)}
export function validShape(s){if(!s||!['vector','raster'].includes(s.kind)||![s.bx,s.by,s.bw,s.bh].every(Number.isFinite)||s.bw<=0||s.bh<=0)return false;return s.kind==='vector'?typeof s.d==='string'&&/^[MLCQ0-9. ,\-\s]+$/.test(s.d)&&s.d.length<200000&&Number.isFinite(s.stroke)&&s.stroke>0&&s.stroke<100:typeof s.url==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s.url)&&s.url.length<5000000}
export function download(filename,content,mime){const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
