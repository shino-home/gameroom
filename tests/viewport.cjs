const {chromium}=require('playwright');
const {spawn}=require('child_process');
const server=spawn(process.execPath,['server/server.js'],{env:{...process.env,PORT:'3959'},stdio:'inherit'});
const games=require('../config/games.json');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
await new Promise(r=>setTimeout(r,800));
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
await page.route('https://**',r=>r.abort());
let failures=[];
page.on('pageerror',e=>failures.push(e.message));
for(const g of games){
await page.setViewportSize(g.id==='bang'?{width:844,height:390}:{width:390,height:844});
await page.goto('http://localhost:3959'+g.entry);
if(g.id==='bang'){
await page.fill('#player-name','화면검증');
await page.click('#solo-btn');
if(await page.locator('#start-btn').isVisible())await page.click('#start-btn');
await page.waitForSelector('#table-wrap',{timeout:20000});
}else await page.locator('.start-btn').first().click();
for(const [w,h] of [[1440,900],[390,844],[768,900]]){
await page.setViewportSize(g.id==='bang'&&w===390?{width:844,height:390}:{width:w,height:h});
await page.waitForTimeout(220);
let m=await page.evaluate(()=>{
 const root=document.documentElement;
 const el=document.querySelector('.game-wrap')||document.querySelector('#room');
 const box=el.getBoundingClientRect();
 const outside=[...el.querySelectorAll('button:not([disabled])')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden').filter(x=>{let r=x.getBoundingClientRect();return r.bottom>innerHeight+2||r.right>innerWidth+2||r.top< -2||r.left< -2}).map(x=>x.id||x.textContent.slice(0,12));
 return {viewport:[innerWidth,innerHeight],zoom:getComputedStyle(el).zoom,height:Math.round(box.bottom),horizontal:root.scrollWidth-root.clientWidth,overflow:root.scrollHeight-root.clientHeight,outside};
});
console.log(g.id,w,JSON.stringify(m));if(m.horizontal>2||m.overflow>2||m.outside.length)failures.push(g.id+' '+w);
}}
console.log('failures',failures);if(failures.length)process.exitCode=1;
}finally{await browser.close();server.kill()}
})().catch(e=>{console.error(e);server.kill();process.exitCode=1})

