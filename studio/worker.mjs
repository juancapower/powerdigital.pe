// Separate server-side entry. This file is never copied to dist.
const ORIGIN='https://powerdigital.pe';
const inbox='info@powerdigital.pe';
const audiences=new Map([['personal',11],['negocio',12]]);
const valid=(s,max)=>typeof s==='string'&&!!s.trim()&&s.length<=max;
const headers={
 'Access-Control-Allow-Origin':ORIGIN,
 'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type',
 'Cache-Control':'no-store',
 'Vary':'Origin'
};
const respond=(status,data={sent:false})=>Response.json(data,{status,headers});
export async function contact(request,env,send=fetch){
 if(request.headers.get('origin')!==ORIGIN)return respond(403);
 if(new URL(request.url).pathname!='/consulta')return respond(404);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return respond(405);
 if(!/^application\/json\b/i.test(request.headers.get('Content-Type')||''))return respond(415);
 if(!env.BREVO_API_KEY||!env.BREVO_SENDER||!env.LIMITER)return respond(503);
 const limited=await env.LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});
 if(!limited.success)return respond(429);
 if(+request.headers.get('Content-Length')>12288)return respond(413);
 let body;
 try{
   const raw=await request.text();
   if(raw.length>12288)return respond(413);
   body=JSON.parse(raw);
 }catch{return respond(400)}
 if(!body||typeof body!=='object')return respond(400);
 const {nombre,correo,idea,servicios,tipo,permiso,news,website}=body;
 if(website||permiso!=='on'||!valid(nombre,80)||/[\r\n]/.test(nombre)||
   !valid(correo,190)||!/^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(correo)||
   !valid(idea,1200)||!audiences.has(tipo)||!Array.isArray(servicios)||
   servicios.length>40||servicios.some(v=>!valid(v,90)||/[\r\n]/.test(v)))return respond(400);
 const brevo=(path,data)=>send('https://api.brevo.com/v3/'+path,{
  method:'POST',headers:{'api-key':env.BREVO_API_KEY,'Content-Type':'application/json',accept:'application/json'},
  body:JSON.stringify(data),signal:AbortSignal.timeout(6000)
 });
 let sent=false,confirmation=false;
 try{
   const result=await brevo('smtp/email',{
    sender:{name:'Power Digital',email:env.BREVO_SENDER},to:[{email:inbox}],replyTo:{email:correo},
    subject:'Nueva consulta desde powerdigital.pe',
    textContent:[nombre,correo,tipo==='personal'?'Marca personal':'Negocio u organización',servicios.join(', ')||'Consulta general',idea].join('\n\n')
   });
   if(!result.ok)return respond(502);
   sent=true;
   const templateId=Number(env.BREVO_DOI_TEMPLATE);
   if(news==='on'&&Number.isSafeInteger(templateId)&&templateId>0){
     const result=await brevo('contacts/doubleOptinConfirmation',{
      email:correo,includeListIds:[audiences.get(tipo)],templateId,redirectionUrl:ORIGIN+'/gracias/'
     });
     confirmation=result.ok;
   }
 }catch{if(!sent)return respond(502)}
 return respond(200,{sent,confirmation});
}
export default {fetch:(request,env)=>contact(request,env)};
