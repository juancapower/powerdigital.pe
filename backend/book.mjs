// La recepción pública está en worker.mjs. El seguimiento se reserva al operador.
import {address, company, ruc} from '../studio/legal.mjs';
const bytes = new TextEncoder();
const fields = ['name','documentType','documentNumber','address','email','phone','guardian',
  'kind','item','service','currency','amount','detail','request'];
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const hex = buf => [...new Uint8Array(buf)].map(n=>n.toString(16).padStart(2,'0')).join('');
const unhex = s => Uint8Array.from(s.match(/../g), x=>parseInt(x,16));
const folio = id => 'PD-WEB-'+String(id).padStart(8,'0');
function clean(input) {
  if (!input || Object.getPrototypeOf(input)!==Object.prototype ||
      typeof input.requestId!=='string' || !uuid.test(input.requestId) || typeof input.minor !== 'boolean' ||
      Object.keys(input).some(k=>![...fields,'requestId','minor'].includes(k))) throw Error('INVALID');
  const p = {minor:input.minor};
  for (const key of fields) {
    const value=input[key];
    const max = ({name:120,address:300,service:300,email:254,documentNumber:24,detail:2500,request:2500})[key] ?? 200;
    if (typeof value!=='string' || value.length>max || /[\x00-\x08\x0B-\x1F\x7F]/.test(value) ||
        (!['detail','request'].includes(key)&&/[\r\n]/.test(value)) ||
        (!value.trim() && (key!=='guardian'||p.minor))) throw Error('INVALID');
    p[key]=value.trim();
  }
  if ((!p.minor && p.guardian) || !['DNI','CE','Pasaporte','Otro'].includes(p.documentType) ||
     (p.documentType==='DNI' && !/^\d{8}$/.test(p.documentNumber)) ||
     !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(p.email) ||
     !/^\+?[\d ()-]{7,25}$/.test(p.phone) || p.phone.replace(/\D/g,'').length<7 ||
     !['Reclamo','Queja'].includes(p.kind) || !['Producto','Servicio'].includes(p.item) ||
     !['PEN','USD'].includes(p.currency) || !/^(0|[1-9]\d{0,8})(\.\d{1,2})?$/.test(p.amount)) throw Error('INVALID');
  return p;
}

export function receipt(number, created, p) {
  const date = new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',dateStyle:'long',timeStyle:'medium'}).format(new Date(created));
  return [
    'HOJA DE RECLAMACIÓN · '+number, 'Power Digital · powerdigital.pe', company, 'RUC '+ruc, address,
    date+' (Lima)', '', '1. Consumidor', p.name, p.documentType+' '+p.documentNumber,
    p.address, p.phone, p.email, p.minor?'Representante · '+p.guardian:'Mayor de edad',
    '', '2. '+p.item, p.service, 'Monto reclamado · '+p.currency+' '+p.amount,
    '', '3. '+p.kind, p.detail, 'Pedido',p.request,
    '', '4. Acciones u observaciones del proveedor', 'Pendientes de atención.',
    'Respuesta en un máximo de 15 días hábiles improrrogables.',
    'Esta hoja no inicia un procedimiento sancionador ni impide acudir a otras vías de solución.'
  ].join('\n');
}

export async function book({db, encryptionKey, fingerprintKey, notify, now=()=>new Date().toISOString()}) {
  if (![encryptionKey,fingerprintKey].every(k=>k instanceof Uint8Array && k.length===32) ||
      hex(encryptionKey)===hex(fingerprintKey)) throw Error('CONFIG');
  const aes=await crypto.subtle.importKey('raw',encryptionKey,'AES-GCM',false,['encrypt','decrypt']);
  const mac=await crypto.subtle.importKey('raw',fingerprintKey,{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const digest=async data=>hex(await crypto.subtle.sign('HMAC',mac,bytes.encode(JSON.stringify(data))));
  async function seal(value, context) {
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes.encode(context)},aes,bytes.encode(JSON.stringify(value)));
    return hex(iv)+hex(data);
  }
  async function open(text,context) {
    const params={name:'AES-GCM',iv:unhex(text.slice(0,24)),additionalData:bytes.encode(context)};
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(params,aes,unhex(text.slice(24)))));
  }
  const statement=(sql,...args)=>db.prepare(sql).bind(...args);
  const lookup=id=>statement('SELECT * FROM sheets WHERE request_id=?',id).first();
  const context=(id,created)=>'PD-WEB/v1/'+id+'/'+created;
  const result=(row,p)=>({number:folio(row.id),created:row.created,consumer:row.consumer,
    operator:row.operator,status:row.status,receipt:receipt(folio(row.id),row.created,p)});
  async function send(row,p,role) {
    if (!notify) return;
    // role proviene de la lista fija interna. Un solo proceso reclama cada envío.
    const claim=await statement(`UPDATE sheets SET ${role}='sending' WHERE id=? AND ${role}='pending'`,row.id).run();
    if(claim.meta.changes!==1)return;
    const number=folio(row.id);
    let state='unknown';
    try {
      const accepted = await notify(role==='consumer'
        ? {role,number,to:p.email,text:receipt(number,row.created,p)}
        : {role,number,text:'Revisar hoja '+number+' en el Libro.'});
      state=accepted===true?'accepted':accepted===false?'failed':'unknown';
    } catch { /* No reintentar a ciegas tras un timeout. */ }
    await statement(`UPDATE sheets SET ${role}=? WHERE id=? AND ${role}='sending'`,state,row.id).run();
  }
  return {
    async register(input) {
      const p=clean(input);
      const id=input.requestId.toLowerCase();
      const fingerprint=await digest(p);
      const created=now();
      const sealed=await seal({p,copy:receipt('FOLIO',created,p)},context(id,created));
      // Una sola sentencia para evitar folios duplicados o huecos en reintentos.
      const insert=await statement(
        'INSERT INTO sheets(request_id,fingerprint,created,sealed) SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM sheets WHERE request_id=?)',
        id,fingerprint,created,sealed,id).run();
      const row=await lookup(id);
      if(row.fingerprint!==fingerprint)throw Error('CONFLICT');
      if(insert.meta.changes===0)return this.recover(id);
      if(insert.meta.changes===1){
        await Promise.allSettled(['consumer','operator'].map(role=>send(row,p,role)));
      }
      // Un fallo del correo o de su actualización no anula la recepción.
      try { return result(await lookup(id),p); }
      catch { return {...result(row,p),consumer:'unknown',operator:'unknown'}; }
    },
    // Solo para operador autorizado. No exponer por HTTP.
    async recover(id) {
      const row=await lookup(id);
      if(!row)throw Error('NOT_FOUND');
      const {p,copy}=await open(row.sealed,context(id,row.created));
      if(await digest(p)!==row.fingerprint)throw Error('INTEGRITY');
      return {...result(row,p),receipt:copy.replace('FOLIO',folio(row.id))};
    },
    async addFollowUp(id,note,kind='review') {
      const row=await lookup(id);
      if(!row||!['review','response'].includes(kind)||typeof note!=='string'||!note.trim()||note.length>3000)throw Error('INVALID');
      const created=now();
      // El disparador registra el estado en la misma transacción que su evidencia.
      const suffix=kind==='review'?'/note':'/response';
      await statement('INSERT INTO follow_up(sheet_id,created,sealed,kind) VALUES(?,?,?,?)',
        row.id,created,await seal(note,context(id,created)+suffix),kind).run();
    },
    // Vista mínima para conciliación. Sin datos de contacto ni contenido descifrado.
    async pending(after=0) {
      if(!Number.isSafeInteger(after)||after<0)throw Error('INVALID');
      const {results}=await statement(
        "SELECT id,request_id,created,consumer,operator,status FROM sheets WHERE id>? AND (status!='responded' OR consumer!='accepted' OR operator!='accepted') ORDER BY id LIMIT 100",after).all();
      return results.map(({id,...row})=>({...row,number:folio(id),cursor:id}));
    },
    async history(id) {
      const row=await lookup(id);
      if (!row)throw Error('NOT_FOUND');
      const {results}=await statement('SELECT created,sealed,kind FROM follow_up WHERE sheet_id=? ORDER BY id',row.id).all();
      return Promise.all(results.map(async n=>({created:n.created,kind:n.kind,
        note:await open(n.sealed,context(id,n.created)+(n.kind==='review'?'/note':'/response'))})));
    }
  };
}
