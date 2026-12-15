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
  if(b?.matches('[data-privacy]'))return show('privacy');
  if(dialog.open&&(e.target===dialog||b?.matches('a,.close')))dialog.close();
});
dialog.addEventListener('close',()=>panel.replaceChildren());
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const logos=one('.logos');
if(logos){
 const toggle=one('[data-rotate]');
 const progress=one('.meter i');
 const pageSize=()=>Math.round(logos.clientWidth/one('li',logos).getBoundingClientRect().width)*2;
 let paused=reduce.matches;
 let timer;
 const count=()=>Math.ceil(logos.children.length/pageSize());
 const current=()=>Math.round(logos.scrollLeft/logos.clientWidth);
 function update(){
  progress.style.width=100/count()+'%';
  progress.style.transform='translateX('+100*current()+'%)';
 }
 function schedule(){
   clearTimeout(timer);
   if(!paused&&!document.hidden)timer=setTimeout(()=>{
     if(logos.matches(':focus-visible,:active')||(matchMedia('(hover:hover)').matches&&logos.matches(':hover')))return schedule();
     if(logos.getBoundingClientRect().bottom>0&&logos.getBoundingClientRect().top<innerHeight)move(1,false);
     schedule();
   },5100);
 }
 function move(delta,manual=true){
   const next=(current()+delta+count())%count();
   logos.scrollTo({left:next*logos.clientWidth,behavior:reduce.matches?'instant':'smooth'});
   if(manual){
     one('#range').textContent='Grupo '+(next+1)+' de '+count()+'. '+all('img',logos).slice(next*pageSize(),(next+1)*pageSize()).map(img=>img.alt).join(', ');
     schedule();
   }
 }
 function setPaused(on){
   paused=on;
   toggle.classList.toggle('stopped',on);
   toggle.setAttribute('aria-label',on?'Reproducir carrusel':'Pausar carrusel');
   schedule();
 }
 toggle.onclick=()=>setPaused(!paused);
 for(const btn of all('[data-move]'))btn.onclick=()=>move(Number(btn.dataset.move));
 logos.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
 logos.addEventListener('scroll',update,{passive:true});
 logos.addEventListener('pointerdown',()=>setPaused(true));
 addEventListener('resize',update);
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',e=>setPaused(e.matches));
 setPaused(paused);update();
}
const goals=all('[data-goal]');
const form=one('#brief');
const phones=all('[data-wa]');
function setGoal(btn,focus=false){
 for(const b of goals)b.setAttribute('aria-pressed',String(b===btn));
 for(const a of all('.spot article'))a.hidden=!a.classList.contains(btn?.dataset.goal||'start');
 const label=btn?one('span',btn).textContent:'';
 const message=label?'Hola, Power Digital. Mi objetivo es '+label.toLowerCase()+'. ¿Podemos conversar?':'Hola, Power Digital. Me gustaría conversar sobre mi marca.';
 for(const link of phones){
   const url=new URL(link.href);url.searchParams.set('text',message);link.href=url.href;
 }
 const area=form.elements.PD_CONSULTA;
 const note=label?'Mi objetivo es '+label.toLowerCase()+'. ':'';
 if(!area.value.trim()||area.value===area.dataset.suggestion)area.value=note;
 area.dataset.suggestion=note;
 if(focus){
  const spot=one('#respuesta');
  if(matchMedia('(max-width:800px)').matches||spot.getBoundingClientRect().bottom>innerHeight||spot.getBoundingClientRect().top<80)spot.scrollIntoView({block:'center'});
  spot.focus({preventScroll:true});
 }
}
goals.forEach(btn=>btn.onclick=()=>setGoal(btn,true));
all('.again').forEach(btn=>btn.onclick=()=>{
 const prev=one('[data-goal][aria-pressed=true]');
 setGoal(null);
 one('.goals').scrollIntoView({block:'center'});prev?.focus({preventScroll:true});
});
setGoal(one('[data-goal][aria-pressed=true]'));
const links=all('nav a');
function highlight(){
 let id=body.matches('.catalog')?'servicios':'inicio';
 for(const section of ['proyectos','servicios','nosotros','contacto']){
  if(document.getElementById(section)?.getBoundingClientRect().top<innerHeight*.39)id=section;
 }
 links.forEach(a=>{
  if(a.hash==='#'+id)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 });
}
function route(){
 const hash=location.hash;
 if(/^#(catalogo|servicios-catalogo)(\/|$)/.test(hash)||(!hash&&new URLSearchParams(location.search).get('route')==='servicios')){
   setGoal(goals.find(b=>b.dataset.goal===hash.split('/')[1]));
   location.replace('#servicios');
 }
 highlight();
}
addEventListener('hashchange',route);
addEventListener('scroll',highlight,{passive:true});
route();
form.onsubmit=e=>{
 const data=new FormData(form);
 if(data.get('email_address_check')||!data.get('PD_NOMBRE').trim()||!data.get('PD_CONSULTA').trim()){
   e.preventDefault();
   one('#status').textContent='Completa tu nombre y cuéntanos tu idea.';
   return;
 }
 one('#status').textContent='Enviando tu consulta a Brevo…';
 one('[type=submit]',form).disabled=true;
};
addEventListener('pageshow',()=>{one('#status').textContent='';one('[type=submit]',form).disabled=false});
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('inview');observer.unobserve(e.target)}
 }),{threshold:.08});
 all('.section-head,.founder figure,.connect>div,.explore').forEach(el=>observer.observe(el));
}
