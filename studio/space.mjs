import {icon,logo,image} from './layout.mjs';
import {whatsapp} from './config.mjs';
import {readFileSync} from 'node:fs';
const identities=JSON.parse(readFileSync(new URL('identities.json',import.meta.url),'utf8'));
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const symbol=(d,size=19)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const lock=symbol('M7 10V7a5 5 0 0 1 10 0v3M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM12 14v3',16);
const folder=symbol('M2 7V5q0-2 2-2h5l3 3h8q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM2 10h20',18);

// All line work is generated at build time. No canvas, tracking or client-side routing.
function artwork(motif){
 const contours=Array.from({length:30},(_,i)=>{
   const t=i*10;
   switch(motif){
    case 'roots':return `M-30 ${600+t} Q${270+t} 1020 840 ${610+t} T1550 1000`;
    case 'rings':return `M-400 930 a${400+t} ${240+t} 25 1 1 1 1`;
    case 'orbit':return `M-200 ${540+t} C200 1410 590 ${270+t*1.9} 1130 ${820+t}`;
    case 'petals':return `M-80 1050 Q${t*2} 300 750 ${740+t} Q${800-t} 1080 -80 1050`;
    case 'halo':return `M-210 ${1010+t} A640 560 0 0 1 780 ${820+t}`;
    case 'tide':return `M-100 ${800+t} C220 ${300+t*1.6} 430 ${1170-t} 1040 ${530+t}`;
    case 'planes':return `M${t-50} 1120 V${690+t} L950 ${1220-t}`;
    case 'pulse':return `M-60 ${860+t} C290 ${1050-t*1.5} 600 ${460+t*2} 890 825`;
    case 'city':return `M-30 ${500+t} L${430-t} ${780+t} V1320 M${440+t} 1280 V${790+t} L980 ${470+t}`;
    case 'speed':return `M-40 ${1020-t} Q500 ${790+t} 920 ${410+t*2}`;
    case 'rise':return `M${t-90} 1080 L${t+150} 755 L${t+250} 800 L${t+660} 610`;
    case 'arches':return `M${t-160} 1200 V965 Q${t-160} 680 ${t+105} 680 H${t+240} V1200`;
    case 'fracture':return `M${t*3} 1160 L${260+t} ${690+i%5*37} L${t*4} 1040Z`;
    default:throw Error('Falta ilustración');
   }
 }).join(' ');
 return `<svg class="texture" aria-hidden="true" viewBox="0 0 800 1000" preserveAspectRatio="none"><g fill="none" stroke="currentColor" stroke-width="1.2"><path d="${contours}"/><path opacity=".64" transform="rotate(180 400 500)" d="${contours}"/></g></svg>`;
}

export function delivery(path,{id}){
 const key=path==='anataoliazapata'?'anatoliazapata':path;
 const theme=identities[key];
 if(!theme||!/^[a-z0-9]+$/.test(key)||!/^[a-zA-Z0-9_-]+$/.test(id))throw Error('Ruta o identidad incompleta');
 const {display,sans,colors,light,motif}=theme;
 if(!colors.every(c=>/^#[0-9a-f]{6}$/i.test(c))||![display,sans].every(f=>/^[a-z 0-9]+$/i.test(f)))throw Error('Revisa la paleta o fuente');
 const [ink,paper,accent,glow]=colors;
 const fonts=[...new Set([display,sans])].sort().map(f=>'family='+f.replaceAll(' ','+')+':wght@'+(f==='Asul'?'400;700':'400;500;600;700')).join('&amp;');
 const mark=theme.logo;
 if(typeof mark==='string'&&!/^[a-z]+$/.test(mark))throw Error('Logo no válido');
 const src=typeof mark==='number'?image(mark,920):mark?'../marks/'+mark+'.png':'';
 const label=safe(theme.label);
 const help=whatsapp+'?text='+encodeURIComponent('Hola, Power Digital. Necesito ayuda para acceder a las entregas de '+theme.label+'.');
 const message=key==='lizbetquispe'?'Aquí puedes revisar las propuestas visuales que preparamos para tu marca.':`Aquí encontrarás los materiales que preparamos para <strong>${label}</strong>.`;
 const night=['pulse','fracture','speed'].includes(motif);
 return `<!doctype html>
<html lang="es-PE">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive,noimageindex,nosnippet">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="${night?ink:paper}">
<title>Espacio de entregas · Power Digital</title>
<link rel="icon" href="${image(56,80)}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&amp;display=swap">
<link rel="stylesheet" href="../space.css">
</head>
<body class="${motif}${night?' night':''}" style="--ink:${ink};--paper:${paper};--accent:${accent};--glow:${glow};--display:'${display}';--sans:'${sans}'">
<main>
<div class="cover${light?' light':''}">
 ${artwork(motif)}
 <div class="sign">${src?`<img src="${src}" alt="${label}" fetchpriority="high">`:`<b>${label}</b>`}</div>
</div>
<div class="content">
 <header><img src="${logo}" alt="Power Digital" width="148" height="42"></header>
 <section>
  <div class="eyebrow">${folder} Espacio de entregas</div>
  <h1>Hola, ${safe(theme.greeting)}<span>.</span></h1>
  <p>${message}</p>
  <a class="enter" id="target" href="https://drive.google.com/drive/folders/${id}" rel="nofollow noreferrer" aria-describedby="hint">Ir a mi espacio ${icon('up')}</a>
  <p id="hint">${lock}<span>Usa la cuenta de Google con la que recibiste acceso a la carpeta.</span></p>
 </section>
 <footer><span>¿Necesitas ayuda?</span><a aria-label="WhatsApp" rel="nofollow noopener noreferrer" href="${help}" target="_blank">${icon('wa')} <b>WhatsApp</b></a><a href="/privacidad/" rel="noreferrer">Privacidad</a></footer>
</div>
</main>
</body></html>`;
}
