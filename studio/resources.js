(()=>{
  'use strict';
  const one=s=>document.querySelector(s);
  const menu=one('.hamb'), nav=one('#nav');
  function expand(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('show',open)}
  menu.onclick=()=>expand(!nav.classList.contains('show'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){expand(false);menu.focus()}});

  const quick=one('.quick'),zones=document.querySelectorAll('.details,.next,.legal-links');
  function clearLinks(){
    const x=quick.offsetLeft,y=quick.offsetTop;
    quick.classList.toggle('clearance',Array.from(zones).some(el=>{
      const r=el.getBoundingClientRect();
      return r.right>x-4&&r.top<y+quick.offsetHeight+6&&r.bottom>y-6;
    }));
  }
  addEventListener('scroll',clearLinks,{passive:true});
  addEventListener('resize',clearLinks);
  new ResizeObserver(clearLinks).observe(document.body);
  const logo=one('footer .brand img');
  const fallback=()=>{logo.hidden=true;logo.nextElementSibling.hidden=false};
  logo.addEventListener('error',fallback);
  if(logo.complete&&!logo.naturalWidth)fallback();

  // Los enlaces siguen funcionando sin JS. Solo contar la transferencia completa del PDF.
  const downloads=new Set();
  async function download(e){
    const link=e.currentTarget;
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!window.fetch||!URL.createObjectURL)return;
    e.preventDefault();
    const id=link.dataset.pdf;
    if(downloads.has(id))return;
    downloads.add(id);
    const note=document.getElementById(id).querySelector('.download-status');
    note.textContent='Preparando tu PDF…';
    try{
      const response=await fetch(link.href,{referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(18000)});
      if(!response.ok)throw Error();
      const blob=await response.blob();
      if(await blob.slice(0,5).text()!=='%PDF-')throw Error();
      const save=document.createElement('a');
      save.href=URL.createObjectURL(blob); save.download=link.download;
      document.body.append(save);save.click();save.remove();
      setTimeout(()=>URL.revokeObjectURL(save.href),60000);
      note.textContent='PDF listo. Revisa las descargas de tu navegador.';
      document.dispatchEvent(new CustomEvent('power:journey',{detail:{event:'resource_download',item:id}}));
    }catch{
      note.textContent='Abriendo el enlace directo…';
      const fallback=document.createElement('a');
      fallback.download=link.download;fallback.href=link.href;fallback.click();
    }finally{downloads.delete(id)}
  }
  document.querySelectorAll('[data-pdf],#direct-pdf').forEach(a=>a.onclick=download);
  const dialog=one('#mail'),form=dialog.querySelector('form'),email=one('#resource-email');
  const button=form.querySelector('button'),status=one('.delivery'),direct=one('#direct-pdf');
  let widget,token='',busy=false,resource,loader,session=0;
  function verify(){
    if(!dialog.open||form.hidden)return;
    const round=session;
    const fail=()=>{
      if(session!==round)return true;
      token='';button.disabled=true;status.textContent='No pudimos verificar el envío. Puedes descargar el PDF directamente.';return true;
    };
    widget=window.turnstile.render('#challenge',{sitekey:form.dataset.sitekey,action:'pd_resource',language:'es',
      size:one('#challenge').clientWidth<300?'compact':'flexible',
      callback:t=>{if(session===round){token=t;button.disabled=busy}},
      'error-callback':fail,'expired-callback':()=>{if(session===round){token='';button.disabled=true;window.turnstile.reset(widget)}}});
  }
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    session++;token='';form.reset();busy=false;
    if(widget!=null)window.turnstile.remove(widget);
    widget=null;
  };
  for(const trigger of document.querySelectorAll('[data-send]')){
    if(!dialog.showModal||!crypto.randomUUID)continue;
    trigger.hidden=false;
    trigger.onclick=()=>{
      const article=trigger.closest('article'),pdf=article.querySelector('[data-pdf]');
      resource=trigger.dataset.send;
      one('#guide-title').textContent=article.querySelector('h2').textContent;
      direct.href=pdf.href;direct.download=pdf.download;direct.dataset.pdf=resource;
      form.hidden=false;button.disabled=true;status.textContent='';
      dialog.showModal();email.focus();
      if(window.turnstile)return verify();
      if(loader)return;
      loader=document.createElement('script');
      loader.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      loader.onload=verify;
      loader.onerror=()=>{loader=null;status.textContent='Verificación no disponible. Usa la descarga directa.'};
      document.head.append(loader);
    };
  }
  async function post(path,data){
    const res=await fetch(form.dataset.worker+'/v1/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(20000)});
    return (await res.json()).status;
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!token||busy||!form.reportValidity())return;
    const round=session;
    busy=true;button.disabled=true;status.textContent='Enviando tu guía…';
    const requestId=crypto.randomUUID(),proof=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
    let state;
    try{state=await post('resources',{requestId,proof,email:email.value.trim(),resource,token,website:'',version:'pd-recursos-v1',consent:true})}
    catch{state='pending'}
    if(state==='pending'||state==='unavailable'){
      try{state=await post('status',{requestId,proof})}catch{state='review'}
    }
    if(round!==session)return;
    busy=false;token='';
    if(state==='received'){
      form.hidden=true;form.reset();
      status.textContent='¡Tu guía está en camino! Revisa tu bandeja de entrada y la carpeta de spam.';
    }else if(['invalid','verification','retry','limited'].includes(state)){
      status.textContent=state==='limited'?'Alcanzaste el límite de envíos. Puedes descargar el PDF ahora.':'Revisa tu correo y vuelve a intentarlo o descarga el PDF ahora.';
      window.turnstile.reset(widget);
    }else{
      form.hidden=true;status.textContent='No pudimos confirmar el envío. Revisa tu bandeja o descarga el PDF ahora.';
    }
    status.focus();
  };
})();
