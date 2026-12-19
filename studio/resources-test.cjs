const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
module.exports=async browser=>{
 const base='https://powerdigital.pe', {resources}=await import('../leads/resources.mjs');
 for(const width of [320,390,820,1440]){
  const ctx=await browser.newContext({viewport:{width,height:860},reducedMotion:'reduce'});
  try{
   const errors=[],hits=[],emails=[];
   await ctx.route('**/*',async r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.origin===base){
      const file=path.join('dist',u.pathname,u.pathname.endsWith('/')?'index.html':'');
      if(!fs.existsSync(file))errors.push(u.pathname);
      return r.fulfill({path:file});
    }
    if(u.hostname==='challenges.cloudflare.com')return r.fulfill({contentType:'text/javascript',body:
      'window.turnstile={render:(id,o)=>{o.callback("ficticio");return 1},remove:()=>{}}'});
    if(u.hostname.endsWith('.workers.dev')){
      const headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
      if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
      if(u.pathname!=='/v1/resources')errors.push(u.pathname);
      emails.push(req.postDataJSON());
      return r.fulfill({headers,json:{status:'received'}});
    }
    if(/facebook|metricool/.test(u.hostname)){
      if(req.headers().referer||u.search.includes('private'))errors.push('Datos privados');
      hits.push(u);return r.fulfill({status:204});
    }
    return r.abort();
   });
   const page=await ctx.newPage();
   page.setDefaultTimeout(6000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(/violates.*content security policy/i.test(m.text()))errors.push(m.text().slice(0,180))});
   await page.goto(base+'/recursos/?private=1');
   assert.deepEqual(hits,[]);
   await page.click('#pd-no');
   await page.reload();
   await page.screenshot({path:'verificacion/recursos'+width+'.jpg',fullPage:true,quality:80});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert(await page.evaluate(()=>[...document.querySelectorAll('.jacket img')].every(i=>i.naturalWidth===1080)));
   for(const {id,file,title} of resources){
    const article=page.locator('#'+id);
    await article.locator('summary').click();
    await article.locator('[data-send]').click();
    assert.equal(await page.innerText('#guide-title'),title);
    assert(await page.locator('#mail').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await page.fill('#resource-email','private@example.org');
    await page.check('#mail input[type=checkbox]');
    await page.click('#mail button[type=submit]');
    await page.getByText(/en camino/).waitFor();
    assert.equal(emails.at(-1).resource,id);
    await page.keyboard.press('Escape');
    const download=async()=>{
      const [d]=await Promise.all([page.waitForEvent('download'),article.locator('[data-pdf]').click()]);
      assert.equal(d.suggestedFilename(),file+'.pdf');
      assert(fs.readFileSync(await d.path()).equals(fs.readFileSync('studio/books/'+file+'.pdf')));
    };
    await download();
    assert.deepEqual(hits,[]);
   }
   await page.click('#pd-open');await page.click('#pd-yes');
   await page.reload();hits.length=0;
   for(const {id,file} of resources){
    const item=page.locator('#'+id+' [data-pdf]');
    for(let i=0;i<2;i++)await Promise.all([page.waitForEvent('download'),item.click()]);
    for(let i=0;i<40&&hits.length<2;i++)await page.waitForTimeout(30);
    assert.equal(hits.length,2);
    assert(hits.some(u=>u.searchParams.get('ev')==='DescargaRecurso'&&u.searchParams.get('cd[content_name]')===id));
    assert(hits.some(u=>u.searchParams.get('u')===base+'/recursos/'+file+'.pdf'));
    hits.length=0;
   }
   assert.equal(emails.length,2);assert.deepEqual(errors,[]);
   console.log('Recursos · descargas íntegras, envío simulado, consentimiento y conversiones OK',width);
  }finally{await ctx.close()}
 }
};
