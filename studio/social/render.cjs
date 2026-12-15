// Run from the repository root with the same playwright-core used by studio/browser.cjs.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
async function render(){
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:630}});
  await page.goto(pathToFileURL('studio/social/index.html').href);
  await page.evaluate(async()=>{
   await document.querySelector('img').decode();
   const bg=new Image();bg.src='cobalto.png';await bg.decode();
   await document.fonts.ready;
   for(const spec of ['600 60px "DM Sans"','italic 92px "Instrument Serif"']){
    if(!(await document.fonts.load(spec)).length)throw Error(spec);
   }
  });
  const jpg=await page.screenshot({type:'jpeg',quality:90,path:'studio/social/portada.jpg'});
  assert(jpg.length<300000);
  console.log('studio/social/portada.jpg',jpg.length,'bytes');
 }finally{await browser.close()}
}
render().catch(err=>{console.error(err);process.exitCode=1});
