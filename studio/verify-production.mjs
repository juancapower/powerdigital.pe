// Compare the static build with HTTPS responses. Never follow links or submit forms.
import {readdirSync,readFileSync,statSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
import {site} from './config.mjs';
import assert from 'node:assert/strict';

assert.equal(site,'https://powerdigital.pe');
const root=new URL('../dist/',import.meta.url);
const files=readdirSync(root,{recursive:true})
 .map(path=>path.replace(/\\/g,'/'))
 .filter(path=>!path.startsWith('.')&&statSync(new URL(path,root)).isFile());
assert(files.includes('index.html')&&files.includes('sitemap.xml')&&files.includes('robots.txt'));
const pending=new Set(files);
async function verify(file,attempt){
 const route='/'+file.replace(/(^|\/)index\.html$/,'$1');
 const url=new URL(route,site);
 assert.equal(url.origin,site);
 if(attempt)url.searchParams.set('version',(process.env.GITHUB_SHA||'check').slice(0,12)+'-'+attempt);
 const expected=readFileSync(new URL(file,root));
 try{
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(10000),headers:{'cache-control':'no-cache'}});
  if(!response.ok)return 'HTTP '+response.status;
  if(file.endsWith('.jpg')&&!response.headers.get('content-type')?.startsWith('image/jpeg'))return 'tipo JPEG incorrecto';
  if(!expected.equals(Buffer.from(await response.arrayBuffer())))return 'contenido diferente';
  if(file.startsWith('social/'))console.log('Portada verificada',site+route,expected.length,'bytes');
  pending.delete(file);
 }catch(err){return err.cause?.code||err.name}
}
for(let attempt=0;attempt<12&&pending.size;attempt++){
 const queue=Array.from(pending);
 const errors=new Set();
 await Promise.all(Array.from({length:5},async()=>{
  while(queue.length){
   const err=await verify(queue.shift(),attempt);
   if(err)errors.add(err);
  }
 }));
 console.log(site,files.length-pending.size,'de',files.length,'archivos verificados',...errors);
 if(pending.size&&attempt<11)await sleep(10000);
}
assert(!pending.size,'La versión publicada no coincide con la compilación. Pendientes: '+[...pending].join(', '));
