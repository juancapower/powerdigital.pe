import test from 'node:test';
import assert from 'node:assert/strict';
import {local,keys,sample} from './local.mjs';
import {book} from './book.mjs';

test('Seguimiento interno, evidencia cifrada y conciliación por destinatario',async t=>{
  const {db,sql}=local();
  t.after(()=>sql.close());
  const a=sample(),b=sample();
  const store=await book({db,...keys(),notify:async ({number,role})=>role==='consumer'||number.endsWith('01')});
  await store.register(a);
  await store.register(b);
  let list=await store.pending();
  assert.equal(list.length,2);
  assert.deepEqual(Object.keys(list[0]).sort(),['consumer','created','cursor','number','operator','request_id','status']);
  assert.equal((await store.pending(list[0].cursor))[0].request_id,b.requestId);
  await assert.rejects(store.pending(-1),/INVALID/);
  await assert.rejects(store.addFollowUp(a.requestId,'','response'),/INVALID/);
  await assert.rejects(store.addFollowUp(a.requestId,'nota','delete'),/INVALID/);
  await store.addFollowUp(a.requestId,'Revisión ficticia');
  assert.equal((await store.recover(a.requestId)).status,'in_review');
  for (const id of [a.requestId,b.requestId]) {
    await store.addFollowUp(id,'Constancia ficticia de respuesta','response');
    await store.addFollowUp(id,'Anotación posterior');
    assert.equal((await store.recover(id)).status,'responded');
  }
  assert.equal((await store.history(a.requestId))[1].kind,'response');
  assert(!JSON.stringify(sql.prepare('SELECT * FROM follow_up').all()).includes('ficticia'));
  list=await store.pending();
  assert.equal(list.length,1);
  assert.equal(list[0].operator,'failed');
  sql.exec("UPDATE follow_up SET kind='review' WHERE kind='response'");
  await assert.rejects(store.history(a.requestId));
});
