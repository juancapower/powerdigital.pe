import {agenda,mail,whatsapp,site,groups,projects,contactEndpoint} from './config.mjs';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const media=JSON.parse(read('media.json'));
export const items=JSON.parse(read('services.json'));
export const image=(id,width,more='')=>'https://res.cloudinary.com/ddn6qh7ve/image/upload/f_auto,q_auto,w_'+width+more+'/'+media[id];
export const logo=image(59,420);
const reel='https://res.cloudinary.com/ddn6qh7ve/video/upload/';
const paths={
 arrow:'M5 12h14m-6-6 6 6-6 6', up:'M5 19 19 5M6 5h13v13', down:'M12 3v18m-7-7 7 7 7-7',
 plus:'M5 12h14M12 5v14', play:'M7 4 20 12 7 20Z', close:'M5 5l14 14M19 5 5 19',
 menu:'M3 8h18M3 16h18', search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 mark:'M5 12l5 5 9-10', pause:'M9 5v14M15 5v14',
 wa:'M4 17a9.5 9.5 0 1 1 3.2 3.1L2 22l2-5ZM8.1 7.2c-2.5 2 .3 6 2.4 7.6 2.1 1.7 5.2 2.7 6.3 0l-3-1.6-1.1 1c-1.6-.7-2.9-2-3.4-3.5l.9-1-1.4-2.8Z'
};
export const icon=(id)=>`<svg class="ico i-${id}" width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="${id==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
export const brand=`<a class="brand" href="#inicio" aria-label="Power Digital · Inicio"><img src="${logo}" width="168" height="42" alt="Power Digital" fetchpriority="high"><b hidden>Power Digital</b></a>`;
const label=t=>`<span class="eyebrow"><i></i>${t}</span>`;
const nav=`<a class="jump" href="#principal">Ir al contenido</a><header><div class="wrap bar">${brand}
<nav id="nav" aria-label="Principal">
<a href="#inicio">Inicio</a><a href="#servicios">Servicios</a><a href="#proyectos">Proyectos</a><a href="#nosotros">Estudio</a></nav>
<a href="#contacto" class="btn outline">Hablemos ${icon('up')}</a>
<button class="hamb" aria-label="Menú" aria-expanded="false" aria-controls="nav">${icon('menu')}${icon('close')}</button></div></header>`;
const logos=[[65,'LEVITAS'],[53,'Serna Estate'],[54,'Eversafe Financial'],[68,'Warmi Kapital'],[50,'Host by Dam'],[55,'Heydy Coach']];
const hero=`<section class="hero wrap" aria-labelledby="claim">
<div class="intro">
${label('Estudio creativo digital')}
<h1 id="claim">Impulsamos<br>marcas con<br><em>propósito.</em></h1>
<p>Unimos estrategia, diseño e inteligencia artificial para darle a tu marca una identidad propia y una web que genere conversaciones.</p>
<div class="actions"><a class="btn primary" href="#catalogo">Explorar servicios ${icon('up')}</a>
<button class="watch" data-reel><span>${icon('play')}</span>Ver reel</button></div>
</div>
<div class="visual">
<div class="object"><canvas id="sculpture" width="820" height="820" aria-label="Escultura digital animada de Power Digital"></canvas></div>
<div class="artnav" role="group" aria-label="Variaciones de la escultura">
${['Estrategia','Propósito','IA'].map((title,i)=>`<button data-art aria-pressed="${!i}"><small>0${i+1}</small> ${title}</button>`).join('')}
<button id="pause" aria-label="Pausar animación">${icon('pause')}${icon('play')}</button></div>
</div></section>
<section class="trust" id="marcas" aria-label="Marcas con las que trabajamos">
<ul class="wrap">${logos.map(([id,name])=>`<li><img src="${image(id,330)}" alt="${name}" width="160" height="56"><b hidden>${name}</b></li>`).join('')}</ul></section>`;
const services=`<section class="paper pad" id="servicios"><div class="wrap">
<div class="section-head"><div>${label('Servicios')}<h2>¿Qué necesita<br>tu marca <em>hoy?</em></h2></div>
<a class="btn ink" href="#catalogo">Ver catálogo completo ${icon('up')}</a></div>
<div class="explore">
<div class="goals">${groups.map(([key,title,,goal],i)=>`<button data-goal="${key}" aria-pressed="${!i}"><small>0${i+1}</small>${title}${icon('arrow')}</button>`).join('')}</div>
<div class="spot">${groups.map(([key,title,,goal,desc],i)=>`<article class="${key}" ${i?'hidden':''}>
<div class="artwork" aria-hidden="true">${Array.from({length:18},(_,m)=>`<i style="--i:${m}"></i>`).join('')}</div>
<div><h3>${goal}</h3><p>${desc}</p><a href="#catalogo/${key}">Ver opciones ${icon('up')}</a></div></article>`).join('')}</div>
</div></div></section>`;
const work=`<section class="pad work" id="proyectos"><div class="wrap">
${label('Proyectos seleccionados')}<h2>Marcas en <em>acción.</em></h2>
<div class="grid">${projects.map(([client,type,headline,body,scope,key,id],i)=>`<article>
<button class="project p${i}" data-case="${i}" aria-label="Ver caso de ${client}"><span class="stage"><img src="${image(id,i===3?940:540)}" alt="${client}" loading="lazy"><b hidden>${client}</b></span><span class="open">${icon('up')}</span></button>
<h3>${client}</h3><p>${type}</p></article>`).join('')}</div>
</div></section>`;
const studio=`<section class="paper pad" id="nosotros"><div class="wrap founder">
<figure><img loading="lazy" src="${image(31,880)}" alt="Juan Carlos Cabrera en el escenario"><figcaption>Juan Carlos Cabrera Díaz <span>Fundador y director estratégico</span></figcaption></figure>
<div>${label('El estudio')}<h2>Primero, <em>te escuchamos.</em></h2>
<p>Somos Power Digital, un estudio creativo en Perú. Trabajamos con empresas, marcas personales y eventos que necesitan expresar con claridad qué hacen y por qué elegirlos.</p>
<div id="enfoque"><details open><summary>01 &nbsp; Entendemos tu negocio ${icon('plus')}</summary><p>Conversamos sobre tu cliente, tu oferta y lo que hoy cuesta explicar. Elegimos una prioridad para empezar.</p></details>
<details><summary>02 &nbsp; Diseñamos contigo ${icon('plus')}</summary><p>Te mostramos una dirección visual y una pieza de muestra. Tu opinión guía los ajustes antes de producir el resto.</p></details>
<details><summary>03 &nbsp; Entregamos y acompañamos ${icon('plus')}</summary><p>Recibes los materiales acordados en tu carpeta de Drive. Revisamos cómo usarlos y definimos juntos el siguiente paso.</p></details></div>
<a class="textlink" href="${agenda}" target="_blank" rel="noopener">Agendar una reunión ${icon('up')}</a></div></div></section>`;
const contact=`<section id="contacto" class="pad"><div class="wrap connect">
<div>${label('Contacto')}<h2>Cuéntanos<br><em>tu idea.</em></h2>
<a class="direct" href="${whatsapp}" data-wa target="_blank" rel="noopener">${icon('wa')} +51 920 690 260</a>
<a class="direct" href="mailto:${mail}" data-mail>${mail} ${icon('up')}</a></div>
<form id="brief" data-endpoint="${contactEndpoint}" method="post">
<div id="selection"></div>
<label>Tu nombre<input required name="nombre" autocomplete="name" maxlength="80" placeholder="Nombre y apellido"></label>
<label>Tu correo<input type="email" required name="correo" autocomplete="email" maxlength="190" placeholder="nombre@empresa.com"></label>
<label>Tipo de marca<select name="tipo" required><option value="">Elige una opción</option><option value="personal">Marca personal</option><option value="negocio">Negocio u organización</option></select></label>
<label>¿Qué te gustaría lograr?<textarea name="idea" required rows="3" maxlength="1200" placeholder="Cuéntanos sobre tu marca, tu objetivo o una fecha importante."></textarea></label>
<input class="trap" name="website" autocomplete="off" tabindex="-1" aria-hidden="true">
<label class="consent"><input name="permiso" type="checkbox" required><span>Acepto que Power Digital use mis datos para responder esta consulta. <button type="button" data-privacy>Ver privacidad</button></span></label>
${contactEndpoint?'<label class="consent"><input name="news" type="checkbox"><span>También quiero recibir ideas y novedades por correo.</span></label>':''}
<button class="btn primary" type="submit">${contactEndpoint?'Enviar consulta':'Preparar correo'} ${icon('up')}</button>
<p role="status" id="status">${contactEndpoint?'':'Se abrirá tu aplicación de correo para revisar y enviar el mensaje.'}</p>
</form></div></section>`;
const footer=`<footer><div class="wrap">${brand}<div><a href="https://www.instagram.com/powerdigital.ai/">Instagram ${icon('up')}</a><a href="https://www.tiktok.com/@powerdigital.ai">TikTok ${icon('up')}</a><button data-privacy>Privacidad</button></div><small>© 2026 Power Digital E.I.R.L.</small></div></footer>`;
export const sections={nav,hero,services,work,studio,contact,footer};
