const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
module.exports=async browser=>{
 const key='pd.choices.v1',base='https://powerdigital.pe';
 const metricool='tracker.metricool.com',meta='www.facebook.com';
 for(const width of [320,390,1440]){
   const ctx=await browser.newContext({viewport:{width,height:780},reducedMotion:'reduce'});
   try{
    const errors=[],hits=[],tags=[];
    await ctx.route('**/*',async r=>{
      const request=r.request(),u=new URL(request.url());
      if(request.method()!=='GET')errors.push('Método no autorizado');
      if([metricool,meta].includes(u.hostname)){
        if(request.resourceType()!=='image'||request.headers().referer)errors.push('Tipo o referente incorrecto');
        hits.push(u);
        return r.fulfill({status:204});
      }
      if(u.hostname==='www.googletagmanager.com'){
        if(request.headers().referer||request.resourceType()!=='script'||u.pathname!=='/gtag/js'||
           request.frame().url()!==base+'/medicion/'||!/^\?id=G-[A-Z0-9]+$/.test(u.search))errors.push('Etiqueta inesperada');
        tags.push(u);
        const suffix=u.searchParams.get('id').slice(2);
        return r.fulfill({contentType:'text/javascript',body:
          "window.testTag=true;document.cookie='pd_ga=a; Path=/medicion/; Secure';document.cookie='pd_ga_"+suffix+"=b; Path=/medicion/; Secure';"});
      }
      if(/facebook|metricool|analytics|googletagmanager/.test(u.hostname))errors.push(u.hostname);
      if(u.origin!==base)return r.abort();
      const file=path.join('dist',u.pathname,u.pathname.endsWith('/')?'index.html':'');
      // Durante la configuración se prueba en memoria sin publicar un identificador ficticio.
      if(['/preferences.js','/medicion/ga.js'].includes(u.pathname)){
        const body=fs.readFileSync(file,'utf8').replace("measurement=''","measurement='G-TEST000000'").replace("id=''","id='G-TEST000000'");
        return r.fulfill({contentType:'text/javascript',body});
      }
      return fs.existsSync(file)?r.fulfill({path:file}):r.abort();
    });
    const page=await ctx.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/violates.*content security policy/i.test(m.text()))errors.push(m.text())});
    const visible=id=>page.locator('#pd-'+id).isVisible();
    const click=id=>page.locator('#pd-'+id).click();
    const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    async function expectHits(hosts,route='/'){
      for(let i=0;i<50&&hits.length<hosts.length;i++)await page.waitForTimeout(30);
      assert.deepEqual(hits.map(u=>u.hostname).sort(),hosts.sort());
      for(const u of hits){
        const analytics=u.hostname===metricool;
        assert.equal(u.pathname,analytics?'/c3po.jpg':'/tr');
        assert.equal(u.protocol,'https:');
        assert.deepEqual(Object.fromEntries(u.searchParams),analytics?
          {hash:'97f8fdb4fb3663fc9cadc3122a14de7e',u:base+route,bw:String(width),bh:'780'}:
          {id:'1462180722314485',ev:'PageView',dl:base+route});
      }
      hits.length=0;
    }
    await page.goto(base+'/?email=private%40example.org#private',{referer:base+'/private/'});
    assert(await visible('choices'));assert.equal(await read(),null);
    await click('edit');
    assert(!await page.isChecked('#pd-analytics')&&!await page.isChecked('#pd-ads'));
    assert(await page.evaluate(()=>{const b=document.querySelector('#pd-choices');return b.scrollWidth<=b.clientWidth}));
    await page.locator('#pd-choices').screenshot({path:'verificacion/choices'+width+'.png'});
    await expectHits([]);assert.equal(tags.length,0);
    await click('analytics');await click('save');
    assert((await read()).analytics&&!(await read()).ads);
    await expectHits([metricool]);
    const bridge=()=>page.frames().find(f=>f.url()===base+'/medicion/');
    for(let i=0;i<60&&!tags.length;i++)await page.waitForTimeout(30);
    assert.equal(tags.length,1,JSON.stringify(errors));
    const frame=bridge();
    assert.equal(await frame.evaluate(()=>document.forms.length),0);
    assert.equal(await page.evaluate(()=>typeof window.dataLayer),'undefined');
    const commands=()=>frame.evaluate(()=>dataLayer.map(args=>Array.from(args)));
    const signal=(event,item)=>page.evaluate(detail=>document.dispatchEvent(new CustomEvent('power:journey',{detail})),{event,item});
    await signal('form_submit','private');
    await signal('plan_view','private');
    await signal('plan_view','PMFLEX');
    await signal('whatsapp_click','private@example.org');
    await signal('booking_start','private');
    await signal('diagnostic_start');
    await signal('diagnostic_complete');
    await frame.waitForFunction(()=>dataLayer.length>=10);
    const layer=await commands();
    assert(!JSON.stringify(layer).includes('private'));
    assert.equal(layer[0][2].ad_storage,'denied');
    assert.deepEqual(layer.slice(0,4).map(x=>x[0]),['consent','set','js','config']);
    assert.deepEqual(layer[1][1],layer[3][2]);
    assert.equal(layer[1][1].page_location,base+'/');
    assert.equal(layer[1][1].page_referrer,'');
    assert.equal(layer[1][1].cookie_path,'/medicion/');
    assert.equal(layer[1][1].cookie_prefix,'pd');
    assert.equal(layer[1][1].send_page_view,false);
    assert.deepEqual(layer.slice(4).map(x=>x[1]),['page_view','plan_view','whatsapp_click','booking_start','diagnostic_start','diagnostic_complete']);
    assert.equal((await ctx.cookies()).filter(c=>c.name.startsWith('pd_ga')).length,2);
    await ctx.addCookies(['_ga','_ga_'+tags[0].searchParams.get('id').slice(2)].map(name=>({
      name,value:'legacy',path:'/',domain:'.powerdigital.pe',secure:true
    })));
    await click('open');await click('analytics');await click('ads');await click('save');
    await expectHits([meta]);assert(!bridge());
    assert(!(await ctx.cookies()).some(c=>c.name.includes('_ga')));
    await page.reload();await expectHits([meta]);assert.equal(tags.length,1);
    await click('open');await click('no');await page.reload();
    assert(!(await read()).analytics&&!(await read()).ads);
    await expectHits([]);
    await click('open');await click('yes');await expectHits([meta,metricool]);
    await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
    await page.locator('#brief input[type="email"]').first().fill('private@example.org');
    await expectHits([]);
    for(const route of ['/consultoria-ti/','/servicios/','/servicios/catalogo/',...width===1440?['marca','estrategia','video','web','contenido'].map(x=>'/servicios/'+x+'/'):[]]){
      await page.goto(base+route+'?secret=private#contacto');
      await expectHits([meta,metricool],route);
    }
    await page.goto(base+'/recursos/?secret=private');
    await expectHits([metricool,meta],'/recursos/');
    await bridge().waitForFunction(()=>window.testTag);
    await signal('resource_download','private');
    for(let i=0;i<2;i++)await signal('resource_download','kit-de-marca-personal');
    await bridge().waitForFunction(()=>dataLayer.length>=6);
    assert.deepEqual(await bridge().evaluate(()=>dataLayer.slice(5).map(args=>args[2].resource_id)),['kit-de-marca-personal']);
    for(let i=0;i<30&&hits.length<2;i++)await page.waitForTimeout(30);
    assert.equal(hits.length,2);hits.length=0;
    const prior=tags.length;
    for(const route of ['/medicion/','/cookies/','/agenda/','/libro-de-reclamaciones/','/anatoliazapata/','/privacidad/','/404.html']){
      await page.goto(base+route);assert(!await visible('choices'));await expectHits([]);
    }
    await page.goto(base+'/#preferencias');assert(await visible('options'));await expectHits([]);
    assert.equal(tags.length,prior);
    const tab=await ctx.newPage();await tab.goto(base);await expectHits([metricool,meta]);
    await click('no');await tab.click('#pd-open');assert(!await tab.isChecked('#pd-ads'));
    await tab.close();
    await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({version:2,time:Date.now(),analytics:true,ads:true})),key);
    await page.goto(base);assert(await visible('choices'));assert.equal(await read(),null);
    await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({version:3,time:Date.now()-90*86400000,analytics:true,ads:true})),key);
    await page.goto(base);assert(await visible('choices'));assert.equal(await read(),null);
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
    await page.goto(base);await click('yes');assert.match(await page.innerText('#pd-choice-status'),/desactivada/);
    await expectHits([]);assert.deepEqual(errors,[]);
   }finally{await ctx.close()}
 }
 console.log('Elecciones independientes, rutas, minimización, revocación y caducidad de 90 días OK');
};
