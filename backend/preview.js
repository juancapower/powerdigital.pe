// La prueba proporciona el enlace a SQLite en memoria. No hay transporte de red.
const form=document.querySelector('form');
const statusLine=document.querySelector('[role=status]');
const submit=form.querySelector('button');
const fields=form.elements;
if(typeof window.simulateBook==='function'){
  document.querySelector('#provider').textContent=window.testProvider;
  for(const group of form.querySelectorAll('fieldset'))group.disabled=false;
  submit.disabled=false;
  const id=crypto.randomUUID();
  fields.minor.onchange=()=>{
    fields.guardian.required=fields.minor.checked;
    fields.guardian.parentElement.hidden=!fields.minor.checked;
    if(!fields.minor.checked)fields.guardian.value='';
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    if(submit.disabled)return;
    submit.disabled=true;
    const data=Object.fromEntries(new FormData(form));
    try{
      if(!data.email.endsWith('.invalid'))throw Error('SYNTHETIC_ONLY');
      const row=await window.simulateBook({...data,minor:fields.minor.checked,requestId:id});
      const receipt='SIMULACIÓN · SIN VALIDEZ\n'+row.receipt;
      const section=document.querySelector('section');
      section.querySelector('pre').textContent=receipt;
      const link=section.querySelector('a');
      link.href=URL.createObjectURL(new Blob([receipt],{type:'text/plain;charset=utf-8'}));
      link.download=row.number+'-simulacion.txt';
      addEventListener('pagehide',()=>URL.revokeObjectURL(link.href),{once:true});
      section.querySelector('button').onclick=()=>window.print();
      form.hidden=true;
      section.hidden=false;
      statusLine.textContent='Simulación registrada · '+row.number+'. Descarga tu copia. No se enviaron correos.';
    }catch{
      statusLine.textContent='No se confirmó el registro. Revisa los datos de prueba y usa un correo terminado en .invalid.';
      submit.disabled=false;
    }
    statusLine.focus();
  };
}
