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
     if((name==='catalogo'&&width===1440)||(name==='contacto'&&width===390)||(name==='inicio'&&width===390)){
      const thumb=await page.screenshot({type:'jpeg',quality:58});
      console.log('Vista'+name+width+' '+thumb.toString('base64'));
     }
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
    await page.locator('[data-art]').last().click();
    assert.equal(await page.locator('[data-art]').last().getAttribute('aria-pressed'),'true');
    await page.locator('.watch').click();
    assert.equal(await page.locator('dialog[open] video').count(),1);
    await page.keyboard.press('Escape');
    if(width<801){
      await page.locator('.hamb').click();
      assert(await page.locator('nav').isVisible());
      await page.keyboard.press('Escape');
    }
    await page.locator('[data-goal=web]').click();
    assert(await page.locator('.spot .web').isVisible());
    if (width===1440){
      for (const target of ['#servicios','#proyectos']){
        await page.locator('nav a[href="'+target+'"]').click();
        await page.evaluate(()=>Promise.all([...document.querySelectorAll('.project img')].slice(0,2).map(img=>img.decode().catch(()=>{}))));
        const thumb=await page.screenshot({type:'jpeg',quality:58});
        console.log('Vista'+target.slice(1)+width+' '+thumb.toString('base64'));
      }
    }
    await page.locator('.project').first().click();
    assert(await page.locator('.detail h2').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('.intro .btn').click();
    await page.waitForURL(root+'servicios/');
    assert.equal(await page.locator('[data-service]').count(),40);
    await check('catalogo');
    await page.locator('[type=search]').fill('edicion 60');
    await page.locator('[data-service=ED60] button').click();
    await page.locator('[data-cat=web]').click();
    await page.locator('[data-service=LAND] button').click();
    await page.locator('.basket a').click();
    const dest=decodeURIComponent(await page.locator('[data-wa]').getAttribute('href'));
    assert(dest.includes('Solo Edición 60')&&dest.includes('Landing Power'));
    await page.locator('#selection button').first().click();
    assert.equal(await page.locator('#selection button').count(),1);
    await check('contacto');
    if(width===390){
      await page.goto(require('node:url').pathToFileURL('PowerDigital.html').href);
      await page.locator('.intro .btn').click();
      await page.locator('[data-cat=video]').click();
      assert(await page.locator('[data-service=VIA60]').isVisible());
      await page.locator('[data-service=VIA60] button').click();
      await page.locator('.basket a').click();
      assert(await page.locator('#contacto').isVisible());
      assert((await page.locator('[data-wa]').getAttribute('href')).includes('Video%20IA%2060'));
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
