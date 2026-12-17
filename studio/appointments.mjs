import {legalLinks} from './legal.mjs';
import {agenda,calendar,whatsapp} from './config.mjs';
import {brand,icon} from './layout.mjs';

const home=brand.replace('#inicio','/');
const top=link=>`<div class="wrap bar">${home}${link}</div>`;
const external=`href="${calendar}?hl=es" target="_blank" rel="noopener"`;

export const booking=`
${top(`<a class="assist" href="${whatsapp}" target="_blank" rel="noopener">${icon('wa')} WhatsApp</a>`)}
<main class="wrap schedule">
  <div class="invitation">
    <div>
      <h1>Agenda <em>tu cita.</em></h1>
      <p>Elige un horario para conversar con JuanCa Power sobre tu marca.</p>
      <small>Google Calendar muestra los horarios y gestiona la reserva. <a href="/privacidad/">Ver privacidad</a></small>
    </div>
    <a class="direct-book" ${external}>Abrir en Google Calendar ${icon('up')}</a>
  </div>
  <div class="planner">
    <iframe title="Horarios disponibles para tu cita con JuanCa Power" src="${calendar}?gv=true&amp;hl=es" referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </div>
</main><footer><div class="wrap"><div class="legal-links">${legalLinks}</div></div></footer>`;

// The compass replaces the zero and settles facing north-east.
const compass=`<svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
  <defs>
    <radialGradient id="dial"><stop stop-color="#1d347e"/><stop offset="1" stop-color="#0a1026"/></radialGradient>
    <linearGradient id="rim" x2="1" y2="1"><stop stop-color="#c6d4ff"/><stop offset=".5" stop-color="#4361ee"/><stop offset="1" stop-color="#92b1ff"/></linearGradient>
  </defs>
  <circle cx="80" cy="80" r="77" fill="url(#dial)" stroke="url(#rim)" stroke-width="3"/>
  ${Array.from({length:48},(_,i)=>`<path d="M80 10v${i%3?4:9}" transform="rotate(${i*7.5} 80 80)" stroke="${i%3?'#40518e':'#abbfff'}" stroke-width="${i%3?1:2}"/>`).join('')}
  <path d="M80 22V138M22 80H138" stroke="#7996fb" opacity=".25" stroke-dasharray="2 4"/>
  <g class="needle">
    <path d="M80 21 95 80H65Z" fill="#ffdc86"/><path d="M80 21 95 80H80Z" fill="#cb8329"/>
    <path d="M80 139 65 80H95Z" fill="#4765f8"/><path d="M80 139 95 80H80Z" fill="#91b1ff"/>
    <circle cx="80" cy="80" r="8" fill="#080c18" stroke="#fcfaf4" stroke-width="3"/>
  </g>
</svg>`;

export const missing=`
${top('')}
<main class="wrap lost">
  <div class="code" aria-hidden="true">4${compass}4</div>
  <h1><span class="sr">Error 404. </span>Esta página se quedó<br><em>sin dirección.</em></h1>
  <p>Tu propósito sí la tiene. Y nos lo tomamos muy en serio.</p>
  <div class="choices">
    <a class="btn primary" href="/">Volver al inicio ${icon('arrow')}</a>
    <a class="btn outline" href="${agenda}">Agendar una cita ${icon('up')}</a>
  </div>
</main><footer><div class="wrap"><div class="legal-links">${legalLinks}</div></div></footer>`;
