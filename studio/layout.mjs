import {legalLinks,company,ruc,version} from './legal.mjs';
import {agenda,mail,whatsapp,site,groups,logos,brevoForm} from './config.mjs';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const media=JSON.parse(read('media.json'));
const social=JSON.parse(read('social.json'));
export const image=(id,width,more='')=>'https://res.cloudinary.com/ddn6qh7ve/image/upload/f_auto,q_auto,w_'+width+more+'/'+media[id];
export const logo=image(59,420);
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
<a href="#inicio">Inicio</a><a href="#proyectos">Marcas</a><a href="/servicios/#servicios">Growth</a><a href="/consultoria-ti/">Consultoría TI</a><a href="/recursos/">Recursos</a><a href="#nosotros">Estudio</a></nav>
<a href="#contacto" class="btn outline">Hablemos ${icon('up')}</a>
<button class="hamb" aria-label="Menú" aria-expanded="false" aria-controls="nav">${icon('menu')}${icon('close')}</button></div></header>`;
const hero=`<section class="hero wrap" aria-labelledby="claim">
<div class="intro">
${label('Growth &amp; Technology Partner')}
<h1 id="claim">Impulsamos<br>marcas con<br><em>propósito.</em></h1>
<p>Creamos tu identidad, te ayudamos a captar clientes y conectamos la tecnología que sostiene tu crecimiento.</p>
<div class="partner-paths">
<a class="path-growth" href="/servicios/"><span>NeuroMarketing, IA &amp; Growth</span><strong>Impulsar mi marca ${icon('up')}</strong></a>
<a class="path-tech" href="/consultoria-ti/"><span>Consultoría TI &amp; Transformación Digital</span><strong>Optimizar mi negocio ${icon('up')}</strong></a>
</div>
<button class="watch" data-reel><span>${icon('play')}</span>Ver reel</button>
</div>
<div class="visual">
<div class="object"><canvas id="sculpture" width="820" height="820" aria-label="Escultura digital animada de Power Digital"></canvas></div>
<div class="artnav" role="group" aria-label="Variaciones de la escultura">
${['Estrategia','Propósito','IA'].map((title,i)=>`<button data-art aria-pressed="${!i}"><small>0${i+1}</small> ${title}</button>`).join('')}
<button id="pause" aria-label="Pausar animación">${icon('pause')}${icon('play')}</button></div>
</div></section>
`;
export const carousel=(id,title)=>`<section class="work" id="${id}" aria-roledescription="carrusel" aria-label="Marcas que hemos potenciado">
<div class="wrap">
<div class="section-head"><h2>${title}</h2>
<div class="controls">
<button data-move="-1" aria-label="Marcas anteriores">${icon('arrow')}</button>
<button data-rotate aria-label="Pausar carrusel">${icon('pause')}${icon('play')}</button>
<button data-move="1" aria-label="Marcas siguientes">${icon('arrow')}</button>
</div></div>
<div class="window"><ul class="logos" id="marcas" aria-label="Marcas" tabindex="0">${logos.map(([id,name])=>`<li class="l${id}"><img src="${image(id,420)}" loading="lazy" alt="${name}" width="180" height="78"><b hidden>${name}</b></li>`).join('')}</ul></div>
<span class="sr" role="status" id="range"></span>
<a href="/servicios/catalogo/#soluciones" class="textlink">Explorar proyectos ${icon('up')}</a>
</div></section>`;
const work=carousel('proyectos','Marcas en <em>acción.</em>');
export function services(active=''){
 const current=groups.find(g=>g[0]===active);
 const level=active===null?'h2':'h1';
 return `<section class="paper pad" id="${active===null?'objetivos':'servicios'}"><div class="wrap">
<div class="section-head"><div>${label(current?.[1]||'Tu objetivo')}<${level}>¿Qué quieres <em>lograr?</em></${level}></div></div>
<p class="mission">Acompañamos a emprendedores, coaches, terapeutas y conferencistas que construyen su marca personal. Trabajamos con empresas de salud, bienestar, fitness y alimentación saludable, y con quienes ofrecen servicios o productos físicos que <strong>mejoran la vida de las personas.</strong></p>
<div class="explore">
<div class="goals" role="group" aria-label="Elige un objetivo">${groups.map(([key,,goal],i)=>`<button data-goal="${key}" aria-controls="respuesta" aria-pressed="${active===key}"><span class="object-shot"><img loading="lazy" decoding="async" alt="" width="480" height="360" src="${image(key,480)}" srcset="${image(key,240)} 240w, ${image(key,480)} 480w, ${image(key,720)} 720w" sizes="(max-width: 600px) 96px, (max-width: 980px) 21vw, 18vw"></span><small aria-hidden="true">0${i+1}</small><span class="goal-label">${goal}</span>${icon('arrow')}</button>`).join('')}</div>
<div class="spot" id="respuesta" aria-live="polite" tabindex="-1">
${groups.map(([key,,,title,desc])=>`<article class="${key}" ${active===key?'':'hidden'}>
<div><h3>${title}</h3><p>${desc}</p><a class="btn" href="${agenda}">Agendar con JuanCa ${icon('up')}</a><span class="duration">45 min · Google Meet</span><button class="again">Cambiar objetivo</button></div></article>`).join('')}</div>
</div><noscript><a class="textlink" href="${agenda}">Agenda una reunión con JuanCa</a></noscript></div></section>`;
}
const studio=`<section class="paper pad" id="nosotros"><div class="wrap founder">
<figure><img loading="lazy" src="${image(18,1260)}" alt="JuanCa Power conversando con el público en una conferencia"><figcaption>JuanCa Power <span>Fundador y CEO de Power Digital</span></figcaption></figure>
<div>${label('El estudio')}<h2>Tu marca y tu equipo,<br><em>al mismo ritmo.</em></h2>
<p>Una persona ve tu video, consulta por un servicio y reserva una cita. En Power Digital unimos creatividad, comportamiento humano y gestión tecnológica para cuidar cada paso de esa experiencia.</p>
<div class="career"><strong>Trayectoria profesional de JuanCa</strong><p>JuanCa Power aporta al estudio su experiencia en operaciones TI y gestión de incidentes en Kyndryl, Interbank y Clínica Internacional.</p></div>
<div id="enfoque"><details open><summary>01 &nbsp; Escuchamos a tus clientes ${icon('plus')}</summary><p>Partimos de preguntas reales. Con herramientas de programación neurolingüística (PNL) y storytelling, convertimos esas dudas en historias que explican el valor de tu marca.</p></details>
<details><summary>02 &nbsp; Conectamos el trabajo ${icon('plus')}</summary><p>Trazamos el recorrido desde tu anuncio hasta la reserva. Definimos dónde conectar tu web, tu agenda y tu CRM, y qué tareas automatizar con ayuda de la IA.</p></details>
<details><summary>03 &nbsp; Revisamos contigo ${icon('plus')}</summary><p>Con tu equipo elegimos qué observar, como las reservas confirmadas o el tiempo de respuesta, y acordamos el siguiente cambio.</p></details></div>
<a class="textlink" href="${agenda}">Agendar una reunión ${icon('up')}</a></div></div></section>`;
export const inquiry=`<div class="sheets"><form id="brief" data-version="${version}" method="post" action="${brevoForm}" accept-charset="UTF-8">
<label>Tu nombre<input required name="PD_NOMBRE" autocomplete="name" maxlength="80" placeholder="Nombre y apellido"></label>
<label>Tu correo<input type="email" required name="EMAIL" autocomplete="email" maxlength="190" placeholder="nombre@empresa.com"></label>
<label>¿Qué te gustaría lograr?<textarea name="PD_CONSULTA" required rows="4" maxlength="500" placeholder="Cuéntanos sobre tu marca, tu objetivo o una fecha importante."></textarea></label>
<input class="trap" name="email_address_check" autocomplete="off" tabindex="-1" aria-hidden="true">
<input type="hidden" name="locale" value="es"><input type="hidden" name="html_type" value="simple">
<div class="consent"><input id="ok" name="PD_RESPUESTA" value="1" type="checkbox" required><div><label for="ok">Autorizo a Power Digital a usar mis datos para responder mi consulta y darle seguimiento.</label> <a href="/privacidad/" data-privacy>Ver privacidad</a></div></div>
<button class="btn primary" type="submit">Enviar consulta ${icon('up')}</button>
<p role="status" id="status" aria-live="polite" tabindex="-1"></p>
<div class="other-contact"><span>¿Prefieres conversar?</span>
<a href="${agenda}">Reservar una cita</a><a href="${whatsapp}" target="_blank" rel="noopener" data-wa>WhatsApp</a></div></form></div>`;
const contact=`<section id="contacto" class="pad"><div class="wrap connect">
<div>${label('Contacto')}<h2>Cuéntanos<br><em>tu idea.</em></h2>
<a class="direct" href="${whatsapp}" data-wa target="_blank" rel="noopener">${icon('wa')} +51 920 690 260</a>
<a class="direct" href="mailto:${mail}" data-mail>${mail} ${icon('up')}</a></div>
${inquiry}</div></section>`;
const footer=`<footer><div class="wrap">${brand}<div class="social">
<a href="https://www.instagram.com/powerdigital.ai/" target="_blank" rel="noopener">${social.instagram} Instagram</a>
<a href="https://www.tiktok.com/@powerdigital.ai" target="_blank" rel="noopener">${social.tiktok} TikTok</a>
</div><div class="legal-links"><a href="/servicios/">Growth</a><a href="/consultoria-ti/">Consultoría TI</a><a href="/recursos/">Guías y ebooks</a>${legalLinks}</div><small>© 2026 Power Digital · ${company} · RUC ${ruc}</small></div></footer>
<a class="quick" aria-label="Hablar por WhatsApp con Power Digital" href="${whatsapp}" data-wa target="_blank" rel="noopener">${social.whatsapp}<span>¿Hablamos?</span></a>`;
export const sections={nav,hero,work,studio,contact,footer};
