import {agenda} from './config.mjs';
import {icon} from './layout.mjs';

// Each answer points to a question key or a product code. Card order never affects routing.
const ask=(title,options)=>({title,options});
export const questions={
 start:ask('¿Qué necesita tu negocio hoy?',[
  ['Construir mi marca desde cero','brand'],
  ['Mantener mis redes activas','social'],
  ['Crear contenido sin grabarme','camera'],
  ['Editar los videos que ya tengo','clips'],
  ['Conseguir más clientes','leads'],
  ['Entender qué funciona en mis redes','metrics'],
  ['Delegar mi marketing','delegate'],
  ['Automatizar mi negocio','automation'],
  ['Resolver un problema tecnológico','tech']
 ]),
 brand:ask('¿Qué tienes listo para mostrar?',[
  ['Tengo la idea y el nombre','identity'],
  ['Ya tengo logo y perfiles','launch'],
  ['Tengo una oferta y quiero recibir consultas','capture']
 ]),
 social:ask('¿Cómo te gustaría aparecer en redes?',[
  ['Con publicaciones gráficas','graphics'],
  ['Con una mezcla de gráficos y videos','video'],
  ['Con un calendario que gestione otra persona','calendar']
 ]),
 camera:ask('¿Qué material tienes a mano?',[
  ['Ideas o fotos, pero no quiero salir en cámara','video'],
  ['Clips que ya grabé','editing'],
  ['Un producto para mostrar en una campaña','production']
 ]),
 clips:ask('¿En qué estado están las grabaciones?',[
  ['Ya seleccioné los clips','editing'],
  ['Necesito combinar material con nuevas escenas','production'],
  ['Quiero publicar videos y gráficos cada mes','frequency']
 ]),
 leads:ask('¿Cómo recibes consultas ahora?',[
  ['Todo llega por mensajes y lo anoto a mano','capture'],
  ['Ya hay un formulario, falta dar seguimiento','follow'],
  ['Tenemos CRM, web y campañas activas','scale']
 ]),
 metrics:ask('¿Cómo revisas tus publicaciones?',[
  ['Solo miro los datos de cada red','calendar'],
  ['Tengo informes y quiero tomar decisiones','strategy']
 ]),
 delegate:ask('¿Qué debería asumir nuestro equipo?',[
  ['El calendario y la producción de contenido','frequency'],
  ['La estrategia, las ventas digitales y la tecnología','scale']
 ]),
 automation:ask('¿Qué trabajo manual te quita más tiempo?',[
  ['Registrar y responder consultas','follow'],
  ['Mover información entre herramientas','process'],
  ['Coordinar campañas, web y CRM','scale']
 ]),
 tech:ask('¿Dónde está el problema?',[
  ['En la web, el correo o los accesos','support'],
  ['En los procesos internos del equipo','process'],
  ['En la conexión entre marketing y tecnología','combined']
 ]),
 identity:ask('¿Qué quieres tener al salir al mercado?',[
  ['Mi identidad visual y mis perfiles listos','PKID'],
  ['Una pieza concreta, como un logo o una presentación','SINGLE']
 ]),
 launch:ask('¿Cuál es tu próximo paso?',[
  ['Renovar mi imagen y dos perfiles','PKID'],
  ['Publicar contenido gráfico todos los meses','PMVIS'],
  ['Lanzar una página para captar y seguir consultas','PKCAP']
 ]),
 graphics:ask('Además de las piezas gráficas, ¿qué necesitas?',[
  ['Cuatro piezas al mes que publicaré por mi cuenta','PMVIS'],
  ['Cuatro piezas al mes y soporte tecnológico','PMMKTIT'],
  ['Solo un diseño puntual','SINGLE']
 ]),
 video:ask('¿Qué ritmo y seguimiento necesitas?',[
  ['Cuatro contenidos al mes para empezar','PMSTART'],
  ['Seis contenidos programados y un resumen mensual','PMFLEXE'],
  ['Un video para una ocasión específica','SINGLE']
 ]),
 editing:ask('¿Qué necesitas entregar esta vez?',[
  ['Tres reels editados en un solo lote','PKREEL3'],
  ['Una edición puntual u otro volumen de videos','SINGLE']
 ]),
 production:ask('¿Es para una campaña o para tus redes todo el año?',[
  ['Una producción audiovisual puntual','SINGLE'],
  ['Cuatro contenidos variados cada mes','PMSTART'],
  ['Ocho piezas al mes con revisión estratégica','PMFLEX']
 ]),
 capture:ask('¿Qué alcance buscas para captar clientes?',[
  ['Un proyecto que conecte página, formulario y agenda','PKCAP'],
  ['Únicamente una página, formulario o anuncio','SINGLE'],
  ['Una estrategia continua con campañas, web y CRM','PMGROW']
 ]),
 follow:ask('¿Cuánto quieres integrar?',[
  ['Un sistema de captación completo en un único proyecto','PKCAP'],
  ['Un recordatorio o una integración puntual','SINGLE'],
  ['Marketing y seguimiento de prospectos cada mes','PMGROW']
 ]),
 calendar:ask('¿Qué seguimiento quieres recibir?',[
  ['Un resumen mensual con seis publicaciones','PMFLEXE'],
  ['Un informe y una reunión mensual con ocho publicaciones','PMFLEX'],
  ['Una revisión puntual de mi marca','SINGLE']
 ]),
 strategy:ask('¿Con qué frecuencia quieres revisar los resultados?',[
  ['Cada mes, con ocho contenidos y una reunión','PMFLEX'],
  ['Cada semana, con dieciséis publicaciones al mes','PMELITE'],
  ['De forma continua, también en web y CRM','PMGROW']
 ]),
 frequency:ask('¿Cuánta producción mensual quieres delegar?',[
  ['Seis piezas con programación y resumen','PMFLEXE'],
  ['Ocho piezas con una reunión estratégica','PMFLEX'],
  ['Dieciséis publicaciones con informes semanales','PMELITE']
 ]),
 scale:ask('¿Qué nivel de acompañamiento necesitas?',[
  ['Estrategia continua para redes, web, CRM y tecnología','PMGROW'],
  ['Producción intensiva de contenido con informes semanales','PMELITE'],
  ['Una campaña o integración puntual','SINGLE']
 ]),
 support:ask('¿Qué tipo de ayuda necesitas?',[
  ['Revisar mi operación y recibir recomendaciones','TECH'],
  ['Soporte remoto y cuatro piezas gráficas al mes','PMMKTIT'],
  ['Una atención técnica puntual','SINGLE']
 ]),
 process:ask('¿Qué sería más útil para tu equipo?',[
  ['Un diagnóstico de procesos y prioridades tecnológicas','TECH'],
  ['Implementar una automatización ya definida','SINGLE'],
  ['Unir procesos y captación en una estrategia mensual','PMGROW']
 ]),
 combined:ask('¿Qué quieres resolver primero?',[
  ['Mantener activos mis perfiles y contar con soporte TI','PMMKTIT'],
  ['Gestionar marketing, CRM y tecnología en conjunto','PMGROW'],
  ['Ordenar la operación tecnológica de mi negocio','TECH']
 ])
};

const alternatives={
 PMVIS:['Si también necesitas soporte TI','PMMKTIT'],
 PMMKTIT:['Si ya tienes soporte TI','PMVIS'],
 PMSTART:['Si prefieres programar y medir','PMFLEXE'],
 PMFLEXE:['Si quieres una reunión estratégica al mes','PMFLEX'],
 PMFLEX:['Si buscas un calendario más ligero','PMFLEXE'],
 PMELITE:['Si también necesitas integrar web y CRM','PMGROW'],
 PKCAP:['Si buscas acompañamiento mensual','PMGROW'],
 PKREEL3:['Si solo necesitas editar un reel','SINGLE']
};

export function recommendations(offer){
 const products={
  SINGLE:{name:'Servicios individuales',href:'/servicios/catalogo/',
   why:'Puedes resolver una necesidad concreta sin contratar un plan completo.',
   scope:['Elige uno o varios servicios y prepara una consulta con tu selección.','Acordamos entregables y fechas contigo antes de empezar.']},
  TECH:{name:'Consultoría TI',href:'/consultoria-ti/',
   why:'Conviene identificar qué frena a tu equipo antes de decidir en qué herramientas invertir.',
   scope:['Revisamos el proceso o servicio que te preocupa.','Definimos prioridades y recomendaciones según el alcance acordado.']}
 };
 for(const item of [...offer.plans,...offer.packs]){
  const {id,name,slug,why}=item;
  const scope=item.formats?[
   item.scope[0],item.schedule,
   [item.report,item.meetings].filter(Boolean).join(' '),
   item.automation,item.it
  ].filter(Boolean):item.scope;
  products[id]={name,href:'#'+slug,why,scope,alternative:alternatives[id]};
 }
 return products;
}

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function quiz(offer){
 const flow={questions,products:recommendations(offer)};
 return `<section class="quiz" aria-label="Diagnóstico de negocio">
 <span class="eyebrow"><i></i>Diagnóstico de negocio</span>
 <div class="steps"><small id="step">Pregunta 1 de 3</small><button id="previous" hidden>← Volver</button></div>
 <div id="question"><h2 tabindex="-1" aria-describedby="step">¿Qué necesita <em>tu negocio hoy?</em></h2>
 <div id="answers">${questions.start.options.map(([label,next])=>`<button data-next="${next}">${label} ${icon('arrow')}</button>`).join('')}</div></div>
 <div id="advice" hidden>
 <h2 tabindex="-1">Te recomendamos <em></em></h2>
 <p class="need"></p><p class="reason"></p><ul></ul>
 <p class="alternative" hidden></p>
 <div class="paths">
 <a href="${agenda}" class="btn primary">Agendar una sesión ${icon('up')}</a>
 <a class="textlink" href="#planes">Ver detalles ${icon('arrow')}</a>
 <button data-draft>Preparar mi consulta</button><button id="again">Reiniciar</button></div></div>
 <p class="fine">Sin registro. Tú decides si incluyes la recomendación en tu consulta.</p>
 <noscript>El diagnóstico requiere JavaScript. Puedes comparar las opciones más abajo.</noscript>
 <template class="flow">${escape(JSON.stringify(flow))}</template>
 </section>`;
}
