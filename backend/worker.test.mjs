import test from 'node:test';
import assert from 'node:assert/strict';
import {local,keys,sample} from './local.mjs';
import {handle} from './worker.mjs';

function setup(){
  const {sql,db}=local(),key=keys();
  const env={BOOK_DB:db,BOOK_ENABLED:'on',APPROVED_SERIES:'PD-WEB',TURNSTILE_SECRET:crypto.randomUUID(),
    BOOK_ENCRYPTION:Buffer.from(key.encryptionKey).toString('hex'),BOOK_HMAC:Buffer.from(key.fingerprintKey).toString('hex'),
    BOOK_LIMITER:{limit:async()=>({success:true})},MAIL_ENABLED:'on',BREVO_API_KEY:crypto.randomUUID()};
  return {env,sql};
}
const request=(input,path='/v1/complaints',origin='https://powerdigital.pe')=>new Request('https://example.invalid'+path,{
  method:'POST',headers:{origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.11'},body:JSON.stringify(input)});
const verification={success:true,hostname:'powerdigital.pe',action:'pd_book'};
function transport(rows,token=verification){
 return async(url,init)=>{
  if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify')return Response.json(token);
  if(url!=='https://api.brevo.com/v3/smtp/email')throw Error('Destino inesperado');
  const item=JSON.parse(init.body);rows.push(item);
  if(item.to[0].email==='info@powerdigital.pe')throw Error('timeout');
  return Response.json({messageId:crypto.randomUUID()},{status:201});
 };
}
const input=()=>({...sample(),token:crypto.randomUUID(),website:''});
test('El servicio bloquea orígenes, tokens o rutas inválidas y no permite recuperar expedientes por HTTP',async()=>{
 const {env,sql}=setup(),d=input(),rows=[];
 for(const [req,code] of [[request(d,'/v1/complaints','https://www.example.invalid'),403],[request(d,'/v1/recover'),404],
    [request({...d,website:'ejemplo'}),400],[request({...d,detail:'á'.repeat(15000)}),413]]){
    assert.equal((await handle(req,env,transport(rows))).status,code);
 }
 for(const patch of [{BOOK_ENABLED:'off'},{APPROVED_SERIES:''},{BOOK_ENCRYPTION:''},{BOOK_DB:null}]){
   assert.equal((await handle(request(d),{...env,...patch},transport(rows))).status,503);
 }
 for(const token of [{success:false},{...verification,hostname:'otro.example'},{...verification,action:'pd_contact'}]){
   assert.equal((await handle(request(d),env,transport(rows,token))).status,403);
 }
 assert.equal((await handle(request(d),{...env,BOOK_LIMITER:{limit:async()=>({success:false})}},transport(rows))).status,429);
 assert.equal(rows.length,0);assert.equal(sql.prepare('SELECT count(*) AS n FROM sheets').get().n,0);sql.close();
});
test('Un fallo de aviso interno no impide recibir la hoja ni duplica la copia',async()=>{
 const {env,sql}=setup(),d=input(),rows=[],send=transport(rows);
 const a=await handle(request(d),env,send);
 const b=await handle(request({...d,token:crypto.randomUUID()}),env,send);
 assert.equal(a.headers.get('cache-control'),'no-store');
 const first=await a.json(),second=await b.json();
 assert.equal(first.number,'PD-WEB-00000001');assert.equal(first.receipt,second.receipt);assert.equal(first.copy,'accepted');
 assert.equal(rows.length,2);assert(!JSON.stringify(rows.find(x=>x.to[0].email==='info@powerdigital.pe')).includes(d.email));
 assert.equal(sql.prepare('SELECT operator FROM sheets').get().operator,'unknown');
 assert.equal((await handle(request({...d,amount:'5'}),env,send)).status,409);
 const next=await handle(request(input()),{...env,MAIL_ENABLED:'off'},send);
 assert.equal((await next.json()).number,'PD-WEB-00000002');assert.equal(rows.length,2);sql.close();
});

test('El Libro detiene redirecciones y conserva la hoja cuando el correo queda pendiente',async()=>{
  const {env,sql}=setup();
  for(const challenge of [true,false]){
    const calls=[];
    const send=async(url,init)=>{
      calls.push([new URL(url).hostname,init.redirect]);
      if(!challenge&&calls.length===1)return Response.json(verification);
      return Response.redirect('https://example.invalid/',307);
    };
    const res=await handle(request(input()),env,send);
    assert.equal(res.status,challenge?503:200);
    if(!challenge)assert.equal((await res.json()).copy,'pending');
    assert.deepEqual(calls,challenge?[['challenges.cloudflare.com','manual']]:
      [['challenges.cloudflare.com','manual'],['api.brevo.com','manual'],['api.brevo.com','manual']]);
  }
  assert.equal(sql.prepare('SELECT count(*) AS n FROM sheets').get().n,1);
  sql.close();
});
