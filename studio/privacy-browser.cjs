// Offline. Serve dist and the test-only Book from memory. Reject every outside request.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base='https://powerdigital.test';
async function test(){
  const {bookRelease}=await import('../backend/integration.mjs');
  const {book}=await import('../backend/book.mjs');
  const {keys,local,sample}=await import('../backend/local.mjs');
  const {company,ruc,address}=await import('./legal.mjs');
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  fs.mkdirSync('verificacion',{recursive:true});
  try{
    for(const width of [320,390,1440]){
      const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
      const errors=[];
      await context.route('**/*',async route=>{
        const req=route.request();
        const u=new URL(req.url());
        if(req.method()!=='GET'||/metricool|facebook|sibforms|drive\.google/.test(u.hostname))errors.push('unexpected '+req.method()+' '+u.hostname);
        if(u.origin==='https://challenges.cloudflare.com')return route.fulfill({contentType:'text/javascript',body:"window.turnstile={render:()=>1}"});
        if(u.origin!==base)return route.abort();
        const demo=['/preview.html','/preview.js','/preview.css'].includes(u.pathname);
        const file=path.join(demo?'backend':'dist',u.pathname,u.pathname.endsWith('/')?'index.html':'');
        if(!fs.existsSync(file))return route.abort();
        return route.fulfill({path:file});
      });
      const page=await context.newPage();
      page.setDefaultTimeout(5000);
      page.on('pageerror',e=>errors.push(e.name));
      page.on('console',m=>{if(/violates.*content security policy/i.test(m.text()))errors.push(m.text().slice(0,180))});
      const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url()+' '+width);
      await page.goto(base+'/');
      await page.locator('form [data-privacy]').press('Enter');
      assert(await page.locator('dialog[open]').isVisible());
      await page.locator('dialog a[href="/privacidad/"]').click();
      assert.equal(page.url(),base+'/privacidad/');
      await fits();
      await page.screenshot({path:'verificacion/legal'+width+'.jpg',quality:85});
      for(const route of ['cookies/','terminos/','aviso-legal/','libro-de-reclamaciones/','agenda/','404.html','servicios/','anatoliazapata/']){
        await page.goto(base+'/'+route);
        await fits();
      }
      const {db,sql}=local();
      const store=await book({db,...keys(),notify:async()=>false});
      const input=sample();
      await page.exposeFunction('simulateBook',data=>store.register(data));
      await page.addInitScript(label=>{window.testProvider=label;window.print=()=>{window.printed=true;};},company+' RUC '+ruc+' · '+address);
      await page.goto(base+'/preview.html');
      await fits();
      for(const k of ['name','documentNumber','address','phone','email','service','amount','detail','request']){
        await page.locator('[name='+k+']').fill(input[k]);
      }
      await page.locator('[name=minor]').press('Space');
      assert(await page.locator('[name=guardian]').isVisible());
      await page.locator('[name=guardian]').fill('Tutor de prueba');
      await page.locator('form button').press('Enter');
      await page.locator('section a').waitFor();
      await fits();
      assert.equal(sql.prepare('SELECT count(*) AS n FROM sheets').get().n,1);
      const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('section a').press('Enter')]);
      assert(fs.readFileSync(await dl.path(),'utf8').includes('PD-WEB-00000001'));
      await page.locator('section button').press('Enter');
      assert(await page.evaluate(()=>window.printed));
      await page.emulateMedia({media:'print'});
      const pdf=await page.pdf({format:'A4'});
      assert(pdf.byteLength>1000);
      assert.equal(await page.locator('pre').isVisible(),true);
      assert.deepEqual(errors,[]);
      sql.close();
      await context.close();
      const disabled=await browser.newContext({javaScriptEnabled:false,viewport:{width,height:760}});
      await disabled.route('**/*',route=>{
        const u=new URL(route.request().url());
        if(u.origin!==base)return route.abort();
        return route.fulfill({path:path.join('dist',u.pathname,u.pathname.endsWith('/')?'index.html':'')});
      });
      const plain=await disabled.newPage();
      plain.setDefaultTimeout(5000);
      await plain.goto(base+'/');
      await plain.locator('form [data-privacy]').click();
      assert(await plain.locator('#arco').isVisible());
      await plain.locator('a[href="/libro-de-reclamaciones/"]').click();
      assert.equal(await plain.locator('form').count(),bookRelease?1:0);
      assert.equal(await plain.locator('form:visible').count(),0);
      assert(await plain.locator('a[download][href="/solicitud-de-atencion.txt"]').isVisible());
      assert(await plain.locator('a[href^="mailto:info@powerdigital.pe"]').first().isVisible());
      if(bookRelease)assert(await plain.locator('#open-sheet').isDisabled());
      await disabled.close();
      console.log('Privacidad, teclado, constancia, impresión y navegación sin JS OK',width);
    }
    await require('./preferences-test.cjs')(browser);
    await require('./resources-test.cjs')(browser);
  }finally{await browser.close();}
}
test().then(()=>require('../backend/browser.cjs')()).catch(e=>{console.error(e);process.exitCode=1});
