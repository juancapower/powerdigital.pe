import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {bookRelease} from '../backend/integration.mjs';
import {release} from '../leads/integration.mjs';
import {protect} from './security.mjs';
import {company,ruc,version,pages} from './legal.mjs';

const read = path => readFileSync('dist/'+path,'utf8');
const files = readdirSync('dist',{recursive:true}).map(x=>x.replaceAll('\\','/'));
test('CSP temprana y recursos con orígenes limitados en todas las páginas',()=>{
  for(const file of files.filter(x=>x.endsWith('.html'))){
    const html=read(file);
    const policy=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
    const bridge=file==='medicion/index.html';
    assert(policy && html.indexOf(policy)<html.indexOf(bridge?'<script':'<link'));
    assert.equal(policy.includes('https://www.googletagmanager.com/gtag/js'),bridge,file);
    assert.equal(policy.includes('https://www.google-analytics.com'),bridge,file);
    if(bridge){
      assert(!html.includes('<form')&&html.includes('noindex')&&html.includes('no-referrer'));
      assert(!read('sitemap.xml').includes('/medicion/'));
    }
    assert(policy.includes("default-src 'none'") && policy.includes("base-uri 'none'"));
    const library=file==='recursos/index.html';
    const commercial=library||file==='consultoria-ti/index.html'||file==='index.html'||/^servicios\/(?:[a-z]+\/)?index\.html$/.test(file);
    assert.equal(policy.split('; ').find(v=>v.startsWith('frame-src ')).includes('https://powerdigital.pe/medicion/'),commercial,file);
    assert.equal(html.includes('src="/preferences.js"'),commercial,file);
    assert.equal(html.includes('id="pd-choices"'),commercial,file);
    for(const origin of ['https://tracker.metricool.com/c3po.jpg','https://www.facebook.com/tr']){
      assert.equal(policy.split('; ').find(s=>s.startsWith('img-src ')).includes(origin),commercial,file);
      assert(!html.replace(policy,'').includes(origin));
    }
    const hasBook=file==='libro-de-reclamaciones/index.html'&&!!bookRelease;
    assert.equal(html.includes('data-book-worker='),hasBook);
    assert.equal(html.includes('src="/libro.js"'),hasBook);
    const active=hasBook?bookRelease:((library||html.includes('id="brief"'))&&release);
    if(hasBook)assert(!html.includes('id="brief"')&&!html.includes('powerdigital-leads.'));
    const allowed=active?'https://challenges.cloudflare.com':null;
    const scripts=policy.split('; ').find(v=>v.startsWith('script-src '));
    assert(scripts);
    if(bridge)assert.equal(scripts,'script-src https://powerdigital.pe/medicion/ga.js https://www.googletagmanager.com/gtag/js');
    else assert(!/unsafe-|https?:|\*/.test(active?scripts.replace(allowed,''):scripts));
    if(active){
      assert(scripts.includes(allowed));
      assert(policy.includes('connect-src '+active.origin+' '+allowed));
      assert(policy.includes("form-action 'none'"));
      assert(!html.includes('sibforms.com'));
    }else assert(!policy.includes('challenges.cloudflare.com'));
    assert.equal(policy.includes('https://calendar.google.com'),file==='agenda/index.html');
    assert.equal(policy.includes('sibforms.com'),!release&&html.includes('id="brief"'));
    assert(!/\b(src|href|action)="http:\/\//i.test(html));
    assert(html.includes('name="referrer"'));
  }
  for (const injected of ['<script>alert(1)</script>','<img onerror="alert(1)">','<script src="https://example.invalid/x.js"></script>']){
    assert.throws(()=>protect('<head></head>'+injected));
  }
});
test('Los avisos y el formulario separan la atención de la publicidad',()=>{
  for (const file of files.filter(x=>/\.(html|js|css)$/.test(x))){
    const html = read(file);
    if(file!=='preferences.js')assert(!/facebook\.com\/tr|tracker\.metricool|1462180722314485|97f8fdb4fb3663fc9cadc3122a14de7e/i.test(html.replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/,'')),file);
    assert(!/fbq\s*\(|fbevents\.js|beTracker|Power Digital E\.I\.R\.L\./i.test(html));
    if(!['medicion/index.html','medicion/ga.js'].includes(file))assert(!/googletagmanager|google-analytics/.test(html),file);
    if(!html.includes('id="brief"'))continue;
    assert(html.includes(company)&&html.includes(ruc));
    assert(html.includes('<a href="/privacidad/" data-privacy>'));
    assert(!html.match(/<input[^>]+type="checkbox"[^>]+checked/));
    const form=html.match(/<form id="brief"[\s\S]+?<\/form>/)[0];
    assert.equal(form.match(/type="checkbox"/g)?.length,1);
    assert(form.includes('name="PD_RESPUESTA" value="1" type="checkbox" required'));
    // The catalog's anonymous options are never form fields.
    for(const [input] of html.replace(form,'').matchAll(/<input[^>]+type="checkbox"[^>]*>/g)){
      if(!/id="pd-(analytics|ads)"/.test(input))assert.equal(file,'servicios/catalogo/index.html');
      assert(!/\s(name|form|required|checked)\b/.test(input));
    }
    for(const key of [...Object.keys(pages),'libro-de-reclamaciones'])assert(html.includes('href="/'+key+'/"'));
  }
  const policy=read('privacidad/index.html');
  assert(policy.includes(version)&&policy.includes('id="arco"')&&policy.includes('PJ-2026-7093'));
  assert(read('agenda/index.html').indexOf('/privacidad/') < read('agenda/index.html').indexOf('<iframe'));
  const book=read('libro-de-reclamaciones/index.html');
  assert(book.includes('solicitud-de-atencion.txt') && read('solicitud-de-atencion.txt').includes(ruc));
  assert(book.includes('mailto:info@powerdigital.pe')&&!book.includes('sibforms'));
  assert.equal(book.includes('registro automático de hojas aún no está disponible'),!bookRelease);
  assert.equal(book.includes('<form'),!!bookRelease);
  if(bookRelease){
    assert(book.includes('data-book-worker="'+bookRelease.origin+'" data-sitekey="'+bookRelease.sitekey+'"'));
    assert(book.includes('id="open-sheet" disabled')&&book.includes('id="sheet-copy" hidden'));
    assert.equal(read('libro.js'),readFileSync('backend/client.js','utf8'));
    assert.equal(read('libro.css'),readFileSync('backend/client.css','utf8'));
  }
  assert(!files.some(x=>/\.sql$|\.mjs$|\.env|\.sqlite|backend|Espacios-Power/i.test(x)));
});
test('El despliegue sigue en main y las acciones quedan fijadas a un commit',()=>{
  for (const name of ['estudio','deploy']) {
    const yml=readFileSync('.github/workflows/'+name+'.yml','utf8');
    for(const [,action] of yml.matchAll(/uses: (\S+)/g))assert(action.startsWith('./')||/@[a-f0-9]{40}$/.test(action));
    assert(!/pull_request_target|contents: write|secrets: inherit/.test(yml));
    if(name==='deploy')assert(yml.includes("github.ref == 'refs/heads/main'"));
    else assert(!yml.includes(': write'));
  }
});
