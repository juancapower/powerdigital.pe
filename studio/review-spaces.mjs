// For internal review only. Keep the selector and all other clients' data out of dist.
import './build.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=path=>readFileSync('dist/'+path,'utf8');
const routes=JSON.parse(readFileSync('studio/deliveries.json','utf8'));
const css=read('space.css');
const clients=Object.keys(routes).filter(k=>k!=='anataoliazapata');
const pages=clients.map(k=>{
 const page=read(k+'/index.html');
 assert(page.includes('drive/folders/'+routes[k].id));
 return page.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'')
  .replace('href="/privacidad/"','href="https://powerdigital.pe/privacidad/"')
  .replace('<link rel="stylesheet" href="../space.css">','<style>'+css+'</style>')
  .replace(/\.\.\/marks\/[a-z]+\.png/g,p=>'data:image/png;base64,'+readFileSync('dist/'+p.slice(3)).toString('base64'))
  .replace('id="target"','id="target" target="_blank"');
});
const review=`<!doctype html><html lang="es-PE"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow,noarchive">
<title>Power Digital · Revisión de espacios</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0d1121;color:#fff;font:14px system-ui;height:100vh;height:100dvh;display:flex;flex-direction:column}
nav{display:flex;justify-content:center;align-items:center;gap:10px;padding:10px 12px;flex-wrap:wrap}
b{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#b0befd;margin-right:auto}
button,select{font:inherit;cursor:pointer;border:1px solid #ffffff42;color:white;background:#1b2237;border-radius:10px;height:39px;padding:0 12px;min-width:0}
button:hover,button[aria-pressed=true]{background:#405ddd}button{min-width:40px}select{max-width:51vw}
iframe{display:block;border:0;margin:auto;width:100%;flex:1;min-height:0;background:white}
.mobile{max-width:390px;max-height:844px}
@media(max-width:750px){#mobile{display:none}b{width:100%;text-align:center}nav{gap:6px}}
</style>
<nav><b>Power Digital · Revisión interna</b>
<button id="prev" aria-label="Anterior">←</button>
<select aria-label="Cliente">${clients.map(k=>`<option>${routes[k].name}</option>`).join('')}</select>
<button id="next" aria-label="Siguiente">→</button>
<button id="mobile" aria-pressed="false">Vista móvil</button></nav>
<iframe title="Espacio del cliente" referrerpolicy="no-referrer"></iframe>
<script>
const pages=${JSON.stringify(pages).replaceAll('<','\\u003c')};
const frame=document.querySelector('iframe'),pick=document.querySelector('select'),mobile=document.querySelector('#mobile');
function show(step=0){pick.selectedIndex=(pick.selectedIndex+step+pages.length)%pages.length;frame.srcdoc=pages[pick.selectedIndex]}
document.querySelector('#prev').onclick=()=>show(-1);
document.querySelector('#next').onclick=()=>show(1);
pick.onchange=()=>show();
mobile.onclick=()=>mobile.setAttribute('aria-pressed',String(frame.classList.toggle('mobile')));
show();
</script></html>`;
writeFileSync('Espacios-Power-Digital.html',review);
