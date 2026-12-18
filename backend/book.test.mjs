import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {book} from './book.mjs';
import {local,keys,sample} from './local.mjs';

test('Dos solicitudes simultáneas iguales crean un folio y solo dos avisos simulados',async()=>{
  const {db,sql}=local(),sent=[];
  const store=await book({db,...keys(),notify:async mail=>{sent.push(mail);return true;}});
  const input=sample();
  const a=await Promise.all(Array.from({length:10},()=>store.register({...input})));
  assert.equal(new Set(a.map(x=>x.number)).size,1);
  assert.equal(sent.length,2);
  assert(!JSON.stringify(sent.find(x=>x.role==='operator')).includes(input.email));
  assert.equal(sent.find(x=>x.role==='consumer').text,a[0].receipt);
  assert.equal((await store.register(input)).consumer,'accepted');
  await assert.rejects(store.register({...input,amount:'1'}),/CONFLICT/);
  const next=await Promise.all(Array.from({length:8},()=>store.register(sample())));
  assert.equal(new Set(next.map(x=>x.number)).size,8);
  assert.equal(sql.prepare('SELECT max(id) AS last FROM sheets').get().last,9);
  sql.close();
});

test('Si el correo falla, el registro y el estado independiente se conservan',async()=>{
  for(const fail of ['consumer','operator','both']){
    const {db,sql}=local();
    const store=await book({db,...keys(),notify:async ({role})=>{
      if (fail==='both')throw Error('TIMEOUT');
      return role!==fail;
    }});
    const input=sample();
    const r=await store.register(input);
    for (const role of ['consumer','operator'])assert.equal(r[role],fail==='both'?'unknown':role===fail?'failed':'accepted');
    assert.deepEqual(await store.recover(input.requestId),r);
    assert.equal(r.number,'PD-WEB-00000001');
    assert(r.receipt.includes('hora') || r.receipt.includes('(Lima)'));
    sql.close();
  }
});

test('Se restaura la copia cifrada y las anotaciones, y se detecta manipulación',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'pd-local-'));
  const source=join(dir,'test.sqlite'),backup=join(dir,'copy.sqlite');
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  const s=local(source),secret=keys(),input=sample();
  const store=await book({db:s.db,...secret});
  const before=await store.register(input);
  await store.addFollowUp(input.requestId,'Revisión ficticia');
  assert(!JSON.stringify(s.sql.prepare('SELECT * FROM sheets').all()).includes(input.email));
  assert(!JSON.stringify(s.sql.prepare('SELECT * FROM follow_up').all()).includes('ficticia'));
  s.sql.close();
  copyFileSync(source,backup);
  const restored=local(backup);
  const other=await book({db:restored.db,...keys()});
  await assert.rejects(other.recover(input.requestId));
  const ok=await book({db:restored.db,...secret});
  assert.equal((await ok.recover(input.requestId)).receipt,before.receipt);
  assert.equal((await ok.history(input.requestId))[0].note,'Revisión ficticia');
  restored.sql.exec("UPDATE sheets SET created='2020-01-01'");
  await assert.rejects(ok.recover(input.requestId));
  restored.sql.close();
});

test('Datos inválidos, campos de marketing y menores sin representante se rechazan',async()=>{
  const {db,sql}=local();
  const store=await book({db,...keys()});
  for(const patch of [{minor:true},{email:'x'},{name:''},{amount:'-100'},{marketing:true},{documentNumber:'abc'}]){
    await assert.rejects(store.register({...sample(),...patch}),/INVALID/);
  }
  const r=await store.register({...sample(),minor:true,guardian:'Representante ficticio',kind:'Queja'});
  assert(r.receipt.includes('Representante ficticio'));
  assert.equal(r.operator,'pending');
  sql.close();
});
