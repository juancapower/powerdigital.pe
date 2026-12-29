// Automated regression tests for the generated public pages. No emails or external forms are submitted.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const server=spawn(process.execPath,['studio/dev.mjs']);
const root='http://127.0.0.1:4376/';
async function test(){
 await once(server.stdout,'data');
 const {release}=await import('../leads/integration.mjs');
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  mkdirSync('verificacion',{recursive:true});
  for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,700]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.text().startsWith('WebGL ')||/violates.*content security policy/i.test(m.text()))errors.push(m.text())});
    await page.route('https://challenges.cloudflare.com/**',r=>r.fulfill({contentType:'text/javascript',body:"window.turnstile={render:()=>1}"}));
    await page.route('https://*.workers.dev/**',r=>{errors.push('Conexión real de prueba');return r.abort();});
    await page.goto(root,{waitUntil:'domcontentloaded'});
    const check=async name=>{
     await page.evaluate(()=>document.fonts.ready);
     await page.screenshot({path:'verificacion/'+name+width+'.jpg',quality:86});
     const result=await page.evaluate(()=>({
       width:document.documentElement.scrollWidth,
       outside:[...document.querySelectorAll('h1,h2,h3,header a,button,form,input:not(.trap),textarea')].filter(el=>{
         const r=el.getBoundingClientRect();return r.width>0&&(r.left< -1||r.right>innerWidth+1)
       }).map(el=>el.innerText.slice(0,50)),
       images:[...document.images].filter(img=>img.complete&&!img.naturalWidth).map(img=>img.alt),
       fonts:document.fonts.check('600 42px "DM Sans"'),
       webgl:!!document.querySelector('#sculpture:not([hidden])')
     }));
     console.log(name,width,JSON.stringify(result));assert.equal(result.width,width);
     assert.deepEqual(result.outside,[]);
    };
    await page.locator('.brand img').first().evaluate(img=>img.decode().catch(()=>{}));
    await check('inicio');
    if(width===1440){
      const card=await page.locator('meta[property="og:image"]').getAttribute('content');
      const preview=await page.evaluate(async path=>{
        const img=new Image();
        img.src=path;
        await img.decode();
        return [img.naturalWidth,img.naturalHeight];
      },new URL(card).pathname);
      assert.deepEqual(preview,[1200,630]);
    }
    const founder=await page.locator('.founder').boundingBox();
    assert(Math.abs(width-founder.width-2*founder.x)<2);
    await page.locator('[data-art]').last().click();
    assert.equal(await page.locator('[data-art]').last().getAttribute('aria-pressed'),'true');
    await page.locator('.watch').click();
    assert.equal(await page.locator('dialog[open] video').count(),1);
    await page.locator('video').evaluate(video=>new Promise((resolve,reject)=>{
      if(video.readyState>=1)return resolve();
      video.onloadedmetadata=()=>resolve();video.onerror=()=>reject(Error('Video no disponible'));
      setTimeout(()=>reject(Error('No se cargó el video')),16000);
    }));
    const film=page.locator('dialog[open] video');
    const info=await film.evaluate(v=>({w:v.videoWidth,h:v.videoHeight,seconds:v.duration,box:v.clientWidth/v.clientHeight,es:!!v.querySelector('track[srclang=es]')}));
    assert.equal(info.w,1920);assert.equal(info.h,1080);
    assert(info.seconds>44 && info.seconds<=45 && info.es);
    assert(Math.abs(info.box-16/9)<.03);
    await page.keyboard.press('Escape');
    if(width<801){
      await page.locator('.hamb').click();
      assert(await page.locator('nav').isVisible());
      await page.keyboard.press('Escape');
    }
    const go=async selector=>page.locator(selector).evaluate(el=>el.scrollIntoView({block:'start'}));
    await go('#proyectos');
    await page.locator('.logos img').evaluateAll(images=>Promise.all(images.map(i=>{i.loading='eager';return i.decode()})));
    await check('marcas');
    assert.equal(await page.locator('.logos li:not([aria-hidden]) img').count(),32);
    const visible=new Set();
    const pages=width>1050?4:width>560?6:8;
    for(let i=0;i<pages;i++){
      const names=await page.locator('.logos').evaluate(el=>{
        const rail=el.parentElement.getBoundingClientRect();
        return [...el.querySelectorAll('img')].filter(img=>{
          const r=img.getBoundingClientRect();
          return r.left>=rail.left-1&&r.right<=rail.right+1;
        }).map(img=>img.alt);
      });
      names.forEach(name=>visible.add(name));
      await page.locator('[data-move="1"]').click();
    }
    assert.equal(visible.size,32);
    const pos=()=>page.locator('.logos').evaluate(el=>el.getBoundingClientRect().x);
    for(let i=0;i<pages;i++)await page.locator('[data-move="-1"]').click();
    const left=await page.locator('.window').boundingBox();
    assert(Math.abs(await pos()-left.x)<1);
    await page.locator('.logos').press('ArrowLeft');
    assert(await pos()<left.x-10);
    await page.locator('.logos').press('ArrowRight');
    assert(Math.abs(await pos()-left.x)<1);
    await page.locator('[data-rotate]').click();
    assert.equal(await page.locator('[data-rotate]').getAttribute('aria-label'),'Pausar carrusel');
    await page.waitForFunction(()=>document.querySelector('.logos').getBoundingClientRect().left<document.querySelector('.window').getBoundingClientRect().left-2,null,{timeout:5000});
    await page.locator('[data-rotate]').click();
    const stopped=await pos();
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    assert.equal(await pos(),stopped);
    await page.locator('.path-tech').click();
    await page.waitForURL(root+'consultoria-ti/');
    await check('tecnologia');
    await page.locator('.ti-hero .btn').click();
    await page.locator('#seguridad summary').click();
    await page.locator('#seguridad [data-ti]').click();
    assert.equal(await page.locator('#brief textarea').inputValue(),'Me interesa Seguridad web. ');
    assert(!await page.locator('#ok').isChecked());
    await page.goto(root);
    await page.locator('.tech-overview a[href$="#procesos"]').click();
    await page.waitForURL(root+'consultoria-ti/#procesos');
    assert(await page.locator('#procesos[open]').isVisible());
    await page.goto(root);
    await page.locator('.path-growth').click();
    await page.waitForURL(root+'servicios/');
    await page.locator('.opening [href="#diagnostico"]').click();
    await page.waitForURL(root+'servicios/#diagnostico');
    await page.waitForSelector('#diagnostico:visible');
    await check('diagnostico');
    await page.evaluate(()=>{
      window.signals=[];
      document.addEventListener('power:journey',e=>window.signals.push(e.detail));
    });
    const diagnose=async next=>{
      for(const key of next)await page.locator('#answers [data-next="'+key+'"]').click();
    };
    await diagnose(['social','graphics','PMMKTIT']);
    assert.equal(await page.locator('#advice em').textContent(),'Conecta Power');
    await page.locator('#previous').click();
    await diagnose(['PMVIS']);
    assert.equal(await page.locator('#advice em').textContent(),'Visual Power');
    const area=page.locator('#brief textarea');
    assert.equal(await area.inputValue(),'');
    await area.fill('Mi texto.');
    await page.locator('#advice [data-draft]').click();
    assert((await area.inputValue()).startsWith('Mi texto.\nMe interesa Visual Power'));
    assert(!await page.locator('[name=PD_RESPUESTA]').isChecked());
    await page.locator('#again').click();
    assert.equal(await page.locator('#answers button').count(),9);
    await diagnose(['clips','editing','PKREEL3']);
    assert.equal(await page.locator('#advice em').textContent(),'Pack Reels Power');
    assert(!(await page.evaluate(()=>JSON.stringify(window.signals))).includes('Mi texto'));
    await page.locator('#advice .textlink').click();
    await page.locator('#reels details[open]').waitFor();
    await check('packs');
    assert.equal(await page.locator('#marcas li:not([aria-hidden])').count(),32);
    const seen=new Set();
    for(const tab of await page.locator('[data-need]').all()){
      await tab.click();
      for(const choice of await page.locator('[data-plan]:visible').all()){
        await choice.click();
        seen.add(await choice.getAttribute('data-plan'));
        assert(await page.locator('#'+await choice.getAttribute('aria-controls')).isVisible());
        assert.equal(await page.locator('.plans article:visible').count(),1);
      }
    }
    assert.equal(seen.size,7);
    await check('planes');
    await page.locator('#comparar summary').click();
    const selects=page.locator('#comparar select');
    await selects.first().selectOption('PMMKTIT');
    await selects.last().selectOption('PMGROW');
    assert.equal(await page.locator('.compare-row [data-value]:visible').count(),18);
    await check('comparador');
    await page.goto(root+'servicios/catalogo/#automation');
    await page.locator('#automation[open]').waitFor();
    await check('catalogo');
    for(const button of await page.locator('.cases .choices button').all()){
      await button.click();
      assert(await page.locator('#'+await button.getAttribute('aria-controls')).isVisible());
      assert.equal(await page.locator('.cases article:visible').count(),1);
    }
    for(const [term,code] of [['identidad','IDBASE'],['sesion','FOTO5']]){
      await page.locator('#filter').fill(term);
      await page.locator('[data-service-id="'+code+'"]').check();
    }
    await page.locator('aside [data-draft]').click();
    assert((await area.inputValue()).includes('Identidad visual base, Sesión fotográfica virtual'));
    assert(!await page.locator('[name=PD_RESPUESTA]').isChecked());
    await page.locator('#clear').click();
    assert.equal(await page.locator('.selection input:checked').count(),0);
    await page.goto(root+'servicios/#elite');
    await page.locator('#elite:visible').waitFor();
    await page.goto(root+'servicios/#flex');
    await page.locator('#flex-pro:visible').waitFor();
    await page.goto(root+'#objetivos');
    assert.equal(await page.locator('[data-service]').count(),0);
    assert.equal(await page.locator('.goals img').count(),5);
    await page.locator('.goals img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()})));
    await check('objetivos');
    for(const goal of ['web','estrategia','video','marca','contenido']){
      await page.locator('[data-goal='+goal+']').click();
      assert(await page.locator('.spot .'+goal).isVisible());
      assert.equal(await page.locator('.spot article:visible').count(),1);
      assert.equal(await page.locator('.spot a:visible').getAttribute('href'),'/agenda/');
      if(goal==='web')await check('recomendacion');
      await page.locator('.again:visible').click();
    }
    await page.locator('[data-goal=web]').click();
    await go('#nosotros');
    await page.locator('.founder img').evaluate(i=>i.decode());
    await check('estudio');
    const dest=new URL(await page.locator('.quick').getAttribute('href'));
    assert(dest.searchParams.get('text').includes('recibir más consultas'));
    assert.equal(await page.locator('.social .social-icon').count(),2);
    await go('#contacto');
    await check('contacto');
    assert(await page.evaluate(()=>{
      const btn=document.querySelector('.quick'),r=btn.getBoundingClientRect();
      const form=document.querySelector('#brief').getBoundingClientRect();
      return getComputedStyle(btn).pointerEvents==='none'||r.left>=form.right||r.top>form.bottom;
    }));
    assert.equal(await page.locator('#brief').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 255, 255)');
    assert(await page.evaluate(async()=>{
      const button=document.querySelector('.quick');
      button.addEventListener('click',event=>event.preventDefault(),{once:true});
      const original=OscillatorNode.prototype.start;
      let popped=false;
      OscillatorNode.prototype.start=function(...args){popped=true;return original.apply(this,args)};
      try{button.click();return popped}finally{OscillatorNode.prototype.start=original}
    }));
    assert((await page.locator('form textarea').inputValue()).includes('recibir más consultas'));
    assert(!(await page.locator('form').evaluate(f=>f.checkValidity())));
    await page.locator('form [data-privacy]').click();
    assert(await page.locator('dialog[open]').isVisible());
    await page.keyboard.press('Escape');
    // Inspect the exact payload in memory. Always cancel before navigation to Brevo.
    const result=await page.locator('form').evaluate(f=>{
      const inputs=f.elements;
      inputs.PD_NOMBRE.value='Prueba';
      inputs.EMAIL.value='prueba@example.com';
      inputs.PD_RESPUESTA.checked=true;
      let result;
      f.addEventListener('submit',e=>{e.preventDefault();result=[f.action,f.method,Object.fromEntries(new FormData(f))]},{once:true});
      f.requestSubmit();
      return result;
    });
    assert.equal(result[1],'post');
    if(release)assert.equal(result[0],root+'#contacto');
    else assert(result[0].startsWith('https://a75923b4.sibforms.com/serve/'));
    assert.equal(result[2].PD_RESPUESTA,'1');
    assert(!result[2].email_address_check);
    await page.goto(root+'servicios/web/');
    assert(await page.locator('.spot .web').isVisible());
    // Keep the browser checks independent of Google's availability.
    await page.route('https://calendar.google.com/**',route=>route.fulfill({contentType:'text/html',body:'Calendar'}));
    await page.locator('.spot a:visible').click();
    assert.equal(page.url(),root+'agenda/');
    assert(await page.locator('.planner iframe').isVisible());
    await check('agenda');
    const missing=await page.goto(root+'ruta/inexistente/');
    assert.equal(missing.status(),404);
    await check('404');
    await page.locator('.choices a[href="/agenda/"]').click();
    assert.equal(page.url(),root+'agenda/');
    if(width===390){
      await page.goto(require('node:url').pathToFileURL('PowerDigital.html').href);
      assert.equal(await page.locator('.path-growth').getAttribute('href'),'https://powerdigital.pe/servicios/');
      assert.equal(await page.locator('.path-tech').getAttribute('href'),'https://powerdigital.pe/consultoria-ti/');
      await page.locator('[data-goal=video]').click();
      assert(await page.locator('.spot .video').isVisible());
      assert(await page.locator('.quick').isVisible());
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  require('node:child_process').execFileSync(process.execPath,['studio/review-spaces.mjs']);
  const preview=await browser.newPage({viewport:{width:1200,height:820}});
  await preview.goto(require('node:url').pathToFileURL('Espacios-Power-Digital.html').href);
  const select=preview.locator('select');
  const sample=preview.frameLocator('iframe').locator('#target');
  assert.equal(await select.locator('option').count(),13);
  assert((await sample.getAttribute('href')).endsWith(require('./deliveries.json').anatoliazapata.id));
  await preview.locator('#mobile').click();
  assert.equal((await preview.locator('iframe').boundingBox()).width,390);
  await select.selectOption({label:'Serna Estate'});
  await preview.frameLocator('iframe').locator('h1').filter({hasText:'Karla'}).waitFor();
  assert((await sample.getAttribute('href')).endsWith(require('./deliveries.json').karlaserna.id));
  await preview.close();
  // Verify static delivery pages with scripts disabled, without visiting Drive or WhatsApp.
  const routes=require('./deliveries.json');
  for(const [width,height] of [[1280,800],[390,844],[320,568],[768,1024]]){
    const context=await browser.newContext({javaScriptEnabled:false,viewport:{width,height},reducedMotion:'reduce'});
    const page=await context.newPage();
    for(const [path,{id}] of Object.entries(routes)){
      const url=root+path+'/';
      await page.goto(url,{waitUntil:'load'});
      await page.evaluate(()=>document.fonts.ready);
      const result=await page.evaluate(()=>({
        broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.alt),
        width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
        links:[...document.links].map(a=>a.href),
        target:document.querySelector('#target').getBoundingClientRect().bottom,
        overlap:document.querySelector('header img').getBoundingClientRect().right>document.querySelector('footer a').getBoundingClientRect().left
      }));
      assert.equal(page.url(),url);
      assert.deepEqual(result.broken,[],path);
      assert(result.links[0]==='https://drive.google.com/drive/folders/'+id,'Destino de entrega inesperado');
      assert.equal(result.links[2],root+'privacidad/');
      assert.equal(new URL(result.links[1]).hostname,'wa.me');
      assert(result.width<=width&&result.target<=height&&!result.overlap,path+' '+width+' '+result.width+' '+result.height+' '+result.target);
      assert(result.height<=height+1,path+' at '+width+'px scrolls to '+result.height);
      if(width===1280||width===390){
        await page.screenshot({path:'verificacion/'+path+width+'.jpg',quality:85,fullPage:true});
      }
    }
    console.log('Espacios validados',width,Object.keys(routes).length);
    await context.close();
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
