// Adaptador de pruebas. En producción se requerirá una base independiente y autorización.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function local(file=':memory:'){
  const sql=new DatabaseSync(file);
  sql.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
  return {
    sql,
    db:{prepare(query){
      const stmt=sql.prepare(query);
      return {bind:(...args)=>({
        first:async()=>stmt.get(...args),
        run:async()=>({meta:stmt.run(...args)}),
        all:async()=>({results:stmt.all(...args)})
      })};
    }}
  };
}
export const keys=()=>({encryptionKey:crypto.getRandomValues(new Uint8Array(32)), fingerprintKey:crypto.getRandomValues(new Uint8Array(32))});
export function sample(){
  return {requestId:crypto.randomUUID(),name:'Caso de prueba',documentType:'DNI',documentNumber:'00000000',
    address:'Dirección ficticia',email:'prueba@example.invalid',phone:'000000000',minor:false,guardian:'',
    kind:'Reclamo',item:'Servicio',service:'Servicio simulado',currency:'PEN',amount:'0',detail:'Detalle sintético',request:'Solicito revisión'};
}
