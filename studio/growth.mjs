import {readFileSync} from 'node:fs';
import {image,icon,inquiry,carousel} from './layout.mjs';
import {agenda,whatsapp} from './config.mjs';

const data=JSON.parse(readFileSync(new URL('offer.json',import.meta.url),'utf8'));
const {plans,stages,cases,extras,individual}=data;
const label=t=>`<span class="eyebrow"><i></i>${t}</span>`;
const schedule=(title='Agendar una sesión estratégica gratuita')=>`<a class="btn primary" href="${agenda}">${title} ${icon('up')}</a>`;
const play=`<button class="watch" data-reel><span>${icon('play')}</span>Ver reel</button>`;
const browse=(id,groups,tab,panel,selected=0)=>`<div class="browse ${id}" data-browse>
<div class="choices" role="group" aria-label="${id==='plans'?'Plan mensual':'Proyecto'}">
${groups.map((g,i)=>`<button aria-controls="${id}-${i}" aria-pressed="${i===selected}">${tab(g,i)}</button>`).join('')}
</div>
${groups.map((g,i)=>`<article id="${id}-${i}" ${i===selected?'':'hidden'}>${panel(g,i)}</article>`).join('')}
</div>`;
const starting=['Estoy comenzando','Quiero posicionarme','Necesito contenido','Quiero conseguir clientes','Quiero recuperar tiempo','Quiero delegar mi marketing'];
const quiz=`<section class="quiz" aria-label="Diagnóstico de marca">
${label("Diagnóstico de marca")}<div class="steps"><small id="step">Pregunta 1 de 4</small><button id="previous" hidden>← Volver</button></div>
<div id="question"><h2 tabindex="-1">¿En qué momento se encuentra <em>tu marca?</em></h2>
<div id="answers">${starting.map(option=>`<button>${option} ${icon('arrow')}</button>`).join('')}</div></div>
<div id="advice" hidden><h2 tabindex="-1"></h2><p></p><p></p><strong></strong>
<div class="paths">${schedule()}<a href="#planes" class="textlink" data-automation="/servicios/catalogo/#automation">Ver recomendación ${icon('down')}</a>
<button data-draft>Incluir recomendación en mi consulta</button><button id="again">Reiniciar</button></div></div>
<p class="fine">Sin registro. Tú decides si incluyes la recomendación en tu consulta.</p>
<noscript>El diagnóstico requiere JavaScript. Puedes comparar los planes más abajo.</noscript></section>`;
const categories=(list,kind)=>list.map(({name,items})=>`<details name="${kind}"${name==='Automation'?' id="automation"':''}>
<summary>${name} ${icon('plus')}</summary>
<div class="options">${items.map(x=>`<label><input type="checkbox" value="${x}"><span>${x}</span></label>`).join('')}</div>
</details>`).join('');
const panelTitles=['Producción','Estrategia y alcance','Acompañamiento'];
const planList=browse('plans',plans,(p,i)=>`<small>0${i+1}</small><span>${p.label||p.name}${i===2?'<b>A medida</b>':''}</span>${icon('arrow')}`,p=>
  `<small>${p.label||p.name} · ${p.name==='Growth'?'A cotizar':'Mensual'}</small><h3>${p.title}</h3><p>${p.why}</p>
  <ul>${p.scope.map(t=>`<li>${icon('mark')}${t}</li>`).join('')}</ul>
  <div class="paths">${schedule('Agendar una sesión')}<button data-draft="${p.label||p.name}">Consultar por ${p.label||p.name}</button></div>`,2);
const compare=`<details class="compare" id="comparar"><summary>Comparar los cuatro planes ${icon('plus')}</summary>
<div>${plans.map(p=>`<section><h3>${p.label||p.name}</h3>${p.scope.map((t,i)=>`<small>${panelTitles[i]}</small><p>${t}</p>`).join('')}</section>`).join('')}</div></details>`;
const portfolio=reel=>browse('cases',cases,c=>c.name,c=>`
<figure><img src="https://res.cloudinary.com/ddn6qh7ve/video/upload/so_${c.still},w_1080,q_auto/${reel.replace('.mp4','.jpg')}" alt="${c.brand} en el reel de Power Digital" loading="lazy" width="1080" height="608">${play}</figure>
<div><small>${c.name}</small><h3>${c.brand}</h3><strong>${c.challenge}</strong>
<p>${c.strategy}</p><p><b>Entregamos</b> · ${c.work}</p><p>${c.pitch}</p>
<button class="textlink" data-draft="${c.name}">Quiero algo así ${icon('up')}</button></div>`);
const banner=`<div class="monthly wrap" id="servicios"><div>${label('NeuroMarketing, IA &amp; Growth')}<h2>Tu marca, <em>mes a mes.</em></h2>
<p>Usamos herramientas de programación neurolingüística e IA para transformar las preguntas de tus clientes en contenido, campañas y conversaciones.</p><a class="textlink" href="/servicios/#diagnostico">Hacer mi diagnóstico de marca ${icon('up')}</a></div>
<div>${plans.map(p=>`<a href="/servicios/#${p.name.toLowerCase()}"><strong>${p.label||p.name}</strong><span>${p.title}</span>${icon('up')}</a>`).join('')}
<a class="textlink" href="/servicios/#comparar">Comparar planes ${icon('arrow')}</a></div></div>`;
const catalogue=reel=>`<div class="growth" id="servicios">
<section class="catalogue wrap">
<a class="textlink" href="/servicios/#planes">← Volver a los planes</a>
<h1>Servicios para <em>tu marca.</em></h1>
<p>Amplía tu plan mensual o empieza con un proyecto puntual. Elige lo que necesitas y prepara tu consulta.</p>
<div class="paths"><a class="btn primary" href="#extras">Power Ups ${icon('down')}</a>
<a class="textlink" href="#puntuales">Servicios individuales ${icon('down')}</a></div>
</section>
<section class="paper pad" id="extras"><div class="wrap selection">
<div>${label('Power Ups')}<h2>Potencia tu plan <em>cuando lo necesites.</em></h2>
<p>Elige los complementos que te interesan. Puedes incluir servicios puntuales en la misma consulta.</p></div><div>${categories(extras,'extra')}</div>
<div id="puntuales">${label('Servicios individuales')}<h2>¿Necesitas algo <em>puntual?</em></h2>
<p>También trabajamos por proyecto. Elige lo que necesitas y cuéntanos tu idea.</p></div><div>${categories(individual,'single')}</div>
<aside hidden><div><strong aria-live="polite"></strong><button id="clear">Limpiar selección</button></div>
<button class="btn ink" data-draft>Preparar mi consulta ${icon('arrow')}</button></aside>
</div></section>

<section id="soluciones" class="wrap pad">${label('Soluciones especializadas')}<h2>Proyectos <em>en acción.</em></h2>
${portfolio(reel)}</section></div>`;
const growth=`<div class="growth" id="servicios">
<section class="opening wrap">
<div>${label('NeuroMarketing, IA &amp; Growth')}
<h1>Tu marca tiene<br>un propósito.<br><em>Hagámosla crecer.</em></h1>
<p>Usamos herramientas de programación neurolingüística (PNL) y storytelling para contar por qué importa lo que haces. Unimos estrategia de marca, marketing digital y publicidad con IA para probar ideas creativas con más rapidez.</p>
<div class="paths"><a href="#diagnostico" class="btn primary">Quiero impulsar mi marca ${icon('arrow')}</a>
<a href="#planes" class="textlink">Comparar planes ${icon('down')}</a></div></div>
<div class="orbit"><canvas id="ribbon" aria-hidden="true" width="960" height="960"></canvas>
${play}<button id="motion" aria-label="Pausar animación">${icon('pause')}${icon('play')}</button></div>
</section>
<section class="assessment pad" id="diagnostico"><div class="wrap connect">
${quiz}
<div id="contacto">${inquiry.replace('<label>Tu nombre','<h2>Cuéntanos <em>tu idea.</em></h2><label>Tu nombre')}</div>
</div></section>
<section id="planes" class="paper pad"><div class="wrap">
${label('Planes POWER · Crecimiento')}<h2>Un equipo para cada etapa<br> de <em>tu crecimiento.</em></h2>
${planList}${compare}
<p class="fine">Si eliges edición, tú aportas las grabaciones. La inversión publicitaria se paga aparte.</p>
<div id="identidad" class="identity-pack"><div>${label('Pago único · Independiente')}<h3>Pack Identidad Power</h3>
<p>Si estás empezando, diseñamos tu logo, colores y tipografía. Optimizamos dos perfiles y creamos tu primer post. Incluye una sesión de descubrimiento de cortesía.</p></div>
<button class="btn ink" data-draft="el Pack Identidad Power">Consultar por el pack ${icon('up')}</button></div>
<a class="textlink" href="/servicios/catalogo/">Ver Power Ups y servicios individuales ${icon('arrow')}</a>
</div></section>
<section class="journey wrap pad">${label('Método POWER')}<h2>¿Por dónde <em>empezamos?</em></h2>
<ol>${stages.map(([title,copy])=>`<li><span aria-hidden="true">${title[0]}</span><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
<a href="#diagnostico" class="textlink">Descubrir mi siguiente paso ${icon('up')}</a></section>
${carousel('soluciones','Marcas que estamos <em>impulsando.</em>')}
<section class="closing wrap pad"><figure><img loading="lazy" src="${image(18,900)}" width="900" height="800" alt="JuanCa Power en una conferencia">
<figcaption>JuanCa Power <span>Fundador y CEO de Power Digital</span></figcaption></figure>
<div>${label('Hablemos')}<h2>Hablemos del futuro de <em>tu marca.</em></h2>
<p>Cada negocio tiene una historia, un propósito y un desafío diferente. Conversemos sobre el tuyo y descubramos juntos cuál es el siguiente paso.</p>
<div class="paths">${schedule()}<a class="textlink" data-wa href="${whatsapp}" target="_blank" rel="noopener">${icon('wa')} Conversar por WhatsApp</a></div></div></section>
</div>`;
export {growth,banner,catalogue};
