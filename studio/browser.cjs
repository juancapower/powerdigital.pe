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
    if(width===1440){
     const inspect=await browser.newPage({viewport:{width:1152,height:870}});
     const media=require('./media.json');
     const assets=[12,13,49,50,51,52,53,54,55,62,63,64,65,66,67,68,69,70,73,83,84,85,86,87,88,89,90,91,92,93,18,29,36,45,34,20];
     await inspect.setContent('<body style="background:#1f2436;color:white;display:grid;grid-template-columns:repeat(6,1fr);font:18px sans-serif;">'+assets.map(id=>'<figure style="margin:4px"><img style="width:175px;height:109px;object-fit:contain" src="https://res.cloudinary.com/ddn6qh7ve/image/upload/f_auto,q_auto,w_320/'+media[id]+'"><figcaption>'+id+'</figcaption></figure>').join(''));
     console.log('VistaActivos '+(await inspect.screenshot({type:'jpeg',quality:85})).toString('base64'));
     await inspect.close();
    }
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
    await page.locator('[data-goal=web]').click();
    assert(await page.locator('.spot .web').isVisible());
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
    for(const region of ['.connect']){
      const {x,width:w}=await page.locator(region).boundingBox();
      assert(Math.abs(width-w-2*x)<2,region+' debe estar centrado');
    }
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
