const origin='https://powerdigital.pe';
const whatsapp='https://wa.me/51920690260';
const inbox='info@powerdigital.pe';
const logo='https://res.cloudinary.com/ddn6qh7ve/image/upload/f_png,q_auto,w_420/v1790715607/PowerDigital_LogoHorizontal_Transparente_yfoawp.png';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=value=>escape(value).replaceAll('\n','<br>');
const safeName=value=>value.includes('://')||value.includes('@')||value.includes('.')?'':value.split(/\s+/)[0];

export function email(role,lead,created,key){
  const internal=role==='operator';
  const date=new Intl.DateTimeFormat('es-PE',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Lima'}).format(new Date(created));
  const name=safeName(lead.name);
  const greeting=internal?'Nueva consulta web':name?'Hola, '+name+'.':'Hola.';
  const subject=internal?'Nueva consulta · '+lead.service:'Recibimos tu consulta en Power Digital';
  const copy=internal?'Una persona quiere conversar sobre su proyecto.':'Gracias por contarnos qué quieres lograr. Vamos a revisar tu idea y te responderemos por este correo.';
  const label=internal?'Responder a la consulta':'Agendar una conversación';
  const url=internal?'mailto:'+encodeURIComponent(lead.email).replace('%40','@'):origin+'/agenda/';
  const details=internal?[
    ['Nombre',lead.name],['Correo',lead.email],['Servicio',lead.service],['Mensaje',lead.message],
    ['Origen',origin+lead.path],['Hora de Lima',date],['Referencia',lead.requestId]
  ]:[['Tu interés',lead.service],['Referencia',lead.requestId]];
  const cta=internal?'':"Si prefieres conversar antes, elige un horario o escríbenos por WhatsApp.";
  const textContent=[greeting,copy,...details.map(([k,v])=>k+' · '+v),cta,label+' '+url,
    internal?'':'WhatsApp '+whatsapp,'Power Digital · Impulsamos marcas con propósito',origin+'/privacidad/'].filter(Boolean).join('\n\n');
  const htmlContent=`<!doctype html><html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f0f3fa;color:#10172c;font:16px/1.6 Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:568px;background:white;border-radius:18px;overflow:hidden;table-layout:fixed">
<tr><td style="padding:28px 7%;border-bottom:4px solid #4361ee"><img width="166" style="display:block;max-width:100%;height:auto" src="${logo}" alt="Power Digital"></td></tr>
<tr><td style="padding:32px 7%;overflow-wrap:anywhere;word-break:break-word">
<h1 style="margin:0;font:700 32px/1.1 Arial,sans-serif;letter-spacing:-1px">${escape(greeting)}</h1><p>${escape(copy)}</p>
${details.map(([k,v])=>`<p style="margin:16px 0"><strong style="color:#3349b7;font-size:13px">${k}</strong><br>${lines(v)}</p>`).join('')}
${cta?'<p>'+cta+'</p>':''}
<a style="display:inline-block;background:#334acb;color:white;font-weight:bold;text-decoration:none;padding:14px 20px;border-radius:12px" href="${escape(url)}">${label}</a>
${internal?'':`<p><a style="color:#253aa9" href="${whatsapp}">Escribir por WhatsApp</a></p>`}
</td></tr><tr><td style="background:#080c1a;padding:24px 7%;font-size:13px;color:#ebefff">Power Digital · Impulsamos marcas con propósito<br><a href="${origin}/privacidad/" style="color:#b6c4ff">Privacidad</a></td></tr>
</table></td></tr></table></body></html>`;
  return {sender:{name:'Power Digital',email:inbox},to:[{email:internal?inbox:lead.email}],
    replyTo:{email:internal?lead.email:inbox},headers:{idempotencyKey:key},subject,textContent,htmlContent};
}
