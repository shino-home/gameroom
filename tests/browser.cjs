const server=require('child_process').spawn(process.execPath,['server/server.js'],{env:{...process.env,PORT:'3948'},stdio:'inherit'});
server.unref();
process.on('exit',()=>server.kill());
const {chromium}=require('playwright'),games=require(process.cwd()+'/config/games.json');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:360,height:800},hasTouch:true});
await p.route('https://**',r=>r.abort());
let id,errors=[];
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
p.on('request',r=>{
  const match=r.url().match(/\/games\/([^/]+)\//);
  if(match && match[1]!==id && !r.url().endsWith('/card.html'))errors.push(r.url());
});
p.on('pageerror',e=>errors.push(id+' '+e.stack.slice(0,170)));
const base='http://127.0.0.1:3948';
for(const g of [{entry:'/'},{entry:'/?lab'},...games]){
id=g.id||g.entry;
const home=base+(g.status==='beta'?'/?lab':'/');
await p.setViewportSize({width:360,height:800});
if(g.visible){
  await p.goto(home);
  await p.locator('[data-id="'+id+'"]').click({timeout:4000});
  await p.waitForURL(base+g.entry+(g.status==='beta'?'?lab':''));
}else await p.goto(base+g.entry);
await p.waitForTimeout(100);
if(!g.id){await p.waitForSelector('.card');
const shown=await p.locator('.card').evaluateAll(cards=>cards.map(c=>c.dataset.id));
const expected=games.filter(g=>g.status===(id==='/'?'active':'beta')&&g.visible).sort((a,b)=>a.order-b.order).map(g=>g.id);
if(String(shown)!==String(expected))errors.push(shown);
console.log(id,shown.length);continue}
if(id!=='bang'){
let btn=p.locator('.start-btn').first();
if(await btn.isVisible())await btn.click({timeout:2000});else errors.push(id+' no start');
}
const token=await p.evaluate(()=>window.testState=Math.random());
for(let [width,height] of [[320,720],[390,844],[740,360],[768,960],[1440,900]]){
await p.setViewportSize({width,height});
let overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
if(overflow>1)errors.push(id+' overflow '+width+' +'+overflow);
}
if(!await p.evaluate(t=>window.testState===t,token))errors.push(id+' reload');
if(id!=='bang'){
 const problem=await p.evaluate(async id=>{
 const prefix=({chacha:'cc',davinci:'dv',yacht:'yt'})[id]||'ng';
 const key=prefix+'GameId', before=window[key];
 if(id==='chacha'&&(new Set(cc.center).size!==12||cc.center.some(k=>cc.path.filter(v=>v===k).length!==2)))return 'pairs';
 if(id==='davinci'){
   const tiles=dv.pool.concat(...dv.players.map(p=>p.tiles));
   if(dv.drawn)tiles.push(dv.drawn);
   if(new Set(tiles.map(t=>t.color+t.num)).size!==(dv.joker?26:24))return 'tile count';
 }
 if(id==='sushi'&&suRoundScores([{table:['tempura','tempura']},{table:[]}])[0]!==5)return 'tempura';
 if(id==='sparrow'&&!mjScoreHand('123789'.split('').map(t=>({t})),'5'))return 'sequences';
 if(id==='gostop'&&gsScore(hwDeck().filter(c=>c.type==='광')).gwangScore!==15)return 'lights';
 if(id==='seotda'&&sdHandInfo([{m:3,type:'광'},{m:8,type:'광'}]).rank!==100)return 'rank';
 if(id==='indian'&&ip.players.reduce((sum,p)=>sum+p.chips,ip.pot)!==500*ip.count)return 'chips';
 if(id==='celestia'&&CE_HAZARDS.some(h=>ceHazard(h.key)!==h))return 'hazard';
 if(id==='janggi'){
   const st=jgInitState('hh'), move=jgAiPick(st,1);
   if(!move.pass&&!jgLegal(st,st.turn).some(m=>m.from===move.from&&m.to===move.to))return 'AI';
 }
 if(id==='vegas'){
   vg.turn=vg.count-1;
   vg.rolled=[{v:1,white:false}];
   vgPlace(vg.turn,1);
   vgHumanRoll();
   const dice=vg.rolled;
   await new Promise(r=>setTimeout(r,510));
   if(!dice||vg.rolled!==dice)return 'roll lost';
 }
 if(id==='coup'){
   const a={type:'foreign',actor:1};
   cp.turn=1;cp.action=a;
   const coins=cp.players[1].coins;
   const original=ngActions;
   let pass;
   ngActions=list=>{if(list.length)pass=list.at(-1).fn;original(list)};
   cpRespond(a,[0]);pass();pass();cpResolve(a);
   ngActions=original;
   if(cp.players[1].coins!==coins+2)return 'duplicate coins';
 }
 if(id==='omok'){
   const move=omAiMove();
   if(!omIn(move.x,move.y)||om.board[move.y][move.x])return 'AI';
   om.mode='local';
   for(let x=0;x<5;x++){omPlace(x,0);if(x<4)omPlace(x,1)}
   if(!om.over||om.winner!==1)return 'win';
 }
 if(id==='yacht'&&ytScore(11,[6,6,6,6,6])!==50)return 'score';
 if(prefix==='ng')ngStartCurrent();
 else window[prefix+'Start']();
 if(window[key]<=before)return 'restart';
 },id);
 if(problem)errors.push(id+' '+problem);
}
await p.waitForTimeout(1050);
console.log(id,(await p.locator('body').innerText()).slice(0,40).replaceAll('\n',' '));
await p.evaluate(()=>{if(typeof showView==='function')showView('hub');else document.querySelector('#home a[href="/"]').click()});
await p.waitForURL(home);
await p.waitForSelector('.card');
}

for(const path of ['/server/game.js','/.env','/config/secret.json','/games/chess/README.md','/games/%2e%2e/server/server.js']){
 if((await p.request.get(base+path)).status()!==404)errors.push(path);
}
for(const [path,type] of [['/healthz','text/plain'],['/index.html','text/html'],['/shared/table.js','text/javascript'],['/shared/base.css','text/css'],['/config/games.json','application/json']]){
 const r=await p.request.get(base+path);
 if(!r.ok()||!r.headers()['content-type'].startsWith(type))errors.push(path);
}
console.log(errors);if(errors.length)process.exitCode=1
}finally{server.kill();await browser.close()}})()

