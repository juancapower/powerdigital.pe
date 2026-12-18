(()=>{
  const root=document.querySelector('#pd-book');
  if(!root)return;
  const one=selector=>root.querySelector(selector);
  const form=one('form'),open=one('#open-sheet'),submit=one('[type=submit]'),fields=form.elements;
  const status=one('[role=status]'),copy=one('#sheet-copy');
  let busy=false,done=false,widget,token='',id,receiptUrl;
  const note=(text,focus=false)=>{status.textContent=text;if(focus)status.focus();};
  const unavailable=()=>note('No se pudo verificar el envío. Puedes descargar el formato y escribir a info@powerdigital.pe.');
  function refresh(){
    token='';submit.disabled=true;
    if(widget!=null&&!done)window.turnstile.reset(widget);
  }
  function validateFields(){
    fields.guardian.required=fields.minor.checked;
    fields.guardian.parentElement.hidden=!fields.minor.checked;
    if(!fields.minor.checked)fields.guardian.value='';
    if(fields.documentType.value==='DNI'){
      fields.documentNumber.pattern='[0-9]{8}';
      fields.documentNumber.inputMode='numeric';
      fields.documentNumber.title='El DNI debe tener ocho dígitos.';
    }else{
      fields.documentNumber.removeAttribute('pattern');
      fields.documentNumber.inputMode='text';
      fields.documentNumber.title='';
    }
  }
  fields.minor.onchange=fields.documentType.onchange=validateFields;
  open.disabled=false;
  open.onclick=()=>{
    open.hidden=true;form.hidden=false;
    validateFields();fields.namedItem('name').focus();
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onerror=unavailable;
    script.onload=()=>{
      try{
        widget=window.turnstile.render('#book-verify',{
          sitekey:root.dataset.sitekey,action:'pd_book',language:'es',size:'flexible',
          callback:value=>{token=value;if(!busy&&!done)submit.disabled=false;},
          'expired-callback':()=>{if(!busy&&!done)refresh();},
          'error-callback':()=>{token='';submit.disabled=true;if(!busy&&!done)unavailable();return true;}
        });
      }catch{unavailable();}
    };
    document.head.append(script);
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||done||!token||submit.disabled)return;
    busy=true;submit.disabled=true;form.setAttribute('aria-busy','true');
    id??=crypto.randomUUID();
    const data=Object.fromEntries(new FormData(form));
    const parts=[...form.querySelectorAll('fieldset')];
    parts.forEach(group=>group.disabled=true);
    note('Estamos registrando tu solicitud…');
    try{
      const response=await fetch(root.dataset.bookWorker+'/v1/complaints',{
        method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
        signal:AbortSignal.timeout(25000),headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data,minor:fields.minor.checked,requestId:id,token})
      });
      if(response.status===409){
        note('Esta referencia ya tiene una hoja con otros datos. No generamos otra. Escribe a info@powerdigital.pe para recuperar tu constancia.',true);
        return;
      }
      if(response.status===400||response.status===413){
        note('Revisa el documento, el teléfono y la extensión de tu solicitud antes de volver a enviarla.',true);
        return;
      }
      if(response.status===429){note('Espera un minuto antes de reintentar con los mismos datos.',true);return;}
      const result=await response.json();
      if(!response.ok||result.ok!==true||!/^PD-WEB-[0-9]{8,}$/.test(result.number)||
         typeof result.receipt!=='string'||!result.receipt.includes(result.number))throw Error('UNCONFIRMED');
      done=true;form.hidden=true;form.reset();
      one('pre').textContent=result.receipt;
      const link=one('a[download]');
      receiptUrl=URL.createObjectURL(new Blob(['\ufeff',result.receipt],{type:'text/plain;charset=utf-8'}));
      link.href=receiptUrl;link.download=result.number+'.txt';
      one('#sheet-copy button').onclick=()=>window.print();
      copy.hidden=false;
      note('Solicitud registrada · '+result.number+'. '+(result.copy==='accepted'?
        'Se solicitó el envío de una copia por correo.':'La copia por correo está pendiente.')+' Descarga tu constancia ahora.',true);
    }catch{
      note('No pudimos confirmar el registro. Sin recargar la página, reintenta con los mismos datos para recuperar tu hoja. También puedes escribir a info@powerdigital.pe.',true);
    }finally{
      busy=false;form.removeAttribute('aria-busy');
      if(!done){parts.forEach(group=>group.disabled=false);refresh();}
    }
  };
  addEventListener('pagehide',event=>{if(receiptUrl&&!event.persisted)URL.revokeObjectURL(receiptUrl);});
})();
