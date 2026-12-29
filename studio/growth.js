(()=>{
 const plans=all('.plans .choices button');
 const labels=plans.map(b=>one('span',b).firstChild.textContent);
 const activate=button=>{
  const group=button.closest('[data-browse]');
  for(const b of all('.choices button',group)){
   b.setAttribute('aria-pressed',String(b===button));
   document.getElementById(b.getAttribute('aria-controls')).hidden=b!==button;
  }
 };
 for(const b of all('.choices button')){
  b.onclick=()=>{
   activate(b);
   const i=plans.indexOf(b);
   if(i>=0)signal('plan_view',labels[i]);
   else signal('solution_select',b.textContent);
  };
 }
 function diagnosis(){
  const quiz=one('.quiz'),question=one('#question'),answers=one('#answers'),advice=one('#advice');
  function navigate(){
   const hash=location.hash.slice(1);
   const i=labels.findIndex(name=>name.toLowerCase().split(' ')[0]===hash);
   if(i>=0){
    activate(plans[i]);
    one('#planes').scrollIntoView();
    signal('plan_view',labels[i]);
   }
   if(hash==='comparar')one('.compare').open=true;
   if(hash==='diagnostico'){
    quiz.scrollIntoView();
    one('div:not([hidden]) > h2',quiz).focus({preventScroll:true});
   }
  }
  addEventListener('hashchange',navigate);
  all('a[href="#diagnostico"]').forEach(a=>a.onclick=()=>{if(location.hash===a.hash)navigate()});
  navigate();
  const prompts=[
   [one('h2',question).innerHTML,answers.innerHTML],
   ['¿Qué tipo de marca tienes?',['Marca personal','Empresa o equipo']],
   ['¿Qué tienes en marcha?',['Una idea por desarrollar','Identidad y perfiles','Contenido frecuente','Campañas y seguimiento']],
   ['¿Qué priorizas en los próximos 90 días?',['Definir mi propuesta','Publicar con constancia','Generar consultas','Delegar la operación']]
  ];
  const focusAreas=[
   ['dar forma a tu idea','Identifica el problema que resuelves y para quién.','Descubrimiento de propósito'],
   ['posicionarte','Haz visible tu experiencia con casos de tu trabajo.','Estrategia de posicionamiento de autoridad'],
   ['crear contenido','Convierte tus preguntas frecuentes en una serie de videos.','8 guiones estratégicos'],
   ['atraer clientes','Revisa el camino que va de tu publicación a la primera cita.','Landing comercial'],
   ['recuperar tiempo','Automatiza la bienvenida y el seguimiento de las consultas.','Automation'],
   ['delegar tu marketing','Define qué decisiones quieres conservar y qué puede ejecutar tu equipo.','Strategy']
  ];
  const resources=['estás dando forma a la idea','ya tienes identidad y perfiles','ya publicas con frecuencia','ya haces campañas y seguimiento'];
  const goals=['definir tu propuesta','publicar con constancia','generar consultas','delegar la operación'];
  const responses=[];
  function recommend(){
   const [need,type,base,target]=responses;
   const [priority,action,complement]=focusAreas[need];
   const identity=base===0||target===0;
   const automation=need===4&&!identity;
   const plan=target===3||need===5?3:target===2?2:base===1?0:1;
   const name=identity?'Pack Identidad Power':labels[plan];
   const title=one('h2',advice);
   title.textContent='Tu punto de partida ';
   const em=document.createElement('em');
   em.textContent=automation?'Automation':name;
   title.append(em);
   const [diagnosis,opportunity]=all('p',advice);
   diagnosis.textContent=`En tu ${type?'empresa':'marca personal'} ${resources[base]} y buscas ${priority}. Tu prioridad en 90 días es ${goals[target]}.`;
   const nextSteps=[
    'Empieza con cuatro piezas al mes y elige si quieres grabarte.',
    'Planifiquemos ocho piezas al mes para dos redes y revisemos su rendimiento.',
    'Conectemos tus redes y tu web con un CRM para dar seguimiento a cada consulta.',
    'Organicemos 16 publicaciones al mes y revisemos cada semana qué funciona.'
   ];
   opportunity.textContent=action+' '+(automation?'Empieza por la tarea manual que más repites cada semana.':identity?'Demos forma a tu identidad visual, tus dos perfiles y tu primer post.':nextSteps[plan]);
   const suggested=automation?'Mantenimiento de CRM y secuencia de correos':complement;
   one('strong',advice).textContent='Para complementar · '+suggested;
   one('[data-draft]',advice).dataset.draft=`${em.textContent}. Mi prioridad es ${goals[target]}`;
   const link=one('.textlink',advice);
   link.href=automation?link.dataset.automation:identity?'#identidad':'#planes';
   link.onclick=()=>{
    if(!automation&&!identity)activate(plans[plan]);
   };
   if(!automation&&!identity)activate(plans[plan]);
   signal('diagnostic_complete');
   signal(automation||identity?'solution_recommended':'plan_recommended',em.textContent);
  }
  function render(){
   const i=responses.length,done=i===prompts.length;
   one('#step').textContent=done?'Tu diagnóstico':`Pregunta ${i+1} de 4`;
   one('#previous').hidden=i===0;
   question.hidden=done;
   advice.hidden=!done;
   if(done)recommend();
   else{
    // Only static markup from the first question is reused here.
    one('h2',question).innerHTML=prompts[i][0];
    if(!i)answers.innerHTML=prompts[0][1];
    else answers.replaceChildren(...prompts[i][1].map(text=>{
     const b=document.createElement('button');
     b.textContent=text;
     b.append(one('.plans .i-arrow').cloneNode(true));
     return b;
    }));
   }
   one('h2',done?advice:question).focus({preventScroll:true});
   quiz.scrollIntoView();
  }
  answers.onclick=e=>{
   const i=all('button',answers).indexOf(e.target.closest('button'));
   if(i<0)return;
   if(!responses.length)signal('diagnostic_start');
   responses.push(i);
   render();
  };
  one('#previous').onclick=()=>{responses.pop();render()};
  one('#again').onclick=()=>{responses.length=0;render()};
 }
 if(one('.quiz'))diagnosis();
 const pick=one('.selection'),area=one('#brief textarea');
 const selected=()=>all('input:checked',pick);
 if(pick){
  const bar=one('aside',pick);
  function reveal(){
   if(location.hash==='#automation'){
    const target=one('#automation');
    target.open=true;
    target.scrollIntoView();
   }
  }
  addEventListener('hashchange',reveal);
  reveal();
  function refresh(){
   const count=selected().length;
   bar.hidden=!count;
   one('strong',bar).textContent=count===1?'1 opción elegida':count+' opciones elegidas';
  }
  pick.onchange=e=>{
   one('.limit',bar)?.remove();
   refresh();
   if(e.target.checked)signal('solution_select',one('summary',e.target.closest('details')).textContent.trim());
  };
  one('#clear').onclick=()=>{
   const first=selected()[0];
   first?.closest('details').querySelector('summary').focus();
   selected().forEach(input=>input.checked=false);
   refresh();
  };
  refresh();
 }
 for(const b of all('[data-draft]')){
  b.onclick=()=>{
   const items=b.dataset.draft||selected().map(input=>input.value).join(', ');
   const line='Me interesa '+items+'.';
   const draft=area.value.includes(line)?area.value:[area.value,line].filter(Boolean).join('\n');
   if(draft.length>area.maxLength){
    let note=one('.limit',b.parentElement);
    if(!note){
     note=document.createElement('span');
     note.setAttribute('role','alert');
     note.className='limit';
     b.after(note);
    }
    note.textContent='El mensaje admite 500 caracteres. Reduce la selección o acorta tu consulta.';
    return;
   }
   one('.limit',b.parentElement)?.remove();
   area.value=draft;
   area.dispatchEvent(new Event('input',{bubbles:true}));
   signal('proposal_start');
   area.focus({preventScroll:true});
   area.scrollIntoView({block:'center'});
  };
 }
 const stages=all('.journey li');
 if(stages.length&&'IntersectionObserver' in window&&!reduce.matches){
  one('.journey').classList.add('animate');
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.add('lit');
    observer.unobserve(entry.target);
   }
  },{threshold:.25});
  stages.forEach(stage=>observer.observe(stage));
 }
})();

// A pleated titanium loop. Draw once in depth order, animate the finished layer.
(()=>{
 const canvas=one('#ribbon');
 if(!canvas)return;
 const ctx=canvas.getContext('2d'),motion=one('#motion');
 if(!ctx){motion.hidden=true;return}
 const {sin,cos,PI}=Math;
 const faces=[];
 const count=152;
 for(let i=0;i<count;i++){
  const t=i*2*PI/count;
  const angle=1.5*t+.28;
  const point=(u,v)=>{
   const radius=283+u*cos(angle)-v*sin(angle)+30*cos(3*t);
   const z=u*sin(angle)+v*cos(angle)+100*sin(2*t-.6);
   const x=radius*cos(t),y=radius*sin(t);
   const d=y*.57+z*.82;
   const scale=1500/(1500-d);
   return [480+x*scale,475+(.82*y-.57*z)*scale,d];
  };
  const center=point(0,0);
  faces.push({z:center[2],t,pts:[point(-147,-58),point(147,-58),point(147,58),point(-147,58)]});
 }
 ctx.lineJoin='round';
 for(const {t,z,pts} of faces.sort((a,b)=>a.z-b.z)){
  const [a,b,c,d]=pts;
  const light=.5+.5*sin(t*4+.6);
  const peak=.18+.64*light;
  const gradient=ctx.createLinearGradient(a[0],a[1],c[0],c[1]);
  const depth=Math.round(32+Math.max(0,z)*.24);
  for(const [pos,color] of [[0,'#bbddff'],[.05,'#3854f8'],[peak-.10,'#101681'],[peak,'#6486ff'],[peak+.03,'#defaff'],[peak+.08,'#334bff'],[.97,'#040949'],[1,'#82bfff']])gradient.addColorStop(pos,color);
  ctx.beginPath();
  for(const [x,y] of pts)ctx.lineTo(x,y);
  ctx.closePath();
  ctx.fillStyle=gradient;ctx.fill();
  ctx.fillStyle=`rgba(1,4,32,${.63-depth/220})`;ctx.fill();
  ctx.strokeStyle=`rgba(${80+depth},${114+depth},255,${.43+.53*light})`;
  ctx.lineWidth=1.9;ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(...a.slice(0,2));ctx.lineTo(...b.slice(0,2));ctx.lineTo(...c.slice(0,2));
  ctx.strokeStyle=gradient;ctx.lineWidth=3.4;ctx.stroke();
 }
 function pause(state){
  canvas.classList.toggle('paused',state);
  motion.classList.toggle('stopped',state);
  motion.setAttribute('aria-label',state?'Animar escultura':'Pausar animación');
 }
 motion.onclick=()=>pause(!canvas.classList.contains('paused'));
 reduce.addEventListener('change',()=>pause(reduce.matches));
 pause(reduce.matches);
})();
