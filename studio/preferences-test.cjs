const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
module.exports=async browser=>{
 const {previewChoices}=await import('./preferences.mjs');
 const key='pd.review.choices.v1';
 const base='https://powerdigital.test';
 const html=fs.readFileSync('dist/index.html','utf8');
 assert(!html.includes('pd-choices'));
 for(const url of ['libro-de-reclamaciones','anatoliazapata','agenda','privacidad']){
   assert.throws(()=>previewChoices(fs.readFileSync('dist/'+url+'/index.html','utf8')));
 }
 for(const width of [320,390,1440]){
   const ctx=await browser.newContext({viewport:{width,height:780},reducedMotion:'reduce'});
   try{
    const unexpected=[];
    await ctx.route('**/*',async r=>{
      const u=new URL(r.request().url());
      if(/facebook|metricool|analytics|googletagmanager/.test(u.hostname)||r.request().method()!=='GET')unexpected.push(u.hostname);
      if(u.origin!==base)return r.abort();
      if(u.pathname==='/')return r.fulfill({body:previewChoices(html),contentType:'text/html'});
      const file=path.join(u.pathname.startsWith('/preferences.')?'studio':'dist',u.pathname);
      return fs.existsSync(file)?r.fulfill({path:file}):r.abort();
    });
    const page=await ctx.newPage();
    page.setDefaultTimeout(4000);
    const isVisible=id=>page.locator('#pd-'+id).isVisible();
    const click=id=>page.locator('#pd-'+id).click();
    const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    await page.goto(base);
    assert(await isVisible('choices'));assert.equal(await read(),null);
    await click('edit');
    assert(!await page.isChecked('#pd-analytics')&&!await page.isChecked('#pd-ads'));
    assert(await page.evaluate(()=>{const b=document.querySelector('#pd-choices');return b.scrollWidth<=b.clientWidth}));
    await page.locator('#pd-choices').screenshot({path:'verificacion/choices'+width+'.png'});
    await click('analytics');await click('save');
    assert((await read()).analytics&&!(await read()).ads);
    const tab=await ctx.newPage();await tab.goto(base);
    assert(!await tab.isVisible('#pd-choices'));
    await click('open');await click('no');
    assert(!(await read()).analytics&&!(await read()).ads);
    await tab.click('#pd-open');assert(!await tab.isChecked('#pd-analytics'));
    await tab.click('#pd-yes');await tab.close();
    assert((await read()).analytics&&(await read()).ads);
    await page.evaluate(key=>{const o=JSON.parse(localStorage.getItem(key));o.time-=90*86400000;localStorage.setItem(key,JSON.stringify(o))},key);
    await page.reload();assert(await isVisible('choices'));assert.equal(await read(),null);
    await page.goto(base+'/?test=1');assert(!await isVisible('choices'));
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
    await page.goto(base);await click('yes');assert.match(await page.innerText('#pd-choice-status'),/desactivada/);
    assert.deepEqual(unexpected,[]);
   }finally{await ctx.close()}
 }
 console.log('Elecciones opcionales sin rastreadores y caducidad de 90 días OK');
};
