// Prueba aislada de navegador → Worker → SQLite. Todos los servicios externos se sustituyen.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const site='https://powerdigital.pe',path='/libro-de-reclamaciones/';
const origin='https://powerdigital-libro.example.workers.dev';
module.exports=async function checkBook(){
  const {bookPage}=await import('./integration.mjs');
  const {protect}=await import('../studio/security.mjs');
  const {handle}=await import('./worker.mjs');
  const {local,keys,sample}=await import('./local.mjs');
  const html=protect('<!doctype html><html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    bookPage('<a href="#inicio">Power Digital</a>',{origin,sitekey:'example_public_sitekey'}));
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const width of [360,390,768,1024,1440]){
      const ctx=await browser.newContext({viewport:{width,height:870},serviceWorkers:'block',reducedMotion:'reduce'});
      const {db,sql}=local(),keysForTest=keys(),record=sample();
      const env={BOOK_DB:db,BOOK_ENABLED:'on',APPROVED_SERIES:'PD-WEB',TURNSTILE_SECRET:crypto.randomUUID(),
        BOOK_ENCRYPTION:Buffer.from(keysForTest.encryptionKey).toString('hex'),
        BOOK_HMAC:Buffer.from(keysForTest.fingerprintKey).toString('hex'),
        BOOK_LIMITER:{limit:async()=>({success:true})},MAIL_ENABLED:'on',BREVO_API_KEY:crypto.randomUUID()};
      let loads=0,attempts=[],out=[],errors=[];
      const service=async(url,options)=>{
        if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
          return Response.json({success:true,hostname:'powerdigital.pe',action:'pd_book'});
        }
        assert.equal(url,'https://api.brevo.com/v3/smtp/email');
        const to=JSON.parse(options.body).to[0].email;
        out.push(to);
        return to===record.email?Response.json({},{status:400}):Response.json({messageId:crypto.randomUUID()},{status:201});
      };
      await ctx.route('**/*',async route=>{
        const req=route.request(),url=new URL(req.url());
        if(url.origin==='https://challenges.cloudflare.com'){
          loads++;
          return route.fulfill({contentType:'text/javascript',
            body:"window.turnstile={render:(id,opts)=>{if(opts.action!=='pd_book')throw Error('wrong action');window.renew=()=>opts.callback(crypto.randomUUID());window.renew();return 1;},reset:()=>window.renew()}"});
        }
        if(url.origin===origin){
          const init={method:req.method(),headers:{Origin:site,'CF-Connecting-IP':'192.0.2.10','Content-Type':'application/json'}};
          if(req.method()==='POST'){init.body=req.postData();attempts.push(req.postDataJSON());}
          const r=await handle(new Request(req.url(),init),env,service);
          // Se pierde la primera respuesta después de persistir y notificar.
          if(req.method()==='POST'&&attempts.length===1)return route.abort();
          return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()});
        }
        if(url.origin!==site||req.method()!=='GET'||url.search){errors.push('Solicitud no autorizada');return route.abort();}
        if(url.pathname===path)return route.fulfill({contentType:'text/html',body:html});
        if(url.pathname==='/libro.js')return route.fulfill({path:'backend/client.js',contentType:'text/javascript'});
        if(url.pathname==='/libro.css')return route.fulfill({path:'backend/client.css',contentType:'text/css'});
        if(['/legal.css','/studio.css','/brand.js'].includes(url.pathname))return route.fulfill({path:join('dist',url.pathname)});
        return route.fulfill({status:204});
      });
      try{
        const p=await ctx.newPage();
        p.setDefaultTimeout(5500);
        p.on('pageerror',e=>errors.push(e.message));
        await p.goto(site+path);
        assert.equal(loads,0);
        await p.locator('#open-sheet').press('Enter');
        await p.waitForFunction(()=>!document.querySelector('#pd-book [type=submit]').disabled);
        const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Ancho '+width);
        await fits();
        assert.equal(loads,1);
        for(const key of ['name','address','documentNumber','email','phone','service','amount','detail','request']){
          await p.locator('[name="'+key+'"]').fill(record[key]);
        }
        await p.locator('[name=minor]').check();
        assert(await p.locator('[name=guardian]').isVisible());
        await p.locator('[name=guardian]').fill('Representante ficticio');
        const submit=p.locator('#pd-book [type=submit]');
        await submit.press('Enter');
        await p.getByText(/No pudimos confirmar/).waitFor();
        assert.equal(await p.locator('[name=detail]').inputValue(),record.detail);
        await submit.press('Enter');
        await p.locator('#sheet-copy').waitFor();
        await fits();
        assert.equal(attempts.length,2);
        assert.equal(attempts[0].requestId,attempts[1].requestId);
        assert.notEqual(attempts[0].token,attempts[1].token);
        assert.equal(sql.prepare('SELECT count(*) AS n FROM sheets').get().n,1);
        assert.deepEqual(out.sort(),['info@powerdigital.pe',record.email].sort());
        assert((await p.locator('#pd-book [role=status]').innerText()).includes('pendiente'));
        assert((await p.locator('#sheet-copy pre').innerText()).includes('PD-WEB-00000001'));
        const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#sheet-copy a').press('Enter')]);
        assert.equal(dl.suggestedFilename(),'PD-WEB-00000001.txt');
        await p.emulateMedia({media:'print'});
        assert(await p.locator('#sheet-copy pre').isVisible());
        assert(!(await p.locator('#sheet-copy button').isVisible()));
        assert.equal(p.url(),site+path);
        assert.deepEqual(errors,[]);
        console.log('Libro · reintento, aviso parcial, folio único y constancia',width);
      }finally{await ctx.close();sql.close();}
    }
  }finally{await browser.close();}
};
