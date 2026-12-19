import {resources} from '../leads/resources.mjs';
import {release} from '../leads/integration.mjs';
import {sections,icon} from './layout.mjs';
const copy=[
 {category:'Contenido',lead:'Convierte una pregunta de tus clientes en un video que puedas grabar hoy.',
  inside:['Elige a quién le estás hablando.','Pasa de una nota de voz a un guion.','Organiza tus ideas en cuatro pilares de contenido.']},
 {category:'Marca personal',lead:'Pon en palabras lo que haces, a quién ayudas y qué te hace diferente.',
  inside:['Encuentra la historia detrás de tu trabajo.','Prueba cinco formas de empezar un video.','Presenta tu propuesta en 30 segundos.']}
];
export const title='Guías y ebooks gratis para tu marca personal | Power Digital';
export const description='Descarga guías gratuitas de Power Digital y JuanCa Power para definir tu marca personal, crear contenido y grabar tu primer video.';
export const schema={'@type':'CollectionPage',name:title,description,url:'https://powerdigital.pe/recursos/',
  mainEntity:{'@type':'ItemList',itemListElement:resources.map((r,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'Book',name:r.title,
    inLanguage:'es',numberOfPages:r.pages,isAccessibleForFree:true,bookFormat:'https://schema.org/EBook',
    url:'https://powerdigital.pe/recursos/#'+r.id,image:'https://powerdigital.pe/recursos/'+r.file+'-portada.webp'}}))}};
function card({id,file,pages,title},i){
 const {category,lead,inside}=copy[i];
 return `<article class="edition" id="${id}">
  <div class="stage"><span class="folio">N.º 0${i+1}</span><div class="jacket"><img src="/recursos/${file}-portada.webp" width="1080" height="1620" alt="Portada de ${title}"></div></div>
  <div class="details"><div class="meta">${category} <span>PDF · ${pages} páginas</span></div>
  <h2>${title}</h2><p>${lead}</p>
  <details><summary>Qué encontrarás ${icon('plus')}</summary><ul>${inside.map(s=>'<li>'+s+'</li>').join('')}</ul></details>
  <div class="get"><a class="btn primary" download="${file}.pdf" href="/recursos/${file}.pdf" data-pdf="${id}" aria-label="Descargar ${title} gratis">Descargar gratis ${icon('down')}</a>
  <button type="button" data-send="${id}" aria-haspopup="dialog" aria-label="Recibir ${title} por correo" hidden>Recibir por correo</button></div>
  <p class="download-status" role="status"></p></div></article>`;
}
export function library(){
 const {nav,footer}=sections;
 return `<link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/resources.css">
 <script defer src="/brand.js"></script><script defer src="/resources.js"></script></head>
 <body id="inicio" class="library">
 ${nav.replace(/href="#(inicio|proyectos|nosotros|contacto)"/g,'href="/#$1"').replace('href="/recursos/"','href="/recursos/" aria-current="page"')}
 <main id="principal">
 <div class="wrap shelf-intro"><div><p class="byline">Power Digital <span>×</span> JuanCa Power</p>
 <h1>Recursos para <em>tu marca.</em></h1></div>
 <p>¿Emprendes o trabajas por tu cuenta? Empieza por contar mejor lo que haces con estas guías gratuitas.</p></div>
 <div class="wrap shelf">${resources.map(card).join('')}</div>
 <section class="wrap next"><h2>¿Le damos forma <em>a tu idea?</em></h2><a class="btn outline" href="/agenda/">Agenda una conversación ${icon('up')}</a></section>
 </main>
 ${footer.replace('href="#inicio"','href="/#inicio"')}
 <dialog id="mail" aria-labelledby="guide-title"><button class="close" type="button" aria-label="Cerrar">${icon('close')}</button>
 <p class="byline">Power Digital <span>×</span> JuanCa Power</p><h2 id="guide-title"></h2>
 <form data-worker="${release.origin}" data-sitekey="${release.sitekey}" method="post">
 <label for="resource-email">¿A qué correo te enviamos la guía?</label>
 <input id="resource-email" type="email" maxlength="190" required autocomplete="email" placeholder="tu@correo.com">
 <label class="agreement"><input type="checkbox" required><span>Autorizo a Power Digital a usar mi correo para enviarme esta guía mediante Brevo. Sin suscripción publicitaria. <a href="/privacidad/#recursos" target="_blank" rel="noopener">Privacidad</a></span></label>
 <div id="challenge"></div><button class="btn primary" type="submit" disabled>Enviarme la guía ${icon('arrow')}</button></form>
 <p class="delivery" role="status" tabindex="-1"></p>
 <a id="direct-pdf" download>Descargar PDF ahora</a></dialog></body></html>`;
}
