import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bookPage,bookRelease} from './integration.mjs';
import {legalPage} from '../studio/legal.mjs';
import {attention} from '../studio/attention.mjs';
import {protect} from '../studio/security.mjs';

const config={origin:'https://powerdigital-libro.example.workers.dev',sitekey:'example_public_sitekey'};
test('El canal de contingencia se conserva intacto sin activar el registro',()=>{
  assert.equal(bookPage('marca',null),legalPage(attention,'marca'));
  if(bookRelease===null)assert(!readFileSync('dist/libro-de-reclamaciones/index.html','utf8').match(/turnstile|data-book-worker|libro\.js|libro\.css/i));
});
test('La recepción del Libro admite un único servicio aislado y mantiene el correo de contingencia',()=>{
  const head='<html><head><meta charset="utf-8">';
  for(const origin of ['https://otro.example',config.origin+'/x',config.origin+'?ref=x',config.origin.replace('libro','leads')]){
    assert.throws(()=>bookPage('marca',{...config,origin}));
  }
  assert.throws(()=>bookPage('marca',{...config,sitekey:'<script>'}));
  const doc=head+bookPage('marca',config);
  const page=protect(doc);
  assert(page.includes("connect-src "+config.origin+" https://challenges.cloudflare.com"));
  assert(page.includes("form-action 'none'"));
  assert(page.includes('solicitud-de-atencion.txt')&&page.includes('mailto:info@powerdigital.pe'));
  assert(!/simula|sibforms|metricool|fbevents|registro automático de hojas aún/i.test(page));
  assert.throws(()=>protect(head+'<script defer src="/libro.js"></script>'));
  assert.throws(()=>protect(doc+'<div data-worker="https://powerdigital-leads.example.workers.dev"></div>'));
});
