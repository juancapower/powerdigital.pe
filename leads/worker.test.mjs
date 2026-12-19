import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {receive,cleanup,validate} from './worker.mjs';
import {email} from './email.mjs';
import {version} from '../studio/legal.mjs';
import {groups} from '../studio/config.mjs';
const site='https://powerdigital.pe';
const mock=()=>({requestId:crypto.randomUUID(),proof:crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-',''),
  name:'Prueba Privada',email:'test@example.invalid',message:'<b>Ficticio</b> & sin envíos',
  path:'/',topic:'general',consent:true,version,website:'',token:crypto.randomUUID()});
function setup(file=':memory:'){
  const sql=new DatabaseSync(file);
  sql.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
  const DB={prepare:q=>({bind:(...args)=>({first:async()=>sql.prepare(q).get(...args),
    run:async()=>({meta:sql.prepare(q).run(...args)})})})};
  return {sql,env:{DB,HMAC_SECRET:crypto.randomUUID(),BREVO_API_KEY:crypto.randomUUID(),TURNSTILE_SECRET:crypto.randomUUID(),ACCEPT_LEADS:'on',SEND_EMAIL:'on',RECEIPT_SECONDS:'3600'}};
}
function channel({action='pd_contact',hostname='powerdigital.pe',success=true,reply}={}){
  const calls=[],tokens=new Set();
  return {calls,async send(url,init){
    if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
      const token=init.body.get('response');
      const fresh=!tokens.has(token);
      tokens.add(token);
      return Response.json({action,hostname,success:success&&fresh});
    }
    if(!['https://api.brevo.com/v3/smtp/email','https://api.brevo.com/v3/contacts'].includes(url))throw Error('Destino inesperado');
    const data=JSON.parse(init.body);
    calls.push(data);
    if(reply)return reply(data,calls.length);
    return Response.json({messageId:crypto.randomUUID()},{status:201});
  }};
}
function submit(env,client,data,{path='leads',origin=site,type='application/json',time=100000,method='POST'}={}){
  return receive(new Request('https://isolation.invalid/v1/'+path,{method,headers:{origin,'content-type':type,'CF-Connecting-IP':'192.0.2.1'},
    body:method==='POST'?JSON.stringify(data):undefined}),env,client.send,time);
}
test('Contrato de las siete páginas, cinco objetivos, consentimiento y escape de ambos correos',()=>{
  const list=['/','/servicios/',...groups.map(([k])=>'/servicios/'+k+'/')];
  assert.equal(list.length,7);
  for(const path of list)for(const [topic,title] of groups){
    const lead=validate({...mock(),topic,path});
    assert.equal(lead.service,title);
    const owner=email('operator',lead,1000,crypto.randomUUID());
    const visitor=email('consumer',lead,1000,crypto.randomUUID());
    assert.equal(owner.replyTo.email,lead.email);
    assert.equal(owner.to[0].email,'info@powerdigital.pe');
    assert(owner.htmlContent.includes('&lt;b&gt;Ficticio&lt;/b&gt; &amp;'));
    assert(!visitor.htmlContent.includes('Ficticio'));
    assert(visitor.textContent.includes('https://powerdigital.pe/agenda/'));
    assert(visitor.htmlContent.includes('LogoHorizontal'));
    assert(owner.htmlContent.includes(lead.requestId));
  }
  for(const patch of [{topic:'x'},{email:'a@example.invalid\nBcc: x'},{website:'bot'},{consent:false},{marketing:true},{version:'old'},{path:'/privacidad/'},{message:' '},{name:'x\nY'}])assert.equal(validate({...mock(),...patch}),null);
});
test('Falla sin configuración, con origen ajeno, contenido inválido o demasiados bytes',async()=>{
  const {env,sql}=setup(),client=channel(),d=mock();
  for(const key of ['ACCEPT_LEADS','SEND_EMAIL','DB','HMAC_SECRET','RECEIPT_SECONDS','TURNSTILE_SECRET','BREVO_API_KEY']){
    assert.equal((await submit({...env,[key]:undefined},client,d)).status,503);
  }
  for(const [opts,expected] of [[{origin:site+'.example.invalid'},403],[{type:'text/plain'},415],[{method:'GET'},405],[{path:'unknown'},404]])assert.equal((await submit(env,client,d,opts)).status,expected);
  assert.equal((await submit(env,client,{...d,message:'á'.repeat(3400)})).status,413);
  for(const cfg of [{action:'wrong'},{hostname:'evil.invalid'},{success:false}])assert.equal((await submit(env,channel(cfg),d)).status,403);
  assert.equal(client.calls.length,0);sql.close();
});
test('Solicitudes simultáneas, token reutilizado, conflicto, estado privado y caducidad',async()=>{
  const {env,sql}=setup(),c=channel(),d=mock();
  const simultaneous=await Promise.all([submit(env,c,d),submit(env,c,{...d,token:crypto.randomUUID()})]);
  assert(simultaneous.some(x=>x.status===200));
  assert.equal(c.calls.length,2);
  assert.equal((await submit(env,c,d)).status,403);
  assert.equal((await submit(env,c,{...d,token:crypto.randomUUID(),message:'Distinto'})).status,409);
  const creds={requestId:d.requestId,proof:d.proof};
  const reply=await (await submit(env,c,creds,{path:'status'})).json();
  assert.deepEqual(reply,{status:'received',requestId:d.requestId});
  assert.equal((await submit(env,c,{...creds,proof:mock().proof},{path:'status'})).status,404);
  const stored=JSON.stringify(sql.prepare('SELECT * FROM requests').all());
  for(const value of [d.name,d.email,d.message,d.proof,d.token,'192.0.2.1'])assert(!stored.includes(value));
  await submit(env,c,mock());
  assert.equal((await submit(env,c,mock())).status,429);
  await cleanup(env,3800000);
  for(const table of ['requests','limits'])assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM '+table).get().n,0);
  sql.close();
});
test('Timeout del proveedor no se reenvía a ciegas ni tras reiniciar',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'pd-leads-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  const file=join(dir,'test.sqlite'),d=mock();
  const a=setup(file),c=channel({reply:()=>{throw Error('timeout')}});
  assert.equal((await (await submit(a.env,c,d)).json()).status,'review');
  a.sql.close();
  const b=setup(file);
  b.env.HMAC_SECRET=a.env.HMAC_SECRET;
  await submit(b.env,c,{...d,token:crypto.randomUUID()});
  assert.equal(c.calls.length,1);b.sql.close();
});
test('Solo reintenta el correo rechazado. No sobreescribe ni reactiva un contacto de otra marca',async()=>{
  const {env,sql}=setup();env.SYNC_CONTACTS='on';
  const d=mock(),c=channel({reply:(msg,i)=>msg.listIds?Response.json({code:'duplicate_parameter'},{status:400}):
    i===2?new Response(null,{status:429}):Response.json({messageId:crypto.randomUUID()},{status:201})});
  for (const input of [d,{...d,token:crypto.randomUUID()}])assert.equal((await (await submit(env,c,input)).json()).status,'received');
  assert.equal(c.calls.filter(x=>x.to?.[0].email==='info@powerdigital.pe').length,1);
  const visitors=c.calls.filter(x=>x.to?.[0].email===d.email);
  assert.equal(visitors.length,2);assert.equal(visitors[0].headers.idempotencyKey,visitors[1].headers.idempotencyKey);
  const contacts=c.calls.filter(x=>x.listIds);assert.equal(contacts.length,1);
  assert.equal(contacts[0].updateEnabled,false);assert.deepEqual(contacts[0].listIds,[18]);
  assert(!('emailBlacklisted' in contacts[0]));assert(!('PD_CONSULTA' in contacts[0].attributes));
  assert.equal(sql.prepare('SELECT contact FROM requests').get().contact,'existing');
  await submit(env,c,mock());
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM requests').get().n,2);
  sql.close();
});

test('La referencia vence exactamente a los siete días y la limpieza conserva las posteriores',async t=>{
  const {env,sql}=setup(),client=channel(),input=mock(),time=Date.parse('2026-12-18T12:00:00Z');
  t.after(()=>sql.close());
  const config=JSON.parse(readFileSync(new URL('wrangler.jsonc',import.meta.url),'utf8'));
  assert.equal(config.vars.RECEIPT_SECONDS,'604800');
  assert.deepEqual(config.triggers.crons,['*/5 * * * *']);
  env.RECEIPT_SECONDS=config.vars.RECEIPT_SECONDS;
  const expiry=time+604800000;
  const first=await submit(env,client,input,{time});
  assert.equal(first.status,200);
  const status={requestId:input.requestId,proof:input.proof};
  const later=mock();
  assert.equal((await submit(env,client,later,{time:time+10000})).status,200);
  const stored=sql.prepare('SELECT * FROM requests WHERE id=?').get(input.requestId);
  assert.equal(stored.expires,expiry);
  for (const v of [input.name,input.message,input.email,input.token,input.proof])assert(!JSON.stringify(stored).includes(v));
  await cleanup(env,expiry-1);
  assert.equal((await submit(env,client,status,{path:'status',time:expiry-1})).status,200);
  assert.equal((await submit(env,client,status,{path:'status',time:expiry})).status,404);
  await cleanup(env,expiry);
  await cleanup(env,expiry);
  assert.deepEqual(sql.prepare('SELECT id FROM requests').all().map(x=>x.id),[later.requestId]);
  await cleanup(env,expiry+120001);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM requests').get().n,0);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM limits').get().n,0);
  assert.equal(client.calls.length,4);
});

test('Las redirecciones de Turnstile y Brevo se detienen sin reenviar credenciales',async()=>{
  const {env,sql}=setup();
  for(const challenge of [true,false]){
    const d=mock(),calls=[];
    const client={send:async(url,init)=>{
      calls.push([new URL(url).hostname,init.redirect]);
      if(!challenge&&calls.length===1)return Response.json({success:true,hostname:'powerdigital.pe',action:'pd_contact'});
      return Response.redirect('https://example.invalid/',307);
    }};
    const res=await submit(env,client,d);
    assert.equal(res.status,challenge?503:202);
    if(!challenge)assert.equal((await res.json()).status,'review');
    assert.deepEqual(calls,challenge?[['challenges.cloudflare.com','manual']]:
      [['challenges.cloudflare.com','manual'],['api.brevo.com','manual']]);
  }
  sql.close();
});
test('Guías · envío único al solicitante, enlaces fijos, sin sincronización ni aviso interno',async()=>{
  for(const [id,file] of [['contenido-que-conecta','Contenido-que-conecta-Gratis'],['kit-de-marca-personal','Kit-de-marca-personal']]){
    const {sql,env}=setup(),client=channel({action:'pd_resource'});
    env.SYNC_CONTACTS='on';
    const {requestId,proof,email,token}=mock(),params={path:'resources'};
    const data={requestId,proof,email,token,resource:id,consent:true,version:'pd-recursos-v1',website:''};
    let invalidTime=1000000;
    for(const patch of [{resource:'https://example.org/'},{email:'x'},{consent:false},{website:'bot'},{url:'evil'},{version:'other'}]){
      assert.equal((await submit(env,client,{...data,...patch},{...params,time:invalidTime+=60000})).status,400);
    }
    assert.equal((await submit(env,channel(),data,params)).status,403);
    for(let i=0;i<2;i++){
      const r=await submit(env,client,{...data,token:crypto.randomUUID()},params);
      assert.equal((await r.json()).status,'received');
    }
    assert.equal(client.calls.length,1);
    const [mail]=client.calls;
    assert.deepEqual(mail.to,[{email}]);
    assert.deepEqual(mail.tags,['pd-recursos','pd-'+id]);
    for(const format of [mail.textContent,mail.htmlContent])assert(format.includes(site+'/recursos/'+file+'.pdf'));
    assert(!JSON.stringify(sql.prepare('SELECT * FROM requests').all()).includes(email));
    sql.close();
  }
});
