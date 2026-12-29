;(function(){
 const quiz=document.querySelector('.quiz');
 if(!quiz)return;
 const find=selector=>quiz.querySelector(selector);
 const {questions,products}=JSON.parse(find('.flow').content.textContent);
 const question=find('#question'),answers=find('#answers'),result=find('#advice');
 const title=find('#question h2'),intro=title.cloneNode(true),arrow=find('#answers svg');
 const previous=find('#previous'),step=find('#step');
 const path=[];

 function focusStep(){
  const heading=result.hidden?title:find('#advice h2');
  heading.focus({preventScroll:true});
  quiz.scrollIntoView({block:'start'});
 }
 function recommend(id){
  const product=products[id];
  const need=path.at(-1).label;
  step.textContent='Tu diagnóstico';
  find('#advice em').textContent=product.name;
  find('.need').textContent='Tu prioridad · '+need;
  find('.reason').textContent=product.why;
  find('#advice ul').replaceChildren(...product.scope.map(text=>{
   const line=document.createElement('li');
   line.textContent=text;
   return line;
  }));
  const note=find('.alternative');
  note.hidden=!product.alternative;
  if(product.alternative){
   const [condition,option]=product.alternative;
   const alternative=products[option];
   const link=document.createElement('a');
   link.textContent=alternative.name;
   link.href=alternative.href;
   note.replaceChildren(condition+', explora ',link,'.');
  }
  find('#advice .textlink').href=product.href;
  find('#advice [data-draft]').dataset.draft=product.name+'. Mi prioridad es '+need.charAt(0).toLowerCase()+need.slice(1);
  signal('diagnostic_complete');
  signal(id.startsWith('PM')?'plan_recommended':'solution_recommended',product.name);
 }
 function render(){
  const key=path.at(-1)?.next||'start';
  const node=questions[key];
  question.hidden=!node;
  result.hidden=!!node;
  previous.hidden=!path.length;
  if(node){
   step.textContent='Pregunta '+(path.length+1)+' de 3';
   if(path.length)title.textContent=node.title;
   else title.replaceChildren(...intro.cloneNode(true).childNodes);
   answers.replaceChildren(...node.options.map(([label,next])=>{
    const button=document.createElement('button');
    button.dataset.next=next;
    button.append(label,arrow.cloneNode(true));
    return button;
   }));
  }else recommend(key);
  focusStep();
 }

 answers.addEventListener('click',event=>{
  const button=event.target.closest('button[data-next]');
  if(!button||question.hidden)return;
  if(!path.length)signal('diagnostic_start');
  path.push({next:button.dataset.next,label:button.textContent.trim()});
  render();
 });
 previous.addEventListener('click',()=>{path.pop();render()});
 find('#again').addEventListener('click',()=>{path.length=0;render()});
 const navigate=()=>{if(location.hash==='#diagnostico')focusStep()};
 window.addEventListener('hashchange',navigate);
 for(const link of document.querySelectorAll('a[href="#diagnostico"]')){
  link.addEventListener('click',event=>{
   if(location.hash===link.hash&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey){
    event.preventDefault();
    focusStep();
   }
  });
 }
 navigate();
})();
