// Solo peticiones simuladas. No se contacta con Brevo, Turnstile ni Cloudflare.
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const site='https://powerdigital.pe';
const origin='https://powerdigital-leads.example.workers.dev';
const file=p=>fs.readFileSync(p,'utf8');
async function check(){
 const {protect}=await import('../studio/security.mjs');
 const {integrate,release}=await import('./integration.mjs');
 const {groups}=await import('../studio/config.mjs');
 const paths=['/','/consultoria-ti/','/servicios/','/servicios/catalogo/',...groups.map(([key])=>'/servicios/'+key+'/')];
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const width of [360,390,768,1024,1440]){
   const ctx=await browser.newContext({viewport:{width,height:840},reducedMotion:'reduce'});
   let mode='legacy',attempts=[],statusCalls=0,errors=[];
   await ctx.route('**/*',async r=>{
    const req=r.request(),url=new URL(req.url());
    if(url.origin===(release?.origin||origin)){
      const headers={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Methods':'POST, OPTIONS',
        'Access-Control-Allow-Headers':'Content-Type'};
      if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
      const body=req.postDataJSON();
      if(url.pathname==='/v1/status'){statusCalls++;return r.fulfill({headers,json:{status:'received',requestId:body.requestId}});}
      attempts.push(body);
      if(mode==='network')return r.abort();
      if(mode==='fail')return r.fulfill({status:429,headers,json:{status:'limited'}});
      return r.fulfill({headers,json:{status:'received',requestId:body.requestId}});
    }
    if(url.origin==='https://challenges.cloudflare.com')return r.fulfill({contentType:'text/javascript',
      body:"window.turnstile={render:(id,cfg)=>{window.refresh=()=>cfg.callback(crypto.randomUUID());window.refresh();return 1;},reset:()=>window.refresh()}"});
    if(req.method()!=='GET'||url.hostname.endsWith('sibforms.com'))errors.push('Envío externo');
    if(url.origin!==site)return r.abort();
    if(url.pathname==='/leads.js')return r.fulfill({path:'leads/client.js'});
    if(url.pathname.endsWith('/')){
      let html=file(join('dist',url.pathname,'index.html'));
      if(mode!=='legacy'&&!release){
        html=html.replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/,'');
        html=protect(integrate(html,{origin,sitekey:'exampleonlytest123456'}));
      }
      return r.fulfill({contentType:'text/html; charset=utf-8',body:html});
    }
    return r.fulfill({path:join('dist',url.pathname)});
   });
   const page=await ctx.newPage();
   page.setDefaultTimeout(6000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',e=>{if(/violates.*content security policy/i.test(e.text()))errors.push(e.text().slice(0,120));});
   const form=page.locator('#brief');
   async function fill(){
     await form.locator('[name=PD_NOMBRE]').fill('Prueba');
     await form.locator('[name=EMAIL]').fill('test@example.invalid');
     await form.locator('[name=PD_CONSULTA]').fill('Una idea');
     await form.locator('#ok').check();
   }
   for(const path of paths){
    await page.goto(site+path);
    if(await page.locator('#pd-no').isVisible())await page.locator('#pd-no').click();
    const source=path==='/servicios/catalogo/'||path==='/consultoria-ti/'?'/servicios/':path;
    assert.equal(await form.getAttribute('data-source'),source);
    assert.equal(await form.getAttribute('data-topic'),source.split('/')[2]||'general');
    assert.equal(await form.locator('#ok').evaluate(x=>x.checked),false);
    assert.equal(await form.locator('.other-contact a').count(),2);
    const pos=await form.boundingBox();
    assert(pos.x>=0&&pos.width+pos.x<=width+1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(width===360)await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
    assert(await form.evaluate(f=>f.scrollWidth<=f.clientWidth+1));
   }
   await fill();
   await form.locator('button[type=submit]:enabled').waitFor();
   await ctx.setOffline(true);
   await form.locator('button[type=submit]').press('Enter');
   await form.locator('#status').filter({hasText:'conexión'}).waitFor();
   assert.equal(await form.locator('textarea').inputValue(),'Una idea');
   await ctx.setOffline(false);
   for(const modeName of ['fail','success','network']){
     mode=modeName;
     await page.goto(site+'/servicios/web/');
     await fill();
     await form.locator('button[type=submit]:enabled').waitFor();
     await form.evaluate(f=>{f.requestSubmit();f.requestSubmit()});
     await page.locator('#status').filter({hasText:mode==='fail'?'Espera':'Recibimos'}).waitFor();
     assert.equal(attempts.at(-1).topic,'web');
     assert.equal(attempts.at(-1).path,'/servicios/web/');
     if(mode==='fail')assert.equal(await form.locator('textarea').inputValue(),'Una idea');
   }
   assert.equal(attempts.length,3);assert.equal(statusCalls,1);
   mode='success';
   await page.goto(site+'/consultoria-ti/');
   await fill();
   await form.locator('button[type=submit]:enabled').waitFor();
   await form.evaluate(f=>f.requestSubmit());
   await page.locator('#status').filter({hasText:'Recibimos'}).waitFor();
   assert.equal(attempts.at(-1).message,'Diagnóstico TI · Una idea');
   assert.equal(attempts.at(-1).path,'/servicios/');
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log('Nueve rutas, recepción simulada, reintento y desconexión',width);
  }
 }finally{await browser.close();}
}
check().catch(e=>{console.error(e);process.exitCode=1});
