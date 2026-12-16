const {chromium}=require('/tmp/check/node_modules/playwright-core');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,568],[667,375]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 page.setDefaultTimeout(8000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const [name,site] of [['before','https://last-lift-orpin.vercel.app'],['after','http://localhost:3000']]){
   await page.goto(site,{waitUntil:'networkidle'});
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:'shots/'+name+'-'+width+'.png'});
 }
 const shot=async name=>page.screenshot({path:'shots/'+name+'-'+width+'.png',fullPage:true});
 const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await fits();
 const click=sel=>page.locator(sel).first().click();
 await page.keyboard.press('Tab');
 assert(await page.locator('.skip:focus').count());
 await click('.opening .primary');
 await page.waitForFunction(()=>document.querySelector('audio').currentTime>0);
 await click('.sound button');
 await page.waitForFunction(()=>document.querySelector('audio').muted);
 await click('.sound button');
 const seek=page.locator('.ll-wave input');
 await seek.press('End');
 await seek.press('Home');
 await seek.press('ArrowRight');
 assert(await seek.evaluate(el=>el.valueAsNumber>=1));
 await click('.hero nav a[href="#main"]'.replace('#main','#watch'));
 await click('.screening-poster');
 await page.waitForFunction(()=>document.querySelector('video')?.currentTime>0);
 await page.keyboard.press('Escape');
 await page.waitForSelector('dialog',{state:'detached'});
 await click('.opening .secondary');
 await page.waitForFunction(()=>document.querySelector('video')?.currentTime>0);
 await page.keyboard.press('Escape');
 await page.waitForSelector('dialog',{state:'detached'});
 await click('.filmstrip button:nth-child(4)');
 await page.keyboard.press('ArrowRight');
 await page.waitForSelector('.filmstrip button:nth-child(5)[aria-pressed=true]');
 await page.evaluate(()=>document.querySelectorAll('img').forEach(i=>i.loading='eager'));
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())));
 await shot('journey');
 await click('#premiere .primary');
 await page.waitForSelector('dialog[open]');
 await page.keyboard.press('Escape');
 await page.goto('http://localhost:3000/release-kit',{waitUntil:'networkidle'});
 await fits();
 await page.getByRole('button',{name:'Press',exact:true}).click();
 assert.equal(await page.locator('article:visible').count(),2);
 await shot('kit');
 await page.locator('textarea').fill('x');
 await click('.kit button[type=submit]');
 await page.waitForSelector('#kit-error');
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height);
 await page.close();
}
}finally{await browser.close()}
})()
