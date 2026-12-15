import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {groups} from './config.mjs';
import {items} from './layout.mjs';
import './build.mjs';
const read=path=>readFileSync('dist/'+path,'utf8');
test('40 productos, sin códigos repetidos, una categoría por producto',()=>{
 assert.equal(items.length,40);
 assert.equal(new Set(items.map(i=>i[0])).size,items.length);
 const all=read('servicios/index.html');
 for(const [code,category,title] of items){
   const g=groups.filter(g=>g[2].split(' ').includes(category));
   assert.equal(g.length,1);
   assert(all.includes('data-service="'+code+'"'));
   assert(read('servicios/'+g[0][0]+'/index.html').includes('<h3>'+title+'</h3>'));
 }
});
test('Las siete páginas públicas incluyen metadatos y rutas válidas',()=>{
 const sitemap=read('sitemap.xml');
 const urls=Array.from(sitemap.matchAll(/<loc>https:\/\/powerdigital\.pe\/([^<]*)<\/loc>/g),m=>m[1]);
 assert.equal(urls.length,7);
 const titles=new Set();
 for(const path of urls){
   const html=read(path+'index.html');
   titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
   assert(html.includes('rel="canonical" href="https://powerdigital.pe/'+path+'"'));
   assert.equal(html.match(/<h1\b/g).length,1);
   assert(!html.includes('drive.google.com'));
   assert(!html.includes('BREVO_API_KEY'));
   JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)[1]);
   for(const [,href] of html.matchAll(/href="\/([^"#?]*)/g))read(href+(href.endsWith('/')||!href?'index.html':''));
 }
 assert.equal(titles.size,7);
});
test('Las direcciones anteriores de entrega se conservan fuera del sitemap',()=>{
 const map=JSON.parse(readFileSync('studio/deliveries.json','utf8'));
 assert.equal(Object.keys(map).length,14);
 for(const [path,id] of Object.entries(map)){
  const html=read(path+'/index.html');
  assert(html.includes('noindex,nofollow'));
  assert(html.includes('https://drive.google.com/drive/folders/'+id));
  assert(!read('sitemap.xml').includes('/'+path+'/'));
 }
});
