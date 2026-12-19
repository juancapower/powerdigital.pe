export function resourceMail({email,resource},key){
  const {file,title,tip,id}=resource;
  const url='https://powerdigital.pe/recursos/'+file+'.pdf';
  return {
    sender:{name:'Power Digital',email:'info@powerdigital.pe'},to:[{email}],
    headers:{idempotencyKey:key},tags:['pd-recursos','pd-'+id],
    subject:'Tu guía gratuita · '+title,
    textContent:[title,tip,'Descargar PDF '+url,'Power Digital × JuanCa Power',
      'Recibes este correo porque solicitaste la guía. No te suscribimos a publicidad.',
      'https://powerdigital.pe/privacidad/'].join('\n\n'),
    htmlContent:`<!doctype html><html lang="es"><body style="background:#edf0fb;margin:0;padding:22px 10px;font:16px/1.6 Arial,sans-serif;color:#12162d">
      <div style="max-width:536px;margin:auto;background:white;border-radius:20px;overflow:hidden">
      <div style="padding:28px;color:#fff;background:#0b0d17"><b style="color:#f1d493">Power Digital × JuanCa Power</b>
      <h1 style="font-size:34px;line-height:1.08;margin:18px 0 0">${title}</h1></div>
      <div style="padding:28px"><p>Tu guía está lista. Aquí tienes una idea para empezar hoy.</p>
      <p>${tip}</p><p><a style="display:inline-block;padding:14px 22px;border-radius:28px;text-decoration:none;color:white;background:#304acb" href="${url}"><b>Descargar PDF</b></a></p>
      <p style="color:#535973;font-size:13px">Recibes este correo porque solicitaste la guía. No te suscribimos a publicidad. <a href="https://powerdigital.pe/privacidad/">Privacidad</a></p></div>
      </div></body></html>`
  };
}
