import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {groups,projects,site,whatsapp,mail} from './config.mjs';
import {brand,icon,items,image,logo,sections} from './layout.mjs';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const save=(name,content)=>{
  mkdirSync('dist/'+name.split('/').slice(0,-1).join('/'),{recursive:true});
  writeFileSync('dist/'+name,content);
};
const homeTitle='Power Digital | Branding, contenido con IA y diseño web en Perú';
const summary='Estudio creativo peruano de identidad de marca, producción audiovisual con IA, diseño web y estrategia digital. Explora los servicios y agenda una reunión.';
const business={'@type':'Organization','@id':site+'/#estudio',name:'Power Digital',url:site+'/',email:mail,telephone:'+51920690260',logo,slogan:'Impulsamos marcas con propósito',areaServed:'Perú',sameAs:['https://www.instagram.com/powerdigital.ai/','https://www.tiktok.com/@powerdigital.ai'],founder:{'@type':'Person',name:'Juan Carlos Cabrera Díaz'}};
const fonts='https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;family=DM+Sans:wght@400;500;600;650;700;750&amp;family=Instrument+Serif:ital@1&amp;display=swap';
function head(title,desc,route,schema,privatePage=false){
 const url=site+route;
 const card=image(40,1200,',h_630,c_pad,b_white');
 return `<!doctype html>
<html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#060811">
<meta name="robots" content="${privatePage?'noindex,nofollow,noarchive':'index,follow,max-image-preview:large'}">
<link rel="icon" href="${image(56,96)}"><link rel="preconnect" href="https://res.cloudinary.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${fonts}">
${privatePage?'<meta name="referrer" content="no-referrer">':`<link rel="canonical" href="${url}">
<meta property="og:locale" content="es_PE"><meta property="og:type" content="website"><meta property="og:site_name" content="Power Digital">
<meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${card}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${card}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[business,...schema]})}</script>`}`;
}
const entryGroup=item=>groups.find(g=>g[2].split(' ').includes(item[1]));
const route=key=>'/servicios/'+(key?key+'/':'');
const pageUrl=(key,portable)=>portable?'#catalogo'+(key?'/'+key:''):route(key);
function catalog(active,portable){
 const all=[['','Todos'],...groups];
 const current=groups.find(g=>g[0]===active);
 const entries=items.toSorted((a,b)=>Number(groups.some(g=>g[5]===b[0]))-Number(groups.some(g=>g[5]===a[0])));
 return `<section id="catalogo" class="wrap pad">
<a class="back" href="${portable?'#servicios':'/#servicios'}">← Volver al estudio</a>
<h1>${current?current[1]:'Catálogo de <em>servicios.</em>'}</h1>
<p class="lead">${current?current[4]:'Elige los servicios que te interesan y cuéntanos qué tienes en mente. Te prepararemos una propuesta a medida.'}</p>
<div class="filters">${all.map(([key,name])=>`<a data-cat="${key}" href="${pageUrl(key,portable)}" ${key===active?'aria-current="page"':''}>${name}</a>`).join('')}</div>
<div class="searchbar"><label>${icon('search')}<input type="search" placeholder="Buscar en esta categoría" aria-label="Buscar servicios"></label><span id="count" aria-live="polite"></span></div>
<div class="list">${entries.filter(item=>!active||entryGroup(item)[0]===active).map(item=>{
 const [code,,name,desc]=item;
 const [key,cat]=entryGroup(item);
 return `<article data-service="${code}" data-type="${key}"><small>${cat}</small><h3>${name}</h3><p>${desc}</p><button aria-pressed="false" aria-label="Seleccionar ${name}">${icon('plus')}<span>Seleccionar</span></button></article>`;
 }).join('')}</div>
<p class="empty" hidden>No encontramos coincidencias. <button>Limpiar búsqueda</button></p>
<div class="basket" hidden><span></span><a href="#contacto" class="btn primary">Cotizar ${icon('arrow')}</a></div></section>`;
}
const dialogs=`<dialog aria-label="Detalle"><button class="close" aria-label="Cerrar">${icon('close')}</button><div class="detail"></div></dialog>
<template id="privacy"><h2>Privacidad</h2><p>Power Digital E.I.R.L. usa tu nombre, correo y mensaje para responder a tu solicitud. Si eliges recibir novedades, te pediremos confirmar tu suscripción por correo. Puedes darte de baja en cada envío.</p><p>El formulario, cuando está habilitado, utiliza Brevo para gestionar estos correos. Los enlaces de WhatsApp, Calendar y Drive abren servicios externos con sus propias condiciones.</p><p>Guardamos tu selección de servicios en esta pestaña. Para consultar, corregir o solicitar la eliminación de tus datos, escribe a <a href="mailto:${mail}">${mail}</a>.</p></template>
<template id="film"><video playsinline controls preload="metadata" poster="https://res.cloudinary.com/ddn6qh7ve/video/upload/so_1,w_480,q_auto/${JSON.parse(read('media.json'))[44].replace('.mp4','.jpg')}" src="https://res.cloudinary.com/ddn6qh7ve/video/upload/q_auto/${JSON.parse(read('media.json'))[44]}"></video><p>JuanCa Power · Resumen de evento</p></template>
${projects.map(([name,type,title,desc,scope,key],i)=>`<template id="case${i}"><small>${name} · ${type}</small><h2>${title}</h2><p>${desc}</p><p>${scope}</p><a class="btn primary" href="#catalogo/${key}">Ver servicios ${icon('up')}</a>${i===3?'<button class="btn" data-reel>Ver reel</button>':''}</template>`).join('')}`;
const {nav,hero,services,work,studio,contact,footer}=sections;
function page(key=null,portable=false){
 const onHome=key===null, path=onHome?'/':route(key);
 const group=groups.find(g=>g[0]===key);
 const title=onHome?homeTitle:(group?.[1]||'Catálogo de servicios digitales')+' en Perú | Power Digital';
 const desc=onHome?summary:group?.[4]||'Explora los servicios de identidad, video con IA, contenido, diseño web y publicidad de Power Digital. Selecciona los que necesitas y solicita una propuesta.';
 const schema=onHome?[{'@type':'WebSite',name:'Power Digital',url:site+'/'}]:[{'@type':'ItemList',name:title,itemListElement:items.filter(i=>!key||entryGroup(i)[0]===key).map(([, ,name,description],i)=>({'@type':'ListItem',position:i+1,item:{'@type':'Service',name,description,provider:{'@id':business['@id']}}}))}];
 let body=nav+'<main id="principal">'+(onHome?'<div id="home">'+hero+services+work+studio+'</div>':'')+(!onHome||portable?catalog(key||'',portable):'')+contact+'</main>'+footer+dialogs;
 if(!portable){
   body=body.replace(/href="#catalogo(?:\/([a-z]+))?"/g,(_,cat)=>'href="'+route(cat)+'"');
   if(!onHome)body=body.replace(/href="#(inicio|servicios|proyectos|nosotros)"/g,'href="/#$1"');
 }
 const css=portable?' <style>'+read('site.css')+'</style>':'<link rel="stylesheet" href="/studio.css">';
 const script=name=>portable?'<script>'+read(name)+'</script>':'<script defer src="/'+name+'"></script>';
 return head(title,desc,path,schema,portable)+css+'</head><body id="inicio" class="'+(portable?'portable':onHome?'home':'catalog')+'">'+body+(onHome?script('sculpture.js'):'')+script('site.js')+'</body></html>';
}
for(const f of ['site.css','site.js','sculpture.js'])save(f==='site.css'?'studio.css':f,read(f));
save('index.html',page());
writeFileSync('PowerDigital.html',page(null,true));
for(const key of ['',...groups.map(g=>g[0])])save(route(key).slice(1)+'index.html',page(key));
const urls=['/','/servicios/',...groups.map(g=>route(g[0]))];
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+site+u+'</loc></url>').join('\n')+'\n</urlset>\n');
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n');

const deliveries=JSON.parse(read('deliveries.json'));
const titles=['Anatolia Zapata','Anatolia Zapata','Carmen Giraldo','Eversafe Financial','Gabriela Vargas','Grace Ramírez','Heydy Coach','Hugo Dam','JuanCa Power','Serna Estate','Lizbet Quispe','LEVITAS','Negociaciones GABYVAL','Punto de Quiebre'];
function utilityPage(name,title,text,href,action,delay=0){
 save(name,head(title+' | Power Digital',text,'/',[],true)+`<link rel="stylesheet" href="/studio.css"></head><body class="gate"><main>${brand.replace('#inicio','/')}<h1>${title}</h1><p>${text}</p><a class="btn primary" id="target" href="${href}">${action} ${icon('up')}</a>
 ${delay?'<button id="cancel">Detener redirección</button><script>const timer=setTimeout(()=>location.replace(document.querySelector("#target").href),'+delay+');document.querySelector("#cancel").onclick=e=>{clearTimeout(timer);e.target.textContent="Redirección detenida";e.target.disabled=true}</script>':''}
 </main></body></html>`);
}
Object.entries(deliveries).forEach(([path,id],i)=>{
 if(!/^[a-z0-9]+$/.test(path)||!/^[a-zA-Z0-9_-]+$/.test(id)||!titles[i])throw Error('Revisa las entregas');
 utilityPage(path+'/index.html',titles[i],'Abriendo tus entregas en Google Drive. Usa la cuenta con la que recibiste acceso.','https://drive.google.com/drive/folders/'+id,'Abrir mi carpeta',3500);
});
for(const key of ['catalogo','brochure'])utilityPage(key+'/index.html','Nuestros servicios','Abriendo el catálogo de Power Digital.','/servicios/','Ver catálogo',150);
utilityPage('gracias/index.html','Gracias por confirmar','Ya puedes recibir nuestras novedades.','/','Volver al estudio');
utilityPage('404.html','Esta página no existe','Revisa la dirección o vuelve a la página principal.','/','Volver al inicio');
