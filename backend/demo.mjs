// Solo para revisión local. No usa cuentas, credenciales persistentes ni servicios de terceros.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {address,company,ruc,version} from '../studio/legal.mjs';
import {book} from './book.mjs';
import {keys,local,sample} from './local.mjs';

const file=name=>readFileSync(new URL(name,import.meta.url),'utf8');

export async function demo(port=0) {
  const {db,sql}=local();
  const store=await book({db,...keys(),notify:async()=>false});
  const {requestId,...fields}=sample();
  const html=file('preview.html').replace("default-src 'none';","default-src 'none'; connect-src 'self';")
    .replace('<script src="/preview.js"', '<script src="/local.js" defer></script><script src="/preview.js"')
    .replace('Solo datos ficticios.', 'Prueba local · '+version+'. Los datos personales de ejemplo están bloqueados. Puedes elegir el tipo de solicitud y descargar la hoja ficticia.')
    .replace('Esta prueba no genera','Este ejercicio no genera');
  const script=`window.testProvider=${JSON.stringify(company+' RUC '+ruc+' · '+address)};
const example=${JSON.stringify(fields)};
const sheet=document.querySelector('form');
for(const [key,value] of Object.entries(example)){
  const input=sheet.elements[key];
  if(input.type==='checkbox')input.checked=value;
  else input.value=value;
  if(input.tagName==='INPUT'||input.tagName==='TEXTAREA')input.readOnly=true;
}
sheet.elements.minor.disabled=true;
sheet.elements.documentType.disabled=true;
window.simulateBook=async ({requestId,kind,item,currency})=>{
  const res=await fetch('/simulate',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({requestId,kind,item,currency})});
  if(!res.ok)throw Error('SIMULATION');
  return res.json();
};`;
  const assets=new Map([
    ['/', ['text/html',html]],
    ['/preview.css',['text/css',file('preview.css')]],
    ['/preview.js',['text/javascript',file('preview.js')]],
    ['/local.js',['text/javascript',script]]
  ]);
  const server=createServer(async(req,res)=>{
    const host='127.0.0.1:'+server.address().port;
    function send(status,type,body=''){
      res.writeHead(status,{'Content-Type':type+';charset=utf-8','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',
        'Content-Security-Policy':"frame-ancestors 'none'",'Referrer-Policy':'no-referrer'});
      res.end(body);
    }
    if(req.headers.host!==host)return send(403,'text/plain');
    if(req.method==='GET'&&assets.has(req.url))return send(200,...assets.get(req.url));
    if(req.method!=='POST'||req.url!=='/simulate')return send(404,'text/plain');
    if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,'text/plain');
    try{
      let raw='';
      for await(const chunk of req){
        raw+=chunk;
        if(raw.length>400)return send(413,'text/plain');
      }
      const input=JSON.parse(raw);
      if(!input||Object.keys(input).sort().join(',')!=='currency,item,kind,requestId')throw Error('INVALID');
      const row=await store.register({...fields,...input});
      send(200,'application/json',JSON.stringify(row));
    }catch{send(400,'text/plain');}
  });
  server.on('close',()=>sql.close());
  await new Promise((resolve,reject)=>server.once('error',reject).listen(port,'127.0.0.1',resolve));
  return server;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const server=await demo(4387);
  console.log('Libro de prueba en http://127.0.0.1:'+server.address().port+'/');
}
