(()=>{
 const tabs=all('[data-need]'), plans=all('[data-plan]');
 const selectPlan=plan=>{
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.need===plan.dataset.group));
  for(const b of plans){
   b.hidden=b.dataset.group!==plan.dataset.group;
   b.setAttribute('aria-pressed',String(b===plan));
   document.getElementById(b.dataset.slug).hidden=b!==plan;
  }
 };
 for(const b of plans)b.onclick=()=>{selectPlan(b);signal('plan_view',b.dataset.plan)};
 for(const tab of tabs)tab.onclick=()=>selectPlan(plans.find(b=>b.dataset.group===tab.dataset.need));
 if(plans.length)selectPlan(plans.find(b=>b.getAttribute('aria-pressed')==='true'));
 const compare=one('#comparar');
 if(compare){
  const selectors=all('select',compare);
  function refreshComparison(changed){
   if(selectors[0].value===selectors[1].value){
    const other=selectors.find(s=>s!==changed);
    other.value=changed.dataset.previous;
   }
   for(const s of selectors)s.dataset.previous=s.value;
   for(const row of all('.compare-row',compare)){
    const entries=all('[data-value]',row);
    entries.forEach(e=>e.hidden=true);
    for(const s of selectors){
     const cell=entries.find(e=>e.dataset.value===s.value);
     cell.hidden=false;
     row.append(cell);
    }
   }
   compare.classList.add('interactive');
  }
  selectors.forEach(s=>s.onchange=()=>refreshComparison(s));
  refreshComparison();
 }
 const cases=all('.cases .choices button');
 for(const button of cases)button.onclick=()=>{
  for(const b of cases){
   b.setAttribute('aria-pressed',String(b===button));
   document.getElementById(b.getAttribute('aria-controls')).hidden=b!==button;
  }
  signal('solution_select',button.textContent);
 };
 function openProduct(){
  const hash=location.hash.slice(1);
  if(!hash||!plans.length)return;
  const plan=plans.find(b=>b.dataset.slug===hash||b.dataset.alias.split(' ').includes(hash));
  const pack=all('.packs article').find(a=>a.id===hash);
  if(plan){selectPlan(plan);one('.needs').scrollIntoView();signal('plan_view',plan.dataset.plan)}
  if(pack){one('details',pack).open=true;pack.scrollIntoView({block:'center'})}
  if(hash==='comparar'){compare.open=true;compare.scrollIntoView()}
 }
 addEventListener('hashchange',openProduct);
 for(const a of all('a[href^="#"]'))a.addEventListener('click',event=>{
  if(location.hash===a.hash&&all('[data-product]').some(p=>p.id===a.hash.slice(1))){
   event.preventDefault();openProduct();
  }
 });
 openProduct();
 const pick=one('.selection'),area=one('#brief textarea');
 const selected=()=>all('input:checked',pick);
 if(pick){
  const bar=one('aside',pick);
  const filter=one('#filter'),groups=all('details',pick);
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function search(){
   const q=normalize(filter.value.trim());
   let total=0;
   for(const group of groups){
    const labels=all('.options label',group);
    let count=0;
    for(const label of labels){
     label.hidden=!normalize(one('summary',group).textContent+' '+label.textContent).includes(q);
     if(!label.hidden)count++;
    }
    total+=count;
    group.hidden=count===0;
    group.open=false;
    if(q)group.removeAttribute('name');else group.setAttribute('name','single');
    if(q&&count)group.open=true;
   }
   one('#found').textContent=!q?'':total?total+(total===1?' servicio':' servicios'):'Prueba con otro término o cuéntanos qué necesitas.';
  }
  filter.oninput=search;
  function reveal(){
   const hash=location.hash.slice(1);
   const target=groups.find(g=>g.id===hash);
   if(target||hash==='extras'||hash==='puntuales'){
    filter.value='';search();
    if(target)target.open=true;
    (target||one('#puntuales')).scrollIntoView();
   }
  }
  for(const link of all('a[href^="#"]'))link.addEventListener('click',()=>{if(location.hash===link.hash)reveal()});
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
   filter.value='';search();
   if(first)first.closest('details').open=true;
   first?.closest('details').querySelector('summary').focus();
   selected().forEach(input=>input.checked=false);
   refresh();
  };
  refresh();
 }
 for(const b of all('[data-draft]')){
  b.onclick=()=>{
   const items=b.dataset.draft||selected().map(input=>input.value).join(', ');
   const line=(pick&&selected().length>1?'Me interesan ':'Me interesa ')+items+'.';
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
