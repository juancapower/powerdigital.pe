// Solo se incluye en páginas de consulta con servicio configurado.
(()=>{
  const form=document.querySelector('#brief[data-worker]');
  if(!form)return;
  const one=selector=>form.querySelector(selector);
  const status=one('#status'),button=one('button[type=submit]');
  const topic=()=>document.querySelector('[data-goal][aria-pressed=true]')?.dataset.goal||form.dataset.topic;
  let token='',widget,busy=false,previous,done=false,pending=false;
  const note=(text,focus=false)=>{status.textContent=text;if(focus)status.focus();};
  const recover=()=>{
    token='';button.disabled=true;
    if(widget!=null)window.turnstile.reset(widget);
  };
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onerror=()=>note('No se pudo abrir la verificación. Recarga la página o usa el correo o WhatsApp.');
  script.onload=()=>{
    widget=window.turnstile.render('#pd-check',{sitekey:form.dataset.sitekey,action:'pd_contact',language:'es',size:one('#pd-check').clientWidth<300?'compact':'flexible',
      callback:t=>{token=t;if(!busy&&!done)button.disabled=false;},
      'expired-callback':()=>{if(!busy&&!done)recover();},
      'error-callback':()=>{token='';button.disabled=true;note('No se pudo verificar el envío. Usa el correo o WhatsApp.');return true;}
    });
  };
  document.head.append(script);
  const post=async(path,data,ms)=>{
    const response=await fetch(form.dataset.worker+'/v1/'+path,{method:'POST',body:JSON.stringify(data),
      headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(ms)});
    const result=await response.json();
    if(!response.ok&&response.status>=500)throw Error();
    return result;
  };
  const ids=()=>({requestId:crypto.randomUUID(),proof:Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')});
  form.onsubmit=async e=>{
    e.preventDefault();
    if(busy||done||!token)return;
    if(!navigator.onLine)return note('Revisa tu conexión y vuelve a intentarlo. Tu mensaje sigue aquí.',true);
    const data=new FormData(form);
    const payload={name:data.get('PD_NOMBRE').trim(),message:data.get('PD_CONSULTA').trim(),email:data.get('EMAIL').trim(),
      consent:data.get('PD_RESPUESTA')==='1',website:data.get('email_address_check'),version:form.dataset.version,
      topic:topic(),path:form.dataset.source};
    if(!payload.name||payload.message.length>form.elements.PD_CONSULTA.maxLength||!payload.message||payload.website||!payload.consent)return note('Revisa los campos y la autorización.',true);
    if(document.body.classList.contains('technology'))payload.message='Diagnóstico TI · '+payload.message;
    const signature=JSON.stringify(payload);
    if(!previous||(!pending&&previous.signature!==signature))previous={...ids(),signature};
    const {requestId,proof}=previous;
    button.disabled=true;busy=true;form.setAttribute('aria-busy','true');
    const inputs=[...form.querySelectorAll('input,textarea')];
    inputs.forEach(i=>i.disabled=true);
    note(pending?'Comprobando tu consulta…':'Enviando tu consulta…');
    let result;
    try{
      if(pending)result=await post('status',{requestId,proof},6000);
      else result=await post('leads',{requestId,proof,...payload,token},20000);
    }catch{
      try{result=await post('status',{requestId,proof},6000);}catch{result={status:'pending'};}
    }
    busy=false;form.removeAttribute('aria-busy');
    inputs.forEach(i=>i.disabled=false);
    if(result.status==='received' && result.requestId===requestId){
      done=true;button.textContent='Consulta recibida';form.reset();
      one('#pd-check').hidden=true;
      inputs.forEach(i=>i.disabled=true);
      note('Gracias por contarnos tu idea. Recibimos tu consulta y te responderemos por correo.',true);
      return;
    }
    pending=['pending','review','conflict'].includes(result.status);
    if(pending){
      button.textContent='Verificar recepción';
      note('Todavía no podemos confirmar la recepción. Verifica el estado antes de volver a enviar. Referencia '+requestId+'.',true);
      button.disabled=false;
      return;
    }
    button.textContent='Volver a intentar';
    note(({verification:'Repite la verificación para continuar.',limited:'Espera un minuto e inténtalo otra vez.',
      invalid:'Revisa tu nombre, correo y mensaje antes de reintentar.'})[result.status]||
      'No hemos podido confirmar tu consulta. Conservamos lo escrito en esta página. Vuelve a intentarlo o usa WhatsApp.',true);
    recover();
  };
})();
