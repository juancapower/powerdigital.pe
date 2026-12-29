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
  if(b?.matches('[data-privacy]') && dialog.showModal){e.preventDefault();return show('privacy')}
  if(dialog.open&&(e.target===dialog||b?.matches('a,.close')))dialog.close();
});
dialog.addEventListener('close',()=>panel.replaceChildren());
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const logos=one('.logos');
if(logos){
 const toggle=one('[data-rotate]'), rail=logos.parentElement;
 const original=Array.from(logos.children), columns=original.length/2;
 // The second run only fills the seam. Screen readers get one list.
 for(const el of original){
   const copy=el.cloneNode(true);
   copy.setAttribute('aria-hidden','true');
   logos.append(copy);
 }
 let paused=reduce.matches, hover=false, drag=null, inView=false;
 let position=0, step=0, tween=null, last=0, frame=0;
 function draw(x){
   position=(x%columns+columns)%columns;
   logos.style.transform='translate3d('+(-position*step)+'px,0,0)';
 }
 function tick(now){
   frame=0;
   const elapsed=last?Math.min(60,now-last):0;
   last=now;
   if(tween){
     const t=Math.min(1,(now-tween.start)/440);
     draw(tween.from+tween.distance*(1-(1-t)**3));
     if(t===1)tween=null;
   }else draw(position+elapsed*.032/step);
   schedule();
 }
 function schedule(){
   const run=inView&&step&&!document.hidden&&!drag&&(tween||(!paused&&!hover&&!logos.matches(':focus-visible')));
   if(run&&!frame)frame=requestAnimationFrame(tick);
   if(!run){cancelAnimationFrame(frame);frame=last=0}
 }
 function measure(){
   step=original[0].getBoundingClientRect().width;
   draw(position);schedule();
 }
 function move(delta){
   const size=Math.round(rail.clientWidth/step);
   const dest=Math.round(position)+delta*size;
   if(reduce.matches){draw(dest);tween=null}
   else tween={from:position,distance:dest-position,start:performance.now()};
   one('#range').textContent=Array.from({length:2*size},(_,i)=>one('img',original[(2*dest+i+original.length)%original.length]).alt).join(', ');
   schedule();
 }
 function setPaused(on){
   paused=on;tween=null;
   toggle.classList.toggle('stopped',on);
   toggle.setAttribute('aria-label',on?'Reproducir carrusel':'Pausar carrusel');
   schedule();
 }
 toggle.onclick=()=>setPaused(!paused);
 for(const btn of all('[data-move]'))btn.onclick=()=>move(Number(btn.dataset.move));
 logos.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
 logos.onfocus=logos.onblur=schedule;
 rail.onpointerenter=e=>{hover=e.pointerType==='mouse';schedule()};
 rail.onpointerleave=()=>{hover=false;schedule()};
 rail.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   rail.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,from:position};tween=null;schedule();
 };
 rail.onpointermove=e=>{if(drag?.id===e.pointerId)draw(drag.from+(drag.x-e.clientX)/step)};
 rail.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;schedule()}};
 new ResizeObserver(measure).observe(rail);
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()}).observe(rail);
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',e=>setPaused(e.matches));
 measure();setPaused(paused);
}
// A tiny upward pitch envelope. Audio never gates the WhatsApp link.
one('.quick').addEventListener('click',()=>{
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 try{
  const ctx=new Audio(), tone=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime;
  tone.frequency.setValueAtTime(390,t);
  tone.frequency.exponentialRampToValueAtTime(960,t+.075);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.085,t+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.145);
  tone.connect(gain).connect(ctx.destination);
  tone.onended=()=>ctx.close();
  ctx.resume().catch(()=>ctx.close());
  tone.start(t);tone.stop(t+.15);
 }catch{}
});
const goals=all('[data-goal]');
const form=one('#brief');
const phones=all('[data-wa]');
function setGoal(btn,focus=false){
 for(const b of goals)b.setAttribute('aria-pressed',String(b===btn));
 for(const a of all('.spot article'))a.hidden=!btn||!a.classList.contains(btn.dataset.goal);
 const label=btn?one('.goal-label',btn).textContent:'';
 const message=body.matches('.technology')?'Hola, Power Digital. Me gustaría coordinar un diagnóstico tecnológico.':label?'Hola, Power Digital. Mi objetivo es '+label.toLowerCase()+'. ¿Podemos conversar?':'Hola, Power Digital. Me gustaría conversar sobre mi marca.';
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
 prev?.focus({preventScroll:true});prev?.scrollIntoView({block:'center'});
});
setGoal(one('[data-goal][aria-pressed=true]'));
// Keep the floating shortcut off the form and interactive rows on narrow screens.
const quick=one('.quick');
const zones=all('.partner-paths,.triage,.scope-ti,.sheets,.goals,.spot,#enfoque,.controls,.artnav,.growth h2,.journey,.quiz,.packs,.needs,.faq,.browse,.compare,.selection,.closing,.monthly');
function clearance(){
 const bubble={left:quick.offsetLeft,top:quick.offsetTop,bottom:quick.offsetTop+quick.offsetHeight};
 quick.classList.toggle('clearance',zones.some(el=>{
  const r=el.getBoundingClientRect();
  return r.height>0&&r.right+3>bubble.left&&r.bottom+6>bubble.top&&r.top-6<bubble.bottom;
 }));
}
addEventListener('resize',clearance);
new ResizeObserver(clearance).observe(document.body);
const links=all('nav a');
function highlight(){
 clearance();
 let id=body.matches('.catalog')?'servicios':'inicio';
 for(const section of ['proyectos','servicios','tecnologia','nosotros','contacto']){
  if(document.getElementById(section)?.getBoundingClientRect().top<innerHeight*.39)id=section;
 }
 links.forEach(a=>{
  if(body.matches('.technology')||id==='tecnologia'?a.pathname==='/consultoria-ti/':a.hash==='#'+id)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 });
}
function route(){
 const hash=location.hash;
 const area=document.getElementById(hash.slice(1));
 if(area?.matches('.triage details')){
  area.open=true;
  area.scrollIntoView({behavior:'instant'});
 }
 if(/^#(catalogo|servicios-catalogo)(\/|$)/.test(hash)||(!hash&&new URLSearchParams(location.search).get('route')==='servicios')){
   setGoal(goals.find(b=>b.dataset.goal===hash.split('/')[1]));
   location.replace(body.matches('.home,.portable')?'#objetivos':'#servicios');
 }
 highlight();
}
addEventListener('hashchange',route);
addEventListener('scroll',highlight,{passive:true});
route();
const submitButton=one('[type=submit]',form);
const feedback=one('#status');
const direct=!form.dataset.worker;
let submitting=false;
const resetSubmission=()=>{
  submitting=false;
  form.removeAttribute('aria-busy');
  submitButton.disabled=false;
  feedback.textContent='';
};
if(direct)form.onsubmit=e=>{
 if(submitting){e.preventDefault();return;}
 if(!navigator.onLine){
   e.preventDefault();
   feedback.textContent='Revisa tu conexión y vuelve a intentarlo. Tu mensaje sigue aquí.';
   feedback.focus();
   return;
 }
 const data=new FormData(form);
 if(data.get('email_address_check')||!data.get('PD_NOMBRE').trim()||!data.get('PD_CONSULTA').trim()){
   e.preventDefault();
   one('#status').textContent='Completa tu nombre y cuéntanos tu idea.';
   return;
 }
 submitting=true;
 form.setAttribute('aria-busy','true');
 feedback.textContent='Enviando tu consulta…';
 one('[type=submit]',form).disabled=true;
};
if(direct){
 addEventListener('pageshow',resetSubmission);
 addEventListener('offline',()=>{
  if(submitting){
   resetSubmission();
   feedback.textContent='Se perdió la conexión. Revisa si recibiste confirmación antes de intentarlo de nuevo.';
  }
 });
}
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('inview');observer.unobserve(e.target)}
 }),{threshold:.08});
 all('.section-head,.founder figure,.connect>div,.explore').forEach(el=>observer.observe(el));
}



// La selección solo se copia al pulsar el enlace de consulta. Se conserva el texto del visitante.
for(const link of all('[data-ti]')){
 link.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const area=form.elements.PD_CONSULTA;
  const subject='Me interesa '+link.dataset.ti+'. ';
  if(!area.value.trim()||area.value===area.dataset.suggestion){
   area.value=subject;
   area.dataset.suggestion=subject;
  }
  one('input[name=PD_NOMBRE]',form).focus({preventScroll:true});
 });
}

// Solo señales locales enumeradas. Nunca reenviar respuestas, mensajes, URL ni datos de contacto.
function signal(event,item){
 document.dispatchEvent(new CustomEvent('power:journey',{detail:item?{event,item}:{event}}));
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a?.matches('[data-wa],.quick'))signal('whatsapp_click');
 if(a?.getAttribute('href')==='/agenda/')signal('booking_start');
});
