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
 for(const [path,{id}] of Object.entries(map)){
  const html=read(path+'/index.html');
  assert(html.includes('noindex,nofollow'));
  assert(html.includes('https://drive.google.com/drive/folders/'+id));
  assert(!read('sitemap.xml').includes('/'+path+'/'));
 }
});

import {contact} from './worker.mjs';
const fields={nombre:'Prueba',correo:'test@example.com',idea:'Un lanzamiento',permiso:'on',tipo:'personal',servicios:['Identidad Power']};
async function simulate(changes={},config={},status=[201,201],origin='https://powerdigital.pe'){
 const calls=[];
 const env={BREVO_API_KEY:crypto.randomUUID(),BREVO_SENDER:'demo@example.com',BREVO_DOI_TEMPLATE:'3',LIMITER:{limit:async()=>({success:true})},...config};
 const req=new Request('https://example.org/consulta',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({...fields,...changes})});
 const res=await contact(req,env,async(url,opts)=>{
  calls.push([url,JSON.parse(opts.body)]);
  return new Response(null,{status:status.shift()});
 });
 return {calls,status:res.status,data:await res.json()};
}
test('Consulta simple dirigida a info sin alta de marketing',async()=>{
 const {calls,status,data}=await simulate();
 assert.equal(status,200);
 assert.equal(calls.length,1);
 assert.equal(calls[0][1].to[0].email,'info@powerdigital.pe');
 assert.equal(calls[0][1].replyTo.email,fields.correo);
 assert.equal(data.confirmation,false);
});
for(const [tipo,list] of [['personal',11],['negocio',12]]){
 test('Doble confirmación para '+tipo,async()=>{
   const {calls,data}=await simulate({tipo,news:'on',includeListIds:[99]});
   assert.equal(data.confirmation,true);
   assert(calls[1][0].endsWith('/doubleOptinConfirmation'));
   assert.deepEqual(calls[1][1].includeListIds,[list]);
 });
}
test('El formulario rechaza datos inválidos sin llamadas externas',async()=>{
 for(const override of [{permiso:''},{website:'bot'},{correo:'sin correo'},{idea:' '},{nombre:'test\r\nCC'},{tipo:'otro'},{servicios:[null]}]){
   const {calls,status}=await simulate(override);
   assert.equal(calls.length,0);assert.equal(status,400);
 }
 assert.equal((await simulate({}, {}, [], 'https://example.org')).status,403);
 assert.equal((await simulate({}, {LIMITER:{limit:async()=>({success:false})}})).status,429);
 assert.equal((await simulate({}, {BREVO_SENDER:''})).status,503);
});
test('No comunica envíos fallidos ni duplica consultas si falla el alta',async()=>{
 const failure=await simulate({news:'on'},{},[401]);
 assert.equal(failure.status,502);assert.equal(failure.calls.length,1);
 const partial=await simulate({news:'on'},{},[201,400]);
 assert.deepEqual(partial.data,{sent:true,confirmation:false});
});
