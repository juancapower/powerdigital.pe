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
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  mkdirSync('verificacion',{recursive:true});
  for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,700]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.text().startsWith('WebGL '))errors.push(m.text())});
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
    assert.equal(await page.locator('.logos img').count(),30);
    const visible=new Set();
    const pages=width>1050?3:width>560?5:8;
    for(let i=0;i<pages;i++){
      const names=await page.locator('.logos').evaluate(el=>{
        const rail=el.getBoundingClientRect();
        return [...el.querySelectorAll('img')].filter(img=>{
          const r=img.getBoundingClientRect();
          return r.left>=rail.left-1&&r.right<=rail.right+1;
        }).map(img=>img.alt);
      });
      names.forEach(name=>visible.add(name));
      await page.locator('[data-move="1"]').click();
    }
    assert.equal(visible.size,30);
    assert.equal(await page.locator('.logos').evaluate(el=>el.scrollLeft),0);
    await page.locator('[data-move="-1"]').click();
    assert(await page.locator('.logos').evaluate(el=>el.scrollLeft>0));
    await page.locator('[data-rotate]').click();
    assert.equal(await page.locator('[data-rotate]').getAttribute('aria-label'),'Pausar carrusel');
    await page.locator('[data-rotate]').click();
    await page.locator('.intro .btn').click();
    await page.waitForURL(root+'#servicios');
    assert.equal(await page.locator('[data-service]').count(),0);
    await check('objetivos');
    for(const goal of ['web','estrategia','video','marca','contenido']){
      await page.locator('[data-goal='+goal+']').click();
      assert(await page.locator('.spot .'+goal).isVisible());
      assert.equal(await page.locator('.spot article:visible').count(),1);
      assert((await page.locator('.spot a:visible').getAttribute('href')).startsWith('https://calendar.app.google/'));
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
    assert(result[0].startsWith('https://a75923b4.sibforms.com/serve/'));
    assert.equal(result[2].PD_RESPUESTA,'1');
    assert(!result[2].email_address_check);
    await page.goto(root+'servicios/web/');
    assert(await page.locator('.spot .web').isVisible());
    if(width===390){
      await page.goto(require('node:url').pathToFileURL('PowerDigital.html').href);
      await page.locator('.intro .btn').click();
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
    const context=await browser.newContext({javaScriptEnabled:false,viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:width===1280?.53:.83});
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
      assert.equal(result.links[0],'https://drive.google.com/drive/folders/'+id);
      assert.equal(new URL(result.links[1]).hostname,'wa.me');
      assert(result.width<=width&&result.target<=height&&!result.overlap,path+' '+width+' '+result.width+' '+result.height+' '+result.target);
      if(result.height>height+1)console.log('scroll',path,width,result.height);
      if(width===1280||width===390){
        const shot=await page.screenshot({path:'verificacion/'+path+width+'.jpg',quality:85,fullPage:true});
        if(width===1280||['karlaserna','puntodequiebre','anatoliazapata'].includes(path))console.log('Review'+path+width+' '+shot.toString('base64'));
      }
    }
    console.log('Espacios validados',width,Object.keys(routes).length);
    await context.close();
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
