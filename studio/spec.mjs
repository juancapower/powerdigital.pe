import './diagnosis.test.mjs';
import {offer as catalog} from './offer.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {groups} from './config.mjs';
import {release} from '../leads/integration.mjs';
import {logos,agenda,calendar,brevoForm} from './config.mjs';
import './build.mjs';
const read=path=>readFileSync('dist/'+path,'utf8');
test('El objetivo lleva a una sola recomendación y a la agenda',()=>{
 for(const html of [read('index.html'),read('servicios/index.html'),readFileSync('PowerDigital.html','utf8')]){
  assert(!/data-service=|data-cat=|class="basket"|Preparar correo|Juan Carlos Cabrera/.test(html));
  const discovery=html.includes('id="diagnostico"');
  if(discovery)assert.equal(html.match(/id="answers">([\s\S]*?)<\/div>/)[1].match(/<button\b/g).length,9);
  else assert.equal(html.match(/data-goal=/g).length,5);
  for(const [key,,goal,title] of groups){
   if(!discovery)assert(html.includes(goal)&&html.includes(title));
   const page=read('servicios/'+key+'/index.html');
   assert(page.includes('data-goal="'+key+'" aria-controls="respuesta" aria-pressed="true"'));
   assert(page.includes(agenda));
  }
  if(release&&html!==readFileSync('PowerDigital.html','utf8')){
    assert(html.includes('data-worker="'+release.origin+'"')&&html.includes('action="/#contacto"'));
    assert(!html.includes(brevoForm));
  }else assert(html.includes('action="'+brevoForm+'"'));
  assert.equal(new URL(brevoForm).hostname,'a75923b4.sibforms.com');
  for(const field of ['PD_NOMBRE','EMAIL','PD_CONSULTA','PD_RESPUESTA','email_address_check','locale','html_type'])assert(html.includes('name="'+field+'"'));
  assert(!html.includes('OPT_IN'));
 }
});
test('32 marcas sin repeticiones, fundador, redes y WhatsApp',()=>{
 const html=read('index.html');
 assert.equal(new Set(logos.map(l=>l[0])).size,32);
 assert.equal(new Set(logos.map(l=>l[1])).size,32);
 for(const [,name] of logos)assert(html.includes('alt="'+name+'"'));
 assert(!html.includes('/undefined'));
 assert(html.includes('<figcaption>JuanCa Power'));
 assert(html.includes('Fundador y CEO de Power Digital</span>'));
 assert(html.includes('juanca-power-conferencista-perfil-interaccion-publico_lz4bwb.webp'));
 assert(html.includes('programación neurolingüística'));
 for(const [key] of groups)assert(html.includes('powerdigital-web-objetivo-'+key+'-'));
 assert(html.includes('PQ_Logo_bg-transparente')&&html.includes('RAIZ_HorizontalLogoTransparente'));
 assert(html.includes('class="quick"'));
 assert.equal(html.match(/class="social-icon"/g).length,3);
});
test('Las once páginas públicas incluyen metadatos y rutas válidas',()=>{
 const sitemap=read('sitemap.xml');
 const urls=Array.from(sitemap.matchAll(/<loc>https:\/\/powerdigital\.pe\/([^<]*)<\/loc>/g),m=>m[1]);
 assert.equal(urls.length,11);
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
 assert.equal(titles.size,11);
});
test('Portada para compartir en WhatsApp y redes',()=>{
 const home=read('index.html');
 assert(home.includes('property="og:title" content="Power Digital | Growth &amp; Technology Partner"'));
 const card=home.match(/property="og:image" content="([^"]+)"/)[1];
 assert.equal(new URL(card).origin,'https://powerdigital.pe');
 assert.match(new URL(card).pathname,/^\/social\/power-digital-[a-f0-9]{10}\.jpg$/);
 const bytes=readFileSync('dist'+new URL(card).pathname);
 assert(bytes.length>0&&bytes.length<300000);
 assert.equal(bytes.readUInt16BE(0),0xffd8);
 for(const path of ['','agenda/','consultoria-ti/','servicios/','servicios/catalogo/',...groups.map(([key])=>'servicios/'+key+'/')]){
  const html=read(path+'index.html');
  assert.equal(html.match(/property="og:image"/g)?.length,1);
  for(const [tag,value] of Object.entries({'og:image':card,'og:image:secure_url':card,'og:image:type':'image/jpeg','og:image:width':1200,'og:image:height':630,'twitter:image':card})){
   assert(html.includes('"'+tag+'" content="'+value+'"'),path+tag);
  }
  assert(html.includes('property="og:image:alt" content="Power Digital · Growth Partner. Impulsamos marcas con propósito."'));
 }
});
test('Las direcciones anteriores de entrega se conservan fuera del sitemap',()=>{
 const map=JSON.parse(readFileSync('studio/deliveries.json','utf8'));
 assert.equal(Object.keys(map).length,14);
 for(const [path,{id}] of Object.entries(map)){
  const html=read(path+'/index.html');
  assert(html.includes('noindex,nofollow,noarchive,noimageindex,nosnippet'));
  assert(html.includes('name="referrer" content="no-referrer"'));
  assert(!/http-equiv="refresh"|<script|canonical|twitter:|og:|<nav|setTimeout/i.test(html));
  assert.equal(html.match(/https:\/\/drive.google.com/g).length,1);
  assert.equal(html.match(/<a /g).length,3);
  assert(html.includes('href="/privacidad/" rel="noreferrer"'));
  assert(html.includes('Ir a mi espacio'));
  assert(html.includes('https://wa.me/51920690260'));
  assert(!read('index.html').includes('href="/'+path+'/'));
  assert(!read('robots.txt').includes(path));
  assert.equal(read('anatoliazapata/index.html'),read('anataoliazapata/index.html'));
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

test('Ver reel abre la película horizontal con subtítulos en español',()=>{
 const home=read('index.html');
 const reel=JSON.parse(readFileSync('studio/media.json','utf8')).reel;
 assert(home.includes('src="https://res.cloudinary.com/ddn6qh7ve/video/upload/'+reel+'"'));
 assert(home.includes('src="/reel.vtt"'));
 assert(read('reel.vtt').startsWith('WEBVTT'));
 assert(!home.includes('Resumen de evento'));
});

test('Todas las reservas pasan por /agenda/ y solo allí se carga Google Calendar',()=>{
 assert.equal(agenda,'/agenda/');
 for(const path of ['','servicios/','servicios/catalogo/',...groups.map(([key])=>'servicios/'+key+'/')]){
   const html=read(path+'index.html');
   assert(!/calendar\.(google\.com|app\.google)/.test(html));
   const links=[...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(?:Agenda|Reservar una cita)/g)];
   assert.equal(links.length,path==='servicios/catalogo/'?1:path==='servicios/'?3:groups.length+(path?2:3));
   assert(links.every(([,url])=>url===agenda));
 }
 const page=read('agenda/index.html');
 assert.equal(new URL(calendar).origin,'https://calendar.google.com');
 assert(page.includes('src="'+calendar+'?gv=true&amp;hl=es"'));
 assert(page.includes('href="'+calendar+'?hl=es"'));
 assert(read('sitemap.xml').includes('https://powerdigital.pe/agenda/'));
 const error=read('404.html');
 assert(error.includes('noindex') && error.includes('href="/agenda/"') && error.includes('href="/"'));
 assert(!read('sitemap.xml').includes('404'));
});


test('Dos verticales con identidad y canal de consultas compartidos',()=>{
 const home=read('index.html'), tech=read('consultoria-ti/index.html');
 for(const link of ['path-growth" href="/servicios/','path-tech" href="/consultoria-ti/'])assert(home.includes(link));
 for(const area of ['operaciones','productividad','procesos','seguridad','soporte']){
  assert(home.includes('href="/consultoria-ti/#'+area+'"'));
  assert(tech.includes('<details id="'+area+'"'));
 }
 assert.equal(tech.match(/data-ti=/g).length,5);
 assert(tech.includes('data-source="/servicios/" data-topic="general"'));
 assert(tech.includes('id="diagnostico-ti"')&&tech.includes('href="/agenda/"'));
 assert(!tech.includes('id="planes"'));
 for(const name of ['Kyndryl','Interbank','Clínica Internacional']){
  assert(home.includes(name));
  assert(!logos.some(([,label])=>label.includes(name)));
  assert(!read('servicios/catalogo/index.html').includes(name));
 }
 const growth=read('servicios/index.html');
 for(const item of [...catalog.packs,...catalog.plans]){
  assert(growth.includes('id="'+item.slug+'" data-product="'+item.id+'"'));
  assert(item.scope.every(line=>growth.includes(line)));
 }
});

test('Catálogo público y aislamiento del diagnóstico',()=>{
 assert.deepEqual(catalog.plans.map(x=>x.id),['PMVIS','PMMKTIT','PMSTART','PMFLEXE','PMFLEX','PMELITE','PMGROW']);
 assert.deepEqual(catalog.packs.map(x=>x.id),['PKID','PKREEL3','PKCAP']);
 assert.equal(catalog.stages.map(([name])=>name[0]).join(''),'POWER');
 assert.equal(catalog.individual.length,7);
 const items=catalog.individual.flatMap(f=>f.items);
 assert.equal(items.length,79);
 assert.equal(new Set(items.map(s=>s.id)).size,79);
 assert.equal(new Set(items.map(s=>s.name)).size,79);
 const page=read('servicios/index.html');
 assert(page.includes('id="comparar"')&&page.includes('id="soluciones"'));
 const detail=read('servicios/catalogo/index.html');
 assert(!page.includes('class="index wrap"')&&!page.includes('class="wrap selection"'));
 assert(page.indexOf('id="brief"')<page.indexOf('id="planes"'));
 assert.equal(page.match(/id="brief"/g).length,1);
 assert(page.includes('id="marcas"')&&page.includes('Marcas que estamos'));
 assert(detail.includes('data-source="/servicios/" data-topic="general"'));
 for(const item of items)assert(detail.includes('data-service-id="'+item.id+'"')&&detail.includes(item.name)&&detail.includes(item.desc));
 for(const {name} of catalog.plans)assert(page.includes(name));
 for(const {name} of catalog.cases)assert(detail.includes(name));
 for(const output of [page,detail,read('index.html'),read('consultoria-ti/index.html'),read('growth.js'),JSON.stringify(catalog)]){
  assert(!/power\s*ups?|video (?:mixto|(?:power )?ia)\b|coach60|coaching individual|descuento|tarifa (?:por|preferencial)|docs\.google\.com\/spreadsheets|white\s*label|S\/\s*\d|USD\s*\d|\$\s*\d|\/partners\//i.test(output));
 }
 assert(!/fetch\(|localStorage|sessionStorage|sendBeacon|\.submit\(|\.requestSubmit\(|gtag\(/.test(read('growth.js')));
});
