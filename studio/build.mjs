import {technology,techBanner} from './partner.mjs';
import * as guides from './resources.mjs';
import {resources} from '../leads/resources.mjs';
import {offer} from './offer.mjs';
import {growth,banner,catalogue} from './growth.mjs';
import {createHash} from 'node:crypto';
import {bookPage,bookRelease} from '../backend/integration.mjs';
import {attention,sheet} from './attention.mjs';
import {pages,legalPage,privacySummary,company} from './legal.mjs';
import {integrate,release} from '../leads/integration.mjs';
import {withPreferences} from './preferences.mjs';
import {protect} from './security.mjs';
import {delivery} from './space.mjs';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {booking,missing} from './appointments.mjs';
import {groups,site,mail,agenda} from './config.mjs';
import {brand,icon,services,image,logo,sections} from './layout.mjs';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
// Solo el ID público del flujo web verificado. Vacío mantiene Google desactivado.
const stream='G-JFC1WRDSZ7';
if(stream&&!/^G-[A-Z0-9]{10}$/.test(stream))throw Error('ID del flujo web inválido');
const tracking=file=>read(file).replace('__PD_STREAM__',stream);
const save=(name,content)=>{
  mkdirSync('dist/'+name.split('/').slice(0,-1).join('/'),{recursive:true});
  writeFileSync('dist/'+name,name.endsWith('.html')?protect(content):content);
};
// Ship a fixed JPEG. Only the artwork changes its URL, independently of the page cache.
const artwork=readFileSync(new URL('social/portada.jpg',import.meta.url));
const cardPath='social/power-digital-'+createHash('sha256').update(artwork).digest('hex').slice(0,10)+'.jpg';
save(cardPath,artwork);
const card=site+'/'+cardPath;
const cardAlt='Power Digital · Growth Partner. Impulsamos marcas con propósito.';
const homeTitle='Power Digital | Growth &amp; Technology Partner en Perú';
const summary='Impulsamos marcas con propósito. Estrategia de marca, contenido con IA, publicidad, consultoría TI y transformación digital para tu negocio en Perú.';
const business={'@type':'Organization','@id':site+'/#estudio',name:'Power Digital',legalName:company,url:site+'/',email:mail,telephone:'+51920690260',logo,slogan:'Impulsamos marcas con propósito',areaServed:'Perú',sameAs:['https://www.instagram.com/powerdigital.ai/','https://www.tiktok.com/@powerdigital.ai'],founder:{'@type':'Person',name:'JuanCa Power'}};
const fonts='https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;family=DM+Sans:wght@400;500;600;650;700;750&amp;family=Instrument+Serif:ital@1&amp;display=swap';
function head(title,desc,route,schema,privatePage=false){
 const url=site+route;
 const shareTitle=route==='/'?'Power Digital | Growth &amp; Technology Partner':title;
 const shareDesc=route==='/'?'Impulsamos marcas con propósito. Estrategia de marca, IA, marketing digital y consultoría TI en Perú.':desc;
 return `<!doctype html>
<html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#060811">
<meta name="robots" content="${privatePage?'noindex,nofollow,noarchive':'index,follow,max-image-preview:large'}">
<link rel="icon" href="${image(56,96)}"><link rel="preconnect" href="https://res.cloudinary.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${fonts}">
${privatePage?'<meta name="referrer" content="no-referrer">':`<link rel="canonical" href="${url}">
<meta property="og:locale" content="es_PE"><meta property="og:type" content="website"><meta property="og:site_name" content="Power Digital">
<meta property="og:url" content="${url}"><meta property="og:title" content="${shareTitle}"><meta property="og:description" content="${shareDesc}">
<meta property="og:image" content="${card}">
<meta property="og:image:secure_url" content="${card}"><meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${cardAlt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${card}"><meta name="twitter:image:alt" content="${cardAlt}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[business,...schema]})}</script>`}`;
}
const route=key=>'/servicios/'+(key?key+'/':'');
const reel=JSON.parse(read('media.json')).reel;
const captions=read('reel.vtt');
save('reel.vtt',captions);
const dialogs=portable=>`<dialog aria-label="Detalle"><button class="close" aria-label="Cerrar">${icon('close')}</button><div class="detail"></div></dialog>
<template id="privacy">${privacySummary}</template>
<template id="film"><video playsinline controls preload="metadata" crossorigin="anonymous" width="1920" height="1080" aria-label="Power Digital · Growth &amp; Technology Partner · Impulsamos marcas con propósito" poster="https://res.cloudinary.com/ddn6qh7ve/video/upload/so_44.54,w_1280,q_auto/${reel.replace('.mp4','.jpg')}" src="https://res.cloudinary.com/ddn6qh7ve/video/upload/${reel}"><track kind="captions" label="Español" srclang="es" src="${portable?'data:text/vtt;charset=utf-8,'+encodeURIComponent(captions):'/reel.vtt'}"></video><p>Power Digital · Impulsamos marcas con propósito</p></template>`;
const {nav,hero,work,studio,contact,footer}=sections;
const styles=read('site.css')+'\n'+read('interactions.css')+'\n'+read('partner.css');
function page(key=null,portable=false){
 const onHome=key===null, tech=key==='ti', path=onHome?'/':tech?'/consultoria-ti/':route(key);
 const group=groups.find(g=>g[0]===key);
 const catalog=key==='catalogo', commercial=catalog||key==='';
 const title=onHome?homeTitle:tech?'Consultoría TI y transformación digital en Perú | Power Digital':catalog?'Servicios de marketing, diseño, web y TI | Power Digital':key===''?'Packs y planes de marketing digital y Growth | Power Digital':(group?.[1]||'Estrategia para tu marca')+' en Perú | Power Digital';
 const desc=onHome?summary:tech?'Solicita un diagnóstico tecnológico para tu negocio. Operaciones TI, ITIL, Microsoft 365, Google Workspace, automatización con IA y seguridad web en Perú.':catalog?'Elige servicios de identidad, Video Power, diseño web, publicidad, CRM, automatización y consultoría TI para tu negocio o para ampliar tu plan.':group?.[4]||'Descubre qué necesita tu negocio con un diagnóstico sin registro. Compara packs de pago único y planes mensuales de contenido, captación y tecnología en Perú.';
 const schema=onHome?[{'@type':'WebSite',name:'Power Digital',legalName:company,url:site+'/'}]:group||tech||key===''?[{'@type':'Service',name:group?.[1]||(tech?'Consultoría TI & Transformación Digital':'NeuroMarketing, IA & Growth'),description:desc,url:site+path,provider:{'@id':business['@id']}}]:[{'@type':'WebPage',name:title,description:desc,url:site+path}];
 if(commercial){
  const items=catalog?offer.individual:[...offer.packs,...offer.plans];
  schema.push({'@type':'ItemList',name:catalog?'Servicios individuales':'Packs y planes Power Digital',itemListElement:items.map(({slug,name},i)=>({
    '@type':'ListItem',position:i+1,name,url:site+path+'#'+slug
  }))});
 }
 const content=onHome?hero+work+banner+services(null)+techBanner+studio:tech?technology:catalog?catalogue(reel):key===''?growth:services(key);
 let body=nav+'<main id="principal">'+content+(key===''||tech?'':contact)+'</main>'+footer+dialogs(portable);
 // El catálogo y TI usan el canal aprobado de Servicios. Las consultas TI llevan su propio asunto en el mensaje.
 const source=catalog||tech?route(''):path;
 body=body.replace('id="brief"', 'id="brief" data-source="'+source+'" data-topic="'+(group?.[0]||'general')+'"');
 if(portable)body=body.replaceAll('href="/consultoria-ti/','href="'+site+'/consultoria-ti/').replaceAll('href="/recursos/"','href="'+site+'/recursos/"').replaceAll('href="/servicios/','href="'+site+'/servicios/').replace(/href="\/(?=privacidad|cookies|aviso-legal|terminos|libro-de-reclamaciones)/g,'href="'+site+'/').replaceAll('href="'+agenda+'"','href="'+site+agenda+'"');
 if(!onHome)body=body.replace(/href="#(inicio|proyectos|nosotros)"/g,'href="/#$1"');
 const css=portable?' <style>'+styles+'</style>':'<link rel="stylesheet" href="/studio.css">'+(commercial?'<link rel="stylesheet" href="/growth.css">':'');
 const script=name=>portable?'<script>'+read(name)+'</script>':'<script defer src="/'+name+'"></script>';
 const html=head(title,desc,path,schema,portable)+css+'</head><body id="inicio" class="'+(portable?'portable':onHome?'home':tech?'catalog technology':'catalog')+'">'+body+(onHome?script('sculpture.js'):'')+script('site.js')+(commercial?script('growth.js'):'')+'</body></html>';
 return portable?html:withPreferences(integrate(html));
}
for(const f of ['site.css','site.js','sculpture.js','growth.js','growth.css','preferences.css'])save(f==='site.css'?'studio.css':f,f==='site.css'?styles:f.startsWith('growth.')?read(f)+'\n'+read(f.replace('growth','diagnosis')):read(f));
if(release)save('leads.js',read('../leads/client.js'));
save('medicion/index.html',`<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow,noarchive">
<title>Medición | Power Digital</title><script defer src="/medicion/ga.js"></script></head><body></body></html>`);
save('medicion/ga.js',tracking('ga.js'));
save('preferences.js',tracking('preferences.js'));
save('index.html',page());
save('consultoria-ti/index.html',page('ti'));
writeFileSync('PowerDigital.html',page(null,true));
for(const key of ['','catalogo',...groups.map(g=>g[0])])save(route(key).slice(1)+'index.html',page(key));
for(const item of resources){
 for(const ext of ['.pdf','-portada.webp']){
  const file=item.file+ext;
  save('recursos/'+file,readFileSync(new URL('books/'+file,import.meta.url)));
 }
}
for(const asset of ['resources.js','resources.css'])save(asset,read(asset));
save('recursos/index.html',withPreferences(head(guides.title,guides.description,'/recursos/',[guides.schema])+guides.library()));
const urls=['/','/consultoria-ti/',agenda,'/recursos/','/servicios/','/servicios/catalogo/',...groups.map(g=>route(g[0]))];
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+site+u+'</loc></url>').join('\n')+'\n</urlset>\n');
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n');

const deliveries=JSON.parse(read('deliveries.json'));
function utilityPage(name,title,text,href,action,delay=0){
 save(name,head(title+' | Power Digital',text,'/',[],true)+`<link rel="stylesheet" href="/studio.css"></head><body class="gate"><main>${brand.replace('#inicio','/')}<h1>${title}</h1><p>${text}</p><a class="btn primary" id="target" href="${href}">${action} ${icon('up')}</a>
 ${delay?'<button id="cancel">Detener redirección</button><script>const timer=setTimeout(()=>location.replace(document.querySelector("#target").href),'+delay+');document.querySelector("#cancel").onclick=e=>{clearTimeout(timer);e.target.textContent="Redirección detenida";e.target.disabled=true}</script>':''}
 </main></body></html>`);
}
save('space.css',read('space.css'));
for(const mark of ['raiz','juanca','levitas','quiebre']){
 const path='marks/'+mark+'.png';
 save(path,readFileSync(new URL(path,import.meta.url)));
}
for(const [path,client] of Object.entries(deliveries))save(path+'/index.html',delivery(path,client));
for(const key of ['catalogo','brochure'])utilityPage(key+'/index.html','Tu objetivo','Descubre por dónde empezar con tu marca.','/servicios/','Elegir mi objetivo',150);
utilityPage('gracias/index.html','Gracias por confirmar','Ya puedes recibir nuestras novedades.','/','Volver al estudio');
save('brand.js',read('brand.js'));
save('appointments.css',read('appointments.css'));
const visit=(kind,content)=>`<link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/appointments.css"><script defer src="/brand.js"></script></head><body class="visit ${kind}">${content}</body></html>`;
const bookingTitle='Agenda tu cita con JuanCa Power | Power Digital';
const bookingDesc='Elige un horario para conversar con JuanCa Power sobre tu marca y los próximos pasos de tu proyecto en Google Meet.';
save('agenda/index.html',head(bookingTitle,bookingDesc,agenda,[{'@type':'ContactPage',name:bookingTitle,url:site+agenda,about:{'@id':business['@id']}}])+visit('appointment',booking));
save('404.html',head('404 · Página no encontrada | Power Digital','Esta página se quedó sin dirección. Vuelve al inicio o agenda una cita.','/404.html',[],true)+visit('off-course',missing));

save('legal.css',read('legal.css'));
if(bookRelease){
 save('libro.js',read('../backend/client.js'));
 save('libro.css',read('../backend/client.css'));
}
save('solicitud-de-atencion.txt','\ufeff'+sheet);
for(const [key, doc] of Object.entries({...pages, 'libro-de-reclamaciones':attention})){
 const path = '/'+key+'/';
 const isBook=key==='libro-de-reclamaciones';
 const intro=isBook&&bookRelease?'Registra un reclamo o una queja y descarga tu constancia.':doc.intro;
 save(key+'/index.html',head(doc.title+' | Power Digital',intro,path,[],true)+(isBook?bookPage(brand):legalPage(doc,brand)));
}
