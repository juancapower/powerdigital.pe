import {email} from './email.mjs';
import {resources} from './resources.mjs';
import {resourceMail} from './resource-mail.mjs';
const site='https://powerdigital.pe';
const version='PD-2026-12-18.1';
const services={marca:'Identidad de marca',estrategia:'Estrategia digital',video:'Producción audiovisual',web:'Diseño web',contenido:'Contenido de marca'};
const paths=new Set(['/','/servicios/',...Object.keys(services).map(k=>'/servicios/'+k+'/')]);
const topics=new Set(['general',...Object.keys(services)]);
const enc=new TextEncoder();
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const fields=['requestId','proof','name','email','message','path','topic','consent','version','website','token'];
const exact=(obj,keys)=>obj && typeof obj==='object' && !Array.isArray(obj) &&
  keys.length===Object.keys(obj).length && keys.every(k=>Object.hasOwn(obj,k));
const credential=d=>typeof d.requestId==='string'&&uuid.test(d.requestId)&&typeof d.proof==='string'&&/^[a-f0-9]{64}$/.test(d.proof);
const clean=(v,max)=>typeof v==='string' && !!v.trim() && v.length<=max && !/[\x00-\x09\x0B-\x1F\x7F]/.test(v);
export function validate(d){
  if(!exact(d,fields)||!credential(d)||d.website!==''||d.consent!==true||d.version!==version||
    !paths.has(d.path)||!topics.has(d.topic)||!clean(d.token,2048)||!clean(d.name,80)||
    !clean(d.message,500)||/[\n<>]/.test(d.name)||!clean(d.email,190)||
    !/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i.test(d.email)||
    d.email.includes('..')||/^[.]|[.]@|@[-.]|[-.][-.]|[-]\./.test(d.email))return null;
  const topic=d.topic==='general'&&d.path.split('/')[2]?d.path.split('/')[2]:d.topic;
  return {requestId:d.requestId,name:d.name.trim(),email:d.email.toLowerCase(),message:d.message.trim(),path:d.path,
    topic,service:services[topic]||'Consulta general',consent:true,version};
}
function validateResource(d){
  const keys=['requestId','proof','email','resource','consent','version','website','token'];
  if(!exact(d,keys)||d.version!=='pd-recursos-v1')return null;
  const resource=resources.find(x=>x.id===d.resource);
  if(!resource)return null;
  const {resource:unused,...fields}=d;
  const checked=validate({...fields,version,name:'Recurso',message:resource.title,topic:'general',path:'/'});
  return checked?{requestId:d.requestId,resource,email:checked.email,version:d.version}:null;
}
async function body(request,max){
  if(+request.headers.get('Content-Length')>max)throw RangeError();
  const reader=request.body?.getReader();
  if(!reader)return null;
  const bytes=new Uint8Array(max);
  let n=0;
  for(;;){
    const part=await reader.read();
    if(part.done)break;
    if(part.value.length+n>max){await reader.cancel();throw RangeError();}
    bytes.set(part.value,n);n+=part.value.length;
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));
}
async function signer(secret){
  const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return async v=>Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(v))),x=>x.toString(16).padStart(2,'0')).join('');
}
const query=(env,sql,...params)=>env.DB.prepare(sql).bind(...params);
const row=(env,id)=>query(env,'SELECT * FROM requests WHERE id=?',id).first();
const blocked=()=>({status:'review'});
const summary=r=>!r?blocked():{status:r.operator==='accepted'?'received':r.operator==='retry'?'retry':
  r.operator==='pending'||r.operator==='sending'?'pending':'review',requestId:r.id};
export async function cleanup(env,now=Date.now()){
  await query(env,'DELETE FROM limits WHERE expires<=?',now).run();
  await query(env,'DELETE FROM requests WHERE expires<=?',now).run();
  await query(env,"UPDATE requests SET operator='unknown' WHERE operator='sending' AND created<?",now-120000).run();
  await query(env,"UPDATE requests SET consumer='unknown' WHERE consumer='sending' AND created<?",now-120000).run();
}
async function deliver(env,req,lead,send,role){
  // Roles fijados internamente. Un reintento solo es válido si el proveedor rechazó explícitamente el intento.
  const claim=await query(env,`UPDATE requests SET ${role}='sending' WHERE id=? AND ${role} IN ('pending','retry')`,req.id).run();
  if(claim.meta.changes!==1)return;
  let state='unknown';
  const headers={'api-key':env.BREVO_API_KEY,'Content-Type':'application/json','accept':'application/json'};
  const post=(url,params)=>send('https://api.brevo.com/v3/'+url,{method:'POST',headers,body:JSON.stringify(params),
    redirect:'manual',signal:AbortSignal.timeout(8000)});
  try{
    if(role==='contact'){
      // Solo alta nueva. No editar un contacto global ni levantar una baja, incluso si comparte el mismo correo.
      const res=await post('contacts',{email:lead.email,attributes:{PD_NOMBRE:lead.name,PD_RESPUESTA:true},
        listIds:[18],updateEnabled:false});
      const code=res.status===400?(await res.json()).code:null;
      state=res.status===201?'created':code==='duplicate_parameter'?'existing':res.status===429?'retry':'review';
    }else{
      const res=await post('smtp/email',lead.resource?resourceMail(lead,req.operator_key):email(role,lead,req.created,req[role+'_key']));
      if(res.status===201&&(await res.json()).messageId)state='accepted';
      else if(res.status===429)state='retry';
      else if(res.status>=400&&res.status<500)state='review';
    }
  }catch{ /* Un timeout puede llegar después de la aceptación. Conciliar, nunca repetir a ciegas. */ }
  await query(env,`UPDATE requests SET ${role}=? WHERE id=? AND ${role}='sending'`,state,req.id).run();
}

export async function receive(request,env,send=fetch,now=Date.now()){
  const url=new URL(request.url);
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  const reply=(code,value={status:'unavailable'})=>Response.json(value,{status:code,headers});
  if(request.headers.get('Origin')!==site)return reply(403);
  headers['Access-Control-Allow-Origin']=site;
  if(url.search||!['/v1/leads','/v1/status','/v1/resources'].includes(url.pathname))return reply(404);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
  if(request.method!=='POST')return reply(405);
  const statusOnly=url.pathname==='/v1/status';
  const seconds=Number(env.RECEIPT_SECONDS);
  if(!env.DB||typeof env.HMAC_SECRET!=='string'||env.HMAC_SECRET.length<32)return reply(503);
  if(!statusOnly&&(env.ACCEPT_LEADS!=='on'||env.SEND_EMAIL!=='on'||!env.BREVO_API_KEY||!env.TURNSTILE_SECRET||
     !Number.isInteger(seconds)||seconds<900||seconds>604800))return reply(503);
  if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(request.headers.get('Content-Type')||''))return reply(415);
  try{
    const ip=request.headers.get('CF-Connecting-IP');
    if(!ip)return reply(403);
    const mac=await signer(env.HMAC_SECRET);
    const bucket=await mac('rate/'+ip+'/'+url.pathname+'/'+Math.floor(now/60000));
    const count=await query(env,'INSERT INTO limits(token,hits,expires) VALUES(?,1,?) ON CONFLICT(token) DO UPDATE SET hits=hits+1 RETURNING hits',bucket,now+120000).first();
    if(count.hits>(statusOnly?20:5))return reply(429,{status:'limited'});
    let d;
    try{d=await body(request,statusOnly?256:6144);}catch(e){return reply(e instanceof RangeError?413:400,{status:'invalid'});}
    if(statusOnly){
      if(!exact(d,['requestId','proof'])||!credential(d))return reply(400);
      const r=await row(env,d.requestId);
      if(!r||r.expires<=now||r.proof!==await mac('proof/'+d.proof))return reply(404);
      return reply(200,summary(r));
    }
    const book=url.pathname==='/v1/resources';
    const lead=book?validateResource(d):validate(d);
    if(!lead)return reply(400,{status:'invalid'});
    const fingerprint=await mac('lead/'+JSON.stringify(lead));
    const proof=await mac('proof/'+d.proof);
    const check=await send('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:d.token,remoteip:ip}),
      signal:AbortSignal.timeout(7000),redirect:'manual'});
    if(!check.ok)return reply(503);
    const result=await check.json();
    if(result.success!==true||result.hostname!=='powerdigital.pe'||result.action!==(book?'pd_resource':'pd_contact'))return reply(403,{status:'verification'});
    if(book){
      const key=await mac('resource/'+lead.email+'/'+lead.resource.id+'/'+Math.floor(now/3600000));
      const hits=await query(env,'INSERT INTO limits(token,hits,expires) VALUES(?,1,?) ON CONFLICT(token) DO UPDATE SET hits=hits+1 RETURNING hits',key,now+7200000).first();
      if(hits.hits>3)return reply(429,{status:'limited'});
    }
    // D1 conserva solo huellas autenticadas y estados. El texto viaja al buzón sin guardarse en esta base.
    await query(env,`INSERT INTO requests(id,fingerprint,proof,created,expires,operator_key,consumer_key)
      VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`,lead.requestId,fingerprint,proof,now,now+seconds*1000,crypto.randomUUID(),crypto.randomUUID()).run();
    let r=await row(env,lead.requestId);
    if(r.proof!==proof||r.fingerprint!==fingerprint||r.expires<=now)return reply(409,{status:'conflict'});
    await deliver(env,r,lead,send,'operator');
    r=await row(env,lead.requestId);
    // Una guía solo genera un correo al solicitante. No crea contactos ni notifica al equipo.
    if(!book&&r.operator==='accepted'){
      // La copia al visitante solo sale una vez asegurada la recepción interna.
      await Promise.all([deliver(env,r,lead,send,'consumer'),...(env.SYNC_CONTACTS==='on'?[deliver(env,r,lead,send,'contact')]:[])]);
    }
    const state=summary(await row(env,lead.requestId));
    return reply(state.status==='received'?200:202,state);
  }catch{return reply(503);}
}
export default {fetch:(request,env)=>receive(request,env),scheduled:(_ev,env)=>cleanup(env)};
