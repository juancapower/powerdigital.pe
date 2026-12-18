// Worker separado del formulario comercial. Las credenciales no forman parte del sitio.
import {book} from './book.mjs';
import {mail} from '../studio/config.mjs';

const origin='https://powerdigital.pe';
const hexKey=v=>{
  if(typeof v!=='string'||!/^[a-f0-9]{64}$/i.test(v))throw Error('CONFIG');
  return Uint8Array.from(v.match(/../g),item=>parseInt(item,16));
};
async function read(request){
  const max=24576;
  if(Number(request.headers.get('content-length'))>max)throw Error('SIZE');
  const reader=request.body?.getReader();
  if(!reader)throw Error('INVALID');
  const bytes=new Uint8Array(max);
  let n=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    if(n+value.length>max){await reader.cancel();throw Error('SIZE');}
    bytes.set(value,n);n+=value.length;
  }
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));}
  catch{throw Error('INVALID');}
}
async function notify(env,send,{role,number,to,text}){
  const r=await send('https://api.brevo.com/v3/smtp/email',{
    method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),
    headers:{'api-key':env.BREVO_API_KEY,'Content-Type':'application/json',accept:'application/json'},
    body:JSON.stringify({sender:{name:'Power Digital',email:mail},to:[{email:role==='consumer'?to:mail}],
      replyTo:{email:mail},subject:'Power Digital · Hoja '+number,textContent:text})
  });
  if(r.status===201&&(await r.json()).messageId)return true;
  if(r.status>=400&&r.status<500)return false;
  return null;
}
export async function handle(request,env,send=fetch) {
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  const fail=code=>Response.json({ok:false},{status:code,headers});
  if(request.headers.get('Origin')!==origin)return fail(403);
  headers['Access-Control-Allow-Origin']=origin;
  const u=new URL(request.url);
  if(u.pathname!=='/v1/complaints'||u.search)return fail(404);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,
    'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}});
  if(request.method!=='POST')return fail(405);
  if(env.BOOK_ENABLED!=='on'||env.APPROVED_SERIES!=='PD-WEB'||!env.BOOK_DB||!env.TURNSTILE_SECRET||!env.BOOK_LIMITER)return fail(503);
  if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(request.headers.get('Content-Type')||''))return fail(415);
  try{
    const ip=request.headers.get('CF-Connecting-IP');
    if(!ip)return fail(403);
    if(!(await env.BOOK_LIMITER.limit({key:ip})).success)return fail(429);
    const input=await read(request);
    if(!input||input.website!==''||typeof input.token!=='string'||!input.token||input.token.length>2048)return fail(400);
    const check=await send('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',redirect:'manual',signal:AbortSignal.timeout(7000),
      body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:input.token,remoteip:ip})});
    if(!check.ok)return fail(503);
    const result=await check.json();
    if(result.success!==true||result.action!=='pd_book'||result.hostname!==new URL(origin).hostname)return fail(403);
    const {website,token,...data}=input;
    const store=await book({db:env.BOOK_DB,encryptionKey:hexKey(env.BOOK_ENCRYPTION),fingerprintKey:hexKey(env.BOOK_HMAC),
      notify:env.MAIL_ENABLED==='on'&&env.BREVO_API_KEY?m=>notify(env,send,m):undefined});
    const row=await store.register(data);
    return Response.json({ok:true,number:row.number,created:row.created,receipt:row.receipt,
      copy:row.consumer==='accepted'?'accepted':'pending'},{status:200,headers});
  }catch(e){
    const code=new Map([['INVALID',400],['SIZE',413],['CONFLICT',409]]).get(e.message);
    return fail(code||503);
  }
}
export default {fetch:(r,env)=>handle(r,env)};
