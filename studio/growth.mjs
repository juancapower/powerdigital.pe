import {offer,comparison,byId} from './offer.mjs';
import {quiz} from './diagnosis.mjs';
import {image,icon,inquiry,carousel} from './layout.mjs';
import {agenda,whatsapp} from './config.mjs';
const {plans,packs,stages,cases,individual,groups,rules}=offer;
const label=t=>`<span class="eyebrow"><i></i>${t}</span>`;
const schedule=(title='Agendar una sesión de descubrimiento')=>`<a class="btn primary" href="${agenda}">${title} ${icon('up')}</a>`;
const play=`<button class="watch" data-reel><span>${icon('play')}</span>Ver reel</button>`;
const browse=(id,groups,tab,panel,selected=0)=>`<div class="browse ${id}" data-browse>
<div class="choices" role="group" aria-label="Proyecto">
${groups.map((g,i)=>`<button aria-controls="${id}-${i}" aria-pressed="${i===selected}">${tab(g,i)}</button>`).join('')}
</div>
${groups.map((g,i)=>`<article id="${id}-${i}" ${i===selected?'':'hidden'}>${panel(g,i)}</article>`).join('')}
</div>`;

const features=p=>`<ul>${p.scope.map(t=>`<li>${icon('mark')}${t}</li>`).join('')}</ul>`;
function packArtwork(p){
 const shape={
  PKID:'<rect x="-48" y="-48" width="96" height="96" rx="32"/>',
  PKREEL3:'<path d="M-38-44Q-38-60-23-52L55-8Q70 0 55 8L-23 52Q-38 60-38 44Z"/>',
  PKCAP:'<ellipse rx="59" ry="37"/>'
 }[p.id];
 return `<svg class="pack-art" viewBox="0 0 286 152" aria-hidden="true" fill="none">${Array.from({length:24},(_,i)=>
  `<g stroke="currentColor" stroke-opacity="${.23+.03*i}" stroke-width="1.3" transform="translate(${108+i*3} ${76+12*Math.sin(i*.2)}) rotate(${p.id==='PKID'?i*3:p.id==='PKCAP'?-i*5:i-11}) scale(${.72+i/120})">${shape}</g>`).join('')}</svg>`;
}
const packList=`<section id="packs" class="wrap pad">${label('Packs Power · Pago único')}
<h2>Un impulso puntual para<br><em>dar el siguiente paso.</em></h2>
<p>Proyectos con entregables definidos, sin compromiso mensual ni renovación automática.</p>
<div class="packs">${packs.map(p=>`<article id="${p.slug}" data-product="${p.id}">
${packArtwork(p)}<h3>${p.name}</h3><strong>${p.title}</strong><p>${p.why}</p>
<details><summary>Qué incluye ${icon('plus')}</summary>${features(p)}</details>
<button class="textlink" data-draft="el ${p.name}">${p.cta} ${icon('up')}</button></article>`).join('')}</div></section>`;
const featured=byId('PMFLEX');
const planList=`<div class="needs" role="group" aria-label="Filtrar planes por objetivo">
${groups.map(g=>`<button data-need="${g.id}" aria-pressed="${g.id===featured.group}">${g.label}</button>`).join('')}</div>
<div class="plans browse">
<div class="choices" role="group" aria-label="Planes mensuales">
${plans.map(p=>`<button data-plan="${p.id}" data-group="${p.group}" data-slug="${p.slug}" data-alias="${(p.aliases||[]).join(' ')}" aria-pressed="${p===featured}" aria-controls="${p.slug}">
<span>${p.name}${p.badge?`<b>${p.badge}</b>`:''}</span>${icon('arrow')}</button>`).join('')}</div>
${plans.map(p=>`<article id="${p.slug}" data-product="${p.id}" tabindex="-1"><small>${p.name} · Mensual</small>
<h3>${p.title}</h3><p>${p.why}</p>${features(p)}
<div class="paths"><button class="btn primary" data-draft="el plan ${p.name}">${p.cta||'Consultar por '+p.name} ${icon('up')}</button>
${p.it?`<a class="textlink" href="/consultoria-ti/">Ver consultoría TI ${icon('arrow')}</a>`:''}</div></article>`).join('')}
</div>`;
const compare=`<details class="compare" id="comparar"><summary>Comparar planes ${icon('plus')}</summary>
<div class="comparison">${['PMFLEXE','PMFLEX'].map((id,i)=>`<div><label>Plan ${i+1}
<select aria-label="Plan ${i+1} para comparar">${plans.map(p=>`<option value="${p.id}" ${p.id===id?'selected':''}>${p.name}</option>`).join('')}</select></label></div>`).join('')}
${Object.entries(comparison).map(([key,title])=>`<div class="compare-row"><strong>${title}</strong>
${plans.map(p=>`<span data-value="${p.id}"><b>${p.name}</b>${p[key]||'No incluido'}</span>`).join('')}</div>`).join('')}
</div></details>`;
const portfolio=reel=>browse('cases',cases,c=>c.name,c=>`
<figure><img src="https://res.cloudinary.com/ddn6qh7ve/video/upload/so_${c.still},w_1080,q_auto/${reel.replace('.mp4','.jpg')}" alt="${c.brand} en el reel de Power Digital" loading="lazy" width="1080" height="608">${play}</figure>
<div><small>${c.name}</small><h3>${c.brand}</h3><strong>${c.challenge}</strong>
<p>${c.strategy}</p><p><b>Entregamos</b> · ${c.work}</p><p>${c.pitch}</p>
<button class="textlink" data-draft="${c.name}">Quiero algo así ${icon('up')}</button></div>`);

const banner=`<div class="monthly wrap commercial" id="servicios"><div>${label('NeuroMarketing, IA &amp; Growth')}<h2>¿Qué necesita <em>tu negocio hoy?</em></h2>
<p>Del primer logo al seguimiento de tus clientes. Combinamos herramientas de programación neurolingüística, creatividad e IA para que tu mensaje llegue a las personas que quieres ayudar.</p>
<a class="btn primary" href="/servicios/#diagnostico">Hacer mi diagnóstico ${icon('up')}</a></div>
<div><a href="/servicios/#packs"><strong>Packs</strong><span>Un proyecto de pago único</span>${icon('up')}</a>
<a href="/servicios/#planes"><strong>Planes</strong><span>Acompañamiento mensual</span>${icon('up')}</a>
<a href="/servicios/catalogo/"><strong>Servicios</strong><span>Una solución puntual</span>${icon('up')}</a>
<a class="textlink" href="/servicios/#comparar">Comparar planes ${icon('arrow')}</a></div></div>`;
const categories=individual.map(({slug,name,items})=>`<details id="${slug}" name="single">
<summary>${name} ${icon('plus')}</summary>
${slug==='tecnologia'?`<a href="/consultoria-ti/" class="textlink">Explorar el diagnóstico TI ${icon('up')}</a>`:''}
<div class="options">${items.map(x=>`<label><input type="checkbox" data-service-id="${x.id}" value="${x.name}"><span>${x.name}<span>${x.desc}</span></span></label>`).join('')}</div>
</details>`).join('');
const catalogue=reel=>`<div class="growth" id="servicios">
<section class="catalogue wrap">
<a class="textlink" href="/servicios/">← Volver a Growth</a>
<h1>Servicios para <em>tu marca.</em></h1>
<p>Elige una solución puntual o añade servicios a tu plan. Si quieres resolver varias necesidades juntas, explora los packs y planes.</p>
<div class="paths"><a class="btn primary" href="#puntuales">Elegir servicios ${icon('down')}</a>
<a class="textlink" href="/servicios/#packs">Ver packs ${icon('up')}</a><a class="textlink" href="/servicios/#planes">Ver planes ${icon('up')}</a></div>
</section>
<section class="paper pad" id="puntuales"><div class="wrap selection">
<div>${label('Servicios individuales')}<h2>Elige lo que <em>necesitas.</em></h2>
<p>Explora por categoría o busca un servicio. Puedes seleccionar varios y preparar una sola consulta.</p>
<label class="find">Buscar en el catálogo<input type="search" id="filter" placeholder="Ej. reel, agenda, dominio"></label>
<p class="fine" id="found" role="status"></p>
<a class="textlink" href="/consultoria-ti/">Explorar Consultoría TI ${icon('up')}</a></div><div>${categories}</div>
<aside hidden><div><strong aria-live="polite"></strong><button id="clear">Limpiar selección</button></div>
<button class="btn ink" data-draft>Preparar mi consulta ${icon('arrow')}</button></aside>
</div></section>
<section class="wrap pad video-power">${label('Video Power')}<h2>Tu historia, <em>con o sin cámara.</em></h2>
<p>Combinamos tus fotos o videos, edición profesional, recursos autorizados y escenas creadas con IA. Puedes contar lo que haces sin aparecer frente a cámara.</p>
<div class="paths">${play}<a href="#audiovisual" class="textlink">Ver formatos de video ${icon('arrow')}</a></div></section>
<section id="soluciones" class="wrap pad">${label('Portafolio de Power Digital')}<h2>Proyectos <em>en acción.</em></h2>
${portfolio(reel)}</section></div>`;
const growth=`<div class="growth" id="servicios">
<section class="opening wrap">
<div>${label('NeuroMarketing, IA &amp; Growth')}
<h1>Tu marca tiene<br>un propósito.<br><em>Hagámosla crecer.</em></h1>
<p>Usamos herramientas de programación neurolingüística (PNL) y storytelling para contar por qué importa lo que haces. Unimos estrategia de marca, marketing digital y publicidad con IA para probar ideas creativas con más rapidez.</p>
<div class="paths"><a href="#diagnostico" class="btn primary">Hacer mi diagnóstico ${icon('arrow')}</a>
<a href="#packs" class="textlink">Packs ${icon('down')}</a><a href="#planes" class="textlink">Planes ${icon('down')}</a><a href="/servicios/catalogo/" class="textlink">Servicios ${icon('up')}</a></div></div>
<div class="orbit"><canvas id="ribbon" aria-hidden="true" width="960" height="960"></canvas>
${play}<button id="motion" aria-label="Pausar animación">${icon('pause')}${icon('play')}</button></div>
</section>
<section class="assessment pad" id="diagnostico"><div class="wrap connect">
${quiz(offer)}
<div id="contacto">${inquiry.replace('<label>Tu nombre','<h2>Cuéntanos <em>tu idea.</em></h2><label>Tu nombre')}</div>
</div></section>
${packList}
<section id="planes" class="paper pad"><div class="wrap">
${label('Planes Power · Mensuales')}<h2>Un equipo para cada etapa<br> de <em>tu crecimiento.</em></h2>
${planList}${compare}
<p class="fine">${rules.frequency} ${rules.external}</p>
<a class="textlink" href="/servicios/catalogo/">Explorar servicios individuales ${icon('arrow')}</a>
</div></section>
<section class="journey wrap pad">${label('Método POWER')}<h2>¿Por dónde <em>empezamos?</em></h2>
<ol>${stages.map(([title,copy])=>`<li><span aria-hidden="true">${title[0]}</span><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
<a href="#diagnostico" class="textlink">Descubrir mi siguiente paso ${icon('up')}</a></section>
${carousel('soluciones','Marcas que estamos <em>impulsando.</em>')}
<section class="wrap pad faq">${label('Preguntas frecuentes')}<h2>Antes de <em>empezar.</em></h2>
<details><summary>¿Elijo un pack, un plan o un servicio? ${icon('plus')}</summary><p>Un pack resuelve un proyecto de pago único. Un plan mantiene tu marca activa mes a mes. Si buscas una pieza específica o quieres ampliar tu plan, elige <a href="/servicios/catalogo/">servicios individuales</a>.</p></details>
<details><summary>¿Puedo crear videos sin grabarme? ${icon('plus')}</summary><p>Sí. Con <a href="/servicios/catalogo/#audiovisual">Video Power</a> usamos recursos autorizados, tus fotos o escenas creadas con IA. Si ya tienes clips y solo buscas edición, mira el <a href="#reels">${byId('PKREEL3').name}</a>.</p></details>
<details><summary>¿Cómo se cuentan las publicaciones? ${icon('plus')}</summary><p>${rules.frequency} En los dos planes Flex puedes elegir las fechas e intercambiar posts y microreels sin modificar el resto de formatos.</p></details>
<details><summary>¿Qué pasa si también necesito soporte TI? ${icon('plus')}</summary><p><a href="#conecta">${byId('PMMKTIT').name}</a> incluye soporte remoto para tareas cotidianas. Con <a href="#growth">Growth</a> definimos el acompañamiento según tu operación. También puedes solicitar <a href="/consultoria-ti/">consultoría TI</a> por separado.</p></details>
<details><summary>¿Qué debo considerar antes de contratar? ${icon('plus')}</summary><p>La sesión de descubrimiento es de cortesía. Acordamos los entregables antes de iniciar. ${rules.external}</p></details></section>
<section class="closing wrap pad"><figure><img loading="lazy" src="${image(18,900)}" width="900" height="800" alt="JuanCa Power en una conferencia">
<figcaption>JuanCa Power <span>Fundador y CEO de Power Digital</span></figcaption></figure>
<div>${label('Hablemos')}<h2>Hablemos del futuro de <em>tu marca.</em></h2>
<p>Cada negocio tiene una historia, un propósito y un desafío diferente. Conversemos sobre el tuyo y descubramos juntos cuál es el siguiente paso.</p>
<div class="paths">${schedule()}<a class="textlink" data-wa href="${whatsapp}" target="_blank" rel="noopener">${icon('wa')} Conversar por WhatsApp</a></div></div></section>
</div>`;
export {growth,banner,catalogue};
