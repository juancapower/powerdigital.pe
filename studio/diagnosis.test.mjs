import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {questions,quiz,recommendations} from './diagnosis.mjs';

import {offer} from './offer.mjs';
const expected=['PMVIS','PMMKTIT','PMSTART','PMFLEXE','PMFLEX','PMELITE','PMGROW','PKID','PKREEL3','PKCAP','TECH','SINGLE'];
const products=recommendations(offer);

test('Cada ruta del diagnóstico entrega una solución vigente en tres pasos',()=>{
 const found=new Set(),visited=new Set();
 function walk(key,path){
  const node=questions[key];
  if(!node){
   assert.equal(path.length,3,key);
   assert(expected.includes(key),key);
   const {name,scope,why,href,alternative}=products[key];
   assert(name&&why&&scope.length>=2);
   assert(scope.every(line=>typeof line==='string'&&line.trim()&&!/undefined|null/.test(line)));
   assert.match(href,/^(#[a-z0-9-]+|\/consultoria-ti\/|\/servicios\/catalogo\/)$/);
   if(alternative)assert(products[alternative[1]]&&alternative[1]!==key);
   found.add(key);
   return;
  }
  assert(path.length<3&&!path.includes(key),key);
  assert(node.title&&node.options.length>=2);
  assert.equal(new Set(node.options.map(([label])=>label)).size,node.options.length);
  visited.add(key);
  for(const [label,next] of node.options){
   assert(label&&next);
   walk(next,[...path,key]);
  }
 }
 assert.equal(questions.start.options.length,9);
 walk('start',[]);
 assert.deepEqual(visited,new Set(Object.keys(questions)));
 assert.deepEqual(found,new Set(expected));
 assert.deepEqual(found,new Set(Object.keys(products)));
});

test('El diagnóstico usa claves estables y solo datos públicos de la oferta',()=>{
 const reordered={...offer,plans:[...offer.plans].reverse(),packs:[...offer.packs].reverse()};
 assert.deepEqual(recommendations(reordered),products);
 const html=quiz(offer);
 assert(html.includes('id="previous"')&&html.includes('id="again"')&&html.includes('data-draft'));
 for(const entry of [...offer.plans,...offer.packs]){
  assert.equal(products[entry.id].href,'#'+entry.slug);
  assert.equal(products[entry.id].name,entry.name);
  assert(html.includes(entry.name));
 }
 const client=readFileSync(new URL('./diagnosis.js',import.meta.url),'utf8');
 assert(!/fetch\(|localStorage|sessionStorage|sendBeacon|\.submit\(|\.requestSubmit\(|gtag\(/.test(client));
 assert(!/docs\.google\.com|white\s*label|S\/\s*\d|USD\s*\d|\$\s*\d|\d+%|tarifa|descuento/i.test(html));
});
