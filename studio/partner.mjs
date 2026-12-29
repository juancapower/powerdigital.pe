import {icon,sections} from './layout.mjs';
import {agenda} from './config.mjs';
import {offer} from './offer.mjs';

const areas=[
 ['operaciones','¿Se repiten las mismas fallas?', 'Operaciones TI',
  'Revisamos cómo gestionas los incidentes de tu infraestructura y qué problemas se repiten. Con prácticas de ITIL y observabilidad, identificamos qué alertas afectan a tus clientes y a quién avisar.',
  'Un mapa de riesgos y un plan de mejora continua con prioridades, responsables y criterios de escalamiento.'],
 ['productividad','¿Cuesta encontrar la versión correcta de un archivo?', 'Productividad empresarial',
  'Revisamos una tarea de tu equipo y cómo comparten archivos, correos y permisos. También ofrecemos capacitación práctica en Microsoft 365 o Google Workspace.',
  'El diagnóstico incluye una propuesta de organización, accesos y reglas de colaboración.'],
 ['procesos','¿Copias los mismos datos entre sistemas?', 'IA y automatización',
  'Seguimos un pedido o una reserva hasta tu CRM para evaluar qué procesos integrar. Si buscas capacitar a tu equipo en IA, trabajamos con un ejemplo de tu negocio.',
  'El diagnóstico incluye un mapa del proceso, puntos de control y una primera automatización recomendada. La implementación se evalúa aparte.'],
 ['seguridad','¿Tu web y tus canales inspiran confianza?', 'Seguridad web y confianza digital',
  'Con tu autorización, revisamos de forma preventiva accesos, formularios, actualizaciones y respaldos. Consideramos riesgos como la suplantación de tu marca y el robo de credenciales mediante correos falsos.',
  'Recomendaciones de seguridad web y confianza digital ordenadas por impacto y esfuerzo.'],
 ['soporte','¿Quién te ayuda con la web o el correo?', 'Acompañamiento tecnológico',
  'Puedes consultar una decisión tecnológica, solicitar un ajuste remoto de tu web, correo, hosting o dominio, o contratar soporte mensual para ajustes web.',
  'En consultoría, definimos los próximos pasos. Para el soporte, acordamos las tareas, los tiempos y el horario de atención antes de empezar.']
];

const planLink=(id,copy)=>{
 const plan=offer.plans.find(item=>item.id===id);
 return `<a href="/servicios/#${plan.slug}"><strong>${plan.name} ${icon('up')}</strong><span>${copy}</span></a>`;
};

export const techBanner=`<section class="monthly wrap tech-overview" id="tecnologia">
<div><span class="eyebrow"><i></i>Consultoría TI &amp; Transformación Digital</span>
<h2>Tu negocio, <em>por dentro.</em></h2>
<p>Si cada pedido exige copiar datos, revisar correos y llamar a otra persona, tu equipo pierde tiempo. Elige qué te gustaría simplificar.</p>
<a class="textlink" href="/consultoria-ti/">Conocer Consultoría TI ${icon('up')}</a></div>
<div>${areas.map(([key,question,topic])=>`<a href="/consultoria-ti/#${key}"><strong>${topic}</strong><span>${question}</span>${icon('up')}</a>`).join('')}</div>
</section>`;

// Three planes share the same perspective and retain the brand’s eight-point symbol.
const plate='M94 260 297 157Q320 145 343 157L546 260Q570 272 546 284L343 387Q320 399 297 387L94 284Q70 272 94 260Z';
const stack=`<svg class="layers" viewBox="0 0 640 620" aria-hidden="true" fill="none">
<defs>
 <linearGradient id="glass" x2="0.83" y2="1"><stop stop-color="#a8ffff" stop-opacity=".9"/><stop offset=".44" stop-color="#2086ce" stop-opacity=".4"/><stop offset=".7" stop-color="#3542dc" stop-opacity=".75"/><stop offset="1" stop-color="#76edff"/></linearGradient>
 <linearGradient id="rim"><stop stop-color="#57b7ff"/><stop offset=".22" stop-color="#2234a1"/><stop offset=".49" stop-color="#4a60ef"/><stop offset=".51" stop-color="#a8faff"/><stop offset=".58" stop-color="#295dd8"/><stop offset="1" stop-color="#96f3ff"/></linearGradient>
 <radialGradient id="core"><stop stop-color="#5bf6ff" stop-opacity=".75"/><stop offset="1" stop-color="#0b1cff" stop-opacity="0"/></radialGradient>
 <pattern id="mesh" width="46" height="23" patternUnits="userSpaceOnUse"><path d="M0 0 46 23M0 23 46 0" stroke="#91ecff" stroke-opacity=".32" stroke-width=".75"/></pattern>
 <g id="chip">
  <path d="M82 272v13q0 7 12 13l203 103q23 12 46 0l203-103q12-6 12-13v-13" fill="url(#rim)" stroke="#698df8"/>
  <path d="${plate}" fill="#101c67"/><path d="${plate}" fill="url(#glass)" stroke="#bcf9ff" stroke-width="2"/>
  <path d="${plate}" fill="url(#mesh)"/>
  <path d="${plate}" transform="translate(32 27.2)scale(.9)" stroke="#b8f7ff" stroke-opacity=".65"/>
 </g>
</defs>
<ellipse cx="320" cy="330" rx="320" ry="285" fill="url(#core)" opacity=".52"/>
<g stroke="#6ce2ff" stroke-opacity=".35">
 <ellipse cx="320" cy="320" rx="309" ry="188" transform="rotate(-25 320 320)" stroke-dasharray="2 7"/>
 <ellipse cx="320" cy="320" rx="309" ry="188" transform="rotate(25 320 320)" stroke-dasharray="2 7"/>
 <path d="M320 42v520M83 181v240M557 181v240" stroke-dasharray="5 7"/>
</g>
<g class="wafer base"><use href="#chip" y="146"/></g>
<g class="wafer middle"><use href="#chip" y="38"/><ellipse cx="320" cy="310" rx="186" ry="95" fill="url(#core)"/></g>
<g class="wafer top"><use href="#chip" y="-70"/>
<g transform="translate(320 202) scale(1 .51)" stroke="#dfffff" stroke-linecap="round">
 <circle r="120" stroke-dasharray="1 8" stroke-width="3"/>
 <path d="M0-83V83M-83 0H83M-58-58 58 58M-58 58 58-58" stroke-width="20"/>
</g></g>
<g fill="#adffff"><circle cx="320" cy="42" r="4"/><circle cx="320" cy="562" r="4"/><circle cx="83" cy="313" r="3"/><circle cx="557" cy="313" r="3"/></g>
</svg>`;

const consult=sections.contact
 .replace('>Contacto<','>Diagnóstico TI<')
 .replace('Cuéntanos<br><em>tu idea.</em>', 'Hablemos de<br><em>tu operación.</em>')
 .replace('¿Qué te gustaría lograr?', '¿Qué proceso quieres mejorar?')
 .replace('maxlength="500"', 'maxlength="480"')
 .replace('Cuéntanos sobre tu marca, tu objetivo o una fecha importante.', 'Describe el problema sin incluir claves ni datos personales de terceros.')
 .replace('>Reservar una cita<','>Agendar diagnóstico TI<');

export const technology=`<section class="ti-hero wrap">
<div><span class="eyebrow"><i></i>Consultoría TI &amp; Transformación Digital</span>
<h1>Menos fricción.<br>Más tiempo para<br><em>tus clientes.</em></h1>
<p>JuanCa aporta su experiencia en operaciones TI de grandes empresas a los retos de pymes y emprendedores. Te ayudamos a decidir qué simplificar, integrar o proteger primero.</p>
<a class="btn primary" href="#diagnostico-ti">Iniciar diagnóstico TI ${icon('down')}</a></div>
${stack}</section>
<section class="paper pad" id="diagnostico-ti"><div class="wrap triage">
<div><span class="eyebrow"><i></i>Diagnóstico tecnológico</span><h2>¿Qué frena a <em>tu equipo?</em></h2>
<p>Elige una situación para conocer el alcance de cada servicio y qué recibirías al contratarlo.</p>
<a class="textlink" href="/servicios/catalogo/#tecnologia">Explorar servicios TI ${icon('up')}</a></div>
<div>${areas.map(([key,question,topic,description,delivery],i)=>`<details id="${key}" name="priority"${i===0?' open':''}>
<summary><small>0${i+1} / ${topic}</small><span>${question} ${icon('plus')}</span></summary>
<p>${description}</p><p><strong>Entregable</strong> · ${delivery}</p>
<a class="textlink" href="#contacto" data-ti="${key==='seguridad'?'Seguridad web':topic}">Consultar sobre este servicio ${icon('up')}</a></details>`).join('')}</div>
</div></section>
<section class="wrap scope-ti">
<div><span class="eyebrow"><i></i>Consultoría y soporte</span><h2>Un alcance <em>claro.</em></h2>
<p>En la primera conversación definimos el problema. Acordamos qué sistemas revisar, los plazos y el horario de atención. Las licencias y renovaciones se evalúan por separado.</p>
<a href="${agenda}" class="btn outline">Agendar diagnóstico TI ${icon('up')}</a></div>
<div class="ti-plans"><h3>¿También necesitas ayuda con tu marca?</h3>
${planLink('PMMKTIT','Para mantener tus redes activas y contar con soporte TI remoto cada mes.')}
${planLink('PMGROW','Para conectar campañas, web, CRM y seguimiento de clientes con tu operación tecnológica.')}
</div></section>${consult}`;
