const one=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const body=document.body;
all('img').forEach(img=>{
  const fallback=()=>{if(img.nextElementSibling?.tagName==='B'){img.hidden=true;img.nextElementSibling.hidden=false}};
  img.addEventListener('error',fallback);
  if(img.complete&&!img.naturalWidth)fallback();
});
const menu=one('.hamb');
function expand(open){menu.setAttribute('aria-expanded',String(open));one('nav').classList.toggle('show',open)}
menu.onclick=()=>expand(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){expand(false);menu.focus()}});
document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)});
const dialog=one('dialog'),panel=one('.detail');
function show(id){
  panel.replaceChildren(one('#'+id).content.cloneNode(true));
  dialog.classList.toggle('film',id==='film');
  if(!dialog.open)dialog.showModal();
  one('video',panel)?.play().catch(()=>{});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(b?.matches('[data-reel]'))return show('film');
  if(b?.matches('[data-case]'))return show('case'+b.dataset.case);
  if(b?.matches('[data-privacy]'))return show('privacy');
  if(dialog.open&&(e.target===dialog||b?.matches('a,.close')))dialog.close();
});
dialog.addEventListener('close',()=>panel.replaceChildren());
all('[data-goal]').forEach(btn=>btn.onclick=()=>{
 all('[data-goal]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 all('.spot article').forEach(a=>a.hidden=!a.classList.contains(btn.dataset.goal));
});

const portable=body.classList.contains('portable');
const search=one('input[type=search]');
const cards=all('[data-service]');
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
let active=one('[data-cat][aria-current]')?.dataset.cat||'';
function filter(){
 if(!search)return;
 const tokens=norm(search.value).split(/\s+/);
 let count=0;
 for(const card of cards){
   const match=(!active||active===card.dataset.type)&&tokens.every(t=>norm(card.textContent).includes(t));
   card.hidden=!match;
   if(match)count++;
 }
 one('#count').textContent=count+(count===1?' servicio':' servicios');
 one('.empty').hidden=!!count;
}
if(search){
 search.oninput=filter;
 one('.empty button').onclick=()=>{search.value='';filter();search.focus()};
 filter();
}
function route(){
 const hash=location.hash;
 if(!portable && body.classList.contains('home') && (['#catalogo','#servicios-catalogo'].includes(hash)||new URLSearchParams(location.search).get('route')==='servicios'))return location.replace('/servicios/');
 if(portable){
   const isList=hash.startsWith('#catalogo');
   body.classList.toggle('show-list',isList);
   if(isList){
     active=hash.split('/')[1]||'';
     if(!all('[data-cat]').some(b=>b.dataset.cat===active))active='';
     all('[data-cat]').forEach(b=>b.dataset.cat===active?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
     search.value='';filter();
     scrollTo({top:0,behavior:'instant'});
   }else if(hash) document.getElementById(hash.slice(1))?.scrollIntoView();
 }
 highlight();
}
const links=all('nav a');
function highlight(){
 let id='inicio';
 if(body.matches('.show-list,.catalog'))id='servicios';
 else for(const section of ['servicios','proyectos','nosotros','contacto']){
    if(document.getElementById(section)?.getBoundingClientRect().top<innerHeight*.39)id=section;
 }
 links.forEach(a=>{
   if(a.hash==='#'+id)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
 });
}
addEventListener('hashchange',route);
addEventListener('scroll',highlight,{passive:true});
route();
const form=one('#brief');
const wa=one('[data-wa]'), email=one('[data-mail]'), phone=wa.href, address=email.href;
const storageKey='pd:servicios:1';
let selected=new Map();
function loadSelection(){
 try{selected=new Map(JSON.parse(sessionStorage.getItem(storageKey)||'[]'))}catch{}
}
function refresh(){
 try{sessionStorage.setItem(storageKey,JSON.stringify([...selected]))}catch{}
 for(const card of cards){
   const on=selected.has(card.dataset.service);
   const btn=one('button',card);
   btn.setAttribute('aria-pressed',String(on));
   btn.setAttribute('aria-label',(on?'Quitar ':'Seleccionar ')+one('h3',card).textContent);
   one('span',btn).textContent=on?'Quitar':'Seleccionar';
 }
 const basket=one('.basket');
 if(basket){
  basket.hidden=!selected.size;
  one('span',basket).textContent=selected.size+(selected.size===1?' servicio elegido':' servicios elegidos');
 }
 const box=one('#selection');
 box.replaceChildren();
 for(const [code,title] of selected){
   const b=document.createElement('button');
   b.type='button';b.textContent=title+'  ×';b.setAttribute('aria-label','Quitar '+title);
   b.onclick=()=>{selected.delete(code);refresh();(box.firstElementChild||form.elements.nombre).focus()};
   box.append(b);
 }
 const note=selected.size?'Hola, Power Digital. Me gustaría cotizar '+[...selected.values()].join(', ')+'.':'Hola, Power Digital. Me gustaría conversar sobre mi marca.';
 wa.href=phone+'?text='+encodeURIComponent(note);
 email.href=mailto(note);
}
function mailto(message){return address+'?subject=Consulta%20de%20proyecto&body='+encodeURIComponent(message)}
cards.forEach(card=>one('button',card).onclick=()=>{
 const code=card.dataset.service;
 if(selected.has(code))selected.delete(code);else selected.set(code,one('h3',card).textContent);
 refresh();
});
loadSelection();refresh();
addEventListener('pageshow',e=>{if(e.persisted){loadSelection();refresh()}});
form.onsubmit=async e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(form));
 data.servicios=[...selected.values()];
 const status=one('#status'), submit=one('[type=submit]',form);
 if(!data.nombre.trim()||!data.idea.trim()){status.textContent='Completa tu nombre y cuéntanos tu idea.';return}
 const summary=['Hola, Power Digital. Soy '+data.nombre+'.',data.correo,data.tipo==='personal'?'Marca personal':'Negocio u organización',data.servicios.join(', '),data.idea].filter(Boolean).join('\n\n');
 if(!form.dataset.endpoint){
    location.href=mailto(summary);
    status.textContent='Revisa el mensaje en tu aplicación de correo. Si no se abre, escríbenos por WhatsApp.';
    return;
 }
 submit.disabled=true;status.textContent='Enviando tu consulta…';
 try {
    const res=await fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(14000)});
    if(!res.ok)throw Error();
    const result=await res.json();
    if(!result.sent)throw Error();
    status.textContent='Recibimos tu consulta. Te responderemos por correo.'+(data.news?(result.confirmation?' Revisa también tu correo para confirmar la suscripción.':' La suscripción quedó pendiente.'):'');
    form.reset();selected.clear();refresh();
 }catch{
    status.textContent='No pudimos confirmar el envío. ';
    const link=document.createElement('a');link.href=mailto(summary);link.textContent='Abrir en mi correo';status.append(link);
 }finally{submit.disabled=false}
};
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('inview');observer.unobserve(e.target)}
 }),{threshold:.08});
 all('.section-head,.grid article,.founder figure,.connect>div,.explore').forEach(el=>observer.observe(el));
}
