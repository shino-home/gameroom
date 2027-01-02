/* ================= yacht ================= */
/* yt-logic-start */
var YT_CATS=[
  {name:'에이스',desc:'1의 합'},{name:'듀스',desc:'2의 합'},{name:'트레이',desc:'3의 합'},
  {name:'포스',desc:'4의 합'},{name:'파이브',desc:'5의 합'},{name:'식스',desc:'6의 합'},
  {name:'초이스',desc:'주사위 합'},
  {name:'포카드',desc:'같은 눈 4개 이상 · 합'},
  {name:'풀하우스',desc:'3개+2개 · 합'},
  {name:'스몰 스트레이트',desc:'1·2·3·4·5 · 15점'},
  {name:'라지 스트레이트',desc:'2·3·4·5·6 · 30점'},
  {name:'요트',desc:'같은 눈 5개 · 50점'}
];
/* 칸을 남겨둘 때의 대략적인 기대값. 0점 버리기를 판단하는 기준이야. */
var YT_BASE=[2.5,5,7.5,10,12.5,15,22,16,18,9,12,10];
function ytScoreCounts(cat,counts,sum){
  if(cat<6) return counts[cat+1]*(cat+1);
  if(cat===6) return sum;
  var has2=false,has3=false,has4=false,has5=false,i;
  for(i=1;i<=6;i++){
    if(counts[i]===2) has2=true;
    if(counts[i]===3) has3=true;
    if(counts[i]>=4) has4=true;
    if(counts[i]===5) has5=true;
  }
  if(cat===7) return has4?sum:0;
  if(cat===8) return (has3&&has2)||has5?sum:0;
  if(cat===9) return (counts[1]&&counts[2]&&counts[3]&&counts[4]&&counts[5])?15:0;
  if(cat===10) return (counts[2]&&counts[3]&&counts[4]&&counts[5]&&counts[6])?30:0;
  if(cat===11) return has5?50:0;
  return 0;
}
function ytDiceCounts(dice){
  var counts=[0,0,0,0,0,0,0], sum=0;
  for(var i=0;i<5;i++){ counts[dice[i]]++; sum+=dice[i]; }
  return {counts:counts,sum:sum};
}
function ytScore(cat,dice){
  var dc=ytDiceCounts(dice);
  return ytScoreCounts(cat,dc.counts,dc.sum);
}
function ytUpperSum(scores){
  var s=0;
  for(var i=0;i<6;i++) if(scores[i]!==null) s+=scores[i];
  return s;
}
function ytBonus(scores){ return ytUpperSum(scores)>=63?35:0; }
function ytTotal(scores){
  var s=ytBonus(scores);
  for(var i=0;i<12;i++) if(scores[i]!==null) s+=scores[i];
  return s;
}
function ytUtility(cat,score,scores){
  var u=score-YT_BASE[cat];
  if(cat<6){
    var up=ytUpperSum(scores);
    if(up<63){
      var otherMax=0;
      for(var i=0;i<6;i++) if(i!==cat&&scores[i]===null) otherMax+=(i+1)*5;
      if(up+score+otherMax>=63){
        u+=0.45*score;
        if(up+score>=63) u+=10;
      }
    }
  }
  return u;
}
function ytBestCat(dice,scores,noise){
  var dc=ytDiceCounts(dice), best=null;
  for(var cat=0;cat<12;cat++){
    if(scores[cat]!==null) continue;
    var score=ytScoreCounts(cat,dc.counts,dc.sum);
    var util=ytUtility(cat,score,scores)+(noise?(Math.random()*2-1)*noise:0);
    if(!best||util>best.util) best={cat:cat,score:score,util:util};
  }
  return best;
}
function ytHandValueCounts(counts,sum,scores){
  var best=-Infinity;
  for(var cat=0;cat<12;cat++){
    if(scores[cat]!==null) continue;
    var u=ytUtility(cat,ytScoreCounts(cat,counts,sum),scores);
    if(u>best) best=u;
  }
  return best===-Infinity?0:best;
}
function ytHandValue(dice,scores){
  var dc=ytDiceCounts(dice);
  return ytHandValueCounts(dc.counts,dc.sum,scores);
}
var YT_FACT=[1,1,2,6,24,120];
function ytKeepEV(dice,mask,scores,cache){
  var keptCounts=[0,0,0,0,0,0,0], keptSum=0, k=0, i;
  for(i=0;i<5;i++){
    if(mask&(1<<i)){ keptCounts[dice[i]]++; keptSum+=dice[i]; }
    else k++;
  }
  var dist=[0,0,0,0,0,0,0], weighted=0;
  function rec(face,remaining){
    if(face===6){
      dist[6]=remaining;
      var counts=[0,0,0,0,0,0,0], sum=keptSum, ways=YT_FACT[k];
      for(var f=1;f<=6;f++){
        counts[f]=keptCounts[f]+dist[f];
        sum+=f*dist[f];
        ways/=YT_FACT[dist[f]];
      }
      var value;
      if(cache){
        var key=counts.slice(1).join(',');
        if(cache[key]===undefined) cache[key]=ytHandValueCounts(counts,sum,scores);
        value=cache[key];
      }else value=ytHandValueCounts(counts,sum,scores);
      weighted+=ways*value;
      return;
    }
    for(var c=0;c<=remaining;c++){ dist[face]=c; rec(face+1,remaining-c); }
  }
  rec(1,k);
  return weighted/Math.pow(6,k);
}
function ytAiDecide(dice,scores,rollsLeft,diff){
  if(rollsLeft<=0) return {stop:true,mask:31};
  if(diff===0){
    var bestRaw=0,cat;
    for(cat=0;cat<12;cat++) if(scores[cat]===null) bestRaw=Math.max(bestRaw,ytScore(cat,dice));
    if(bestRaw>=30) return {stop:true,mask:31};
    if(Math.random()<(rollsLeft>1?0.08:0.2)) return {stop:true,mask:31};
    var counts=[0,0,0,0,0,0,0],i;
    for(i=0;i<5;i++) counts[dice[i]]++;
    var mask=0;
    var lowRun=0,highRun=0;
    for(i=1;i<=5;i++) if(counts[i]) lowRun++;
    for(i=2;i<=6;i++) if(counts[i]) highRun++;
    if(lowRun>=4||highRun>=4){
      var lo=lowRun>=highRun?1:2, seen={};
      for(i=0;i<5;i++){
        if(dice[i]>=lo&&dice[i]<=lo+4&&!seen[dice[i]]){ mask|=(1<<i); seen[dice[i]]=1; }
      }
      return {stop:false,mask:mask};
    }
    var mode=1;
    for(i=1;i<=6;i++) if(counts[i]>=counts[mode]) mode=i;
    if(counts[mode]>=2){
      for(i=0;i<5;i++) if(dice[i]===mode) mask|=(1<<i);
    }else{
      var hi=0;
      for(i=1;i<5;i++) if(dice[i]>dice[hi]) hi=i;
      mask=(1<<hi);
    }
    return {stop:false,mask:mask};
  }
  var now=ytHandValue(dice,scores);
  var noise=diff===1?1.6:0;
  var bestMask=31,bestEV=-Infinity, cache={};
  for(var m=0;m<31;m++){
    var ev=ytKeepEV(dice,m,scores,cache)+(noise?(Math.random()*2-1)*noise:0);
    if(ev>bestEV){ bestEV=ev; bestMask=m; }
  }
  var threshold=diff===2?(rollsLeft>1?-0.8:0.15):(rollsLeft>1?-0.2:0.6);
  if(bestEV-now<=threshold) return {stop:true,mask:31};
  return {stop:false,mask:bestMask};
}
function ytAiChooseCat(dice,scores,diff){
  if(diff===0){
    var empty=[],cat;
    for(cat=0;cat<12;cat++) if(scores[cat]===null) empty.push(cat);
    if(Math.random()<0.2) return empty[Math.floor(Math.random()*empty.length)];
    var best=empty[0];
    empty.forEach(function(c){ if(ytScore(c,dice)>ytScore(best,dice)) best=c; });
    return best;
  }
  return ytBestCat(dice,scores,diff===1?2.5:0).cat;
}
/* yt-logic-end */

var ytGameId=0, yt=null;
wireSeg('ytModeSeg',function(v){
  $('ytDiffField').hidden=v!=='solo';
  $('ytCountLabel').textContent=v==='solo'?'인원 (나 포함)':v==='online'?'최대 인원':'인원';
  $('ytStartBtn').hidden=v==='online';
  $('ytRoom').hidden=v!=='online';
});
wireSeg('ytCountSeg',function(){ if(window.ytSession) ytSession.syncSettings(); });
wireSeg('ytDiffSeg',function(){});

var YT_IDLE=[6,2,5,3,4];
var YT_CAT_DICE=[[1],[2],[3],[4],[5],[6],
  [2,5,3,6,4],[4,4,4,4,2],[3,3,3,5,5],[1,2,3,4,5],[2,3,4,5,6],[6,6,6,6,6]];
function ytCatIcon(cat){
  if(cat<6){
    return '<span class="yt-cat-icon" aria-hidden="true">'+
      '<span class="yt-mini-die">'+ytPipsHtml(cat+1)+'</span></span>';
  }
  /* 아랫단: 구분 문양을 주사위 안에 넣는다 */
  var sym={6:'Σ',7:'×4',8:'3+2',9:'1–5',10:'2–6',11:'×5'}[cat];
  return '<span class="yt-cat-icon simple'+(cat===11?' yacht':'')+'" aria-hidden="true">'+
    '<span class="yt-mini-die"><span class="yt-cat-sym'+(sym.length>2?' wide':'')+'">'+sym+'</span></span></span>';
}
/* 족보를 고르면 그 족보에 쓰이는 주사위 번호를 돌려준다 */
function ytUsedDice(cat,dice){
  var counts=[0,0,0,0,0,0,0],i;
  dice.forEach(function(v){ counts[v]++; });
  function idxOf(vals){
    var used=[],taken={};
    vals.forEach(function(v){
      for(var j=0;j<5;j++){
        if(dice[j]===v&&!taken[j]){ taken[j]=1; used.push(j); break; }
      }
    });
    return used;
  }
  function group(v){ return idxOf(dice.filter(function(d){ return d===v; })); }
  function topValue(exclude){
    var best=0;
    for(i=1;i<=6;i++) if(i!==exclude&&counts[i]>counts[best]) best=i;
    return best;
  }
  if(cat<6) return group(cat+1);
  if(cat===6) return [0,1,2,3,4];
  if(cat===7||cat===11) return group(topValue(0));
  if(cat===8){
    var a=topValue(0),b=topValue(a);
    return group(a).concat(group(b));
  }
  return idxOf(cat===9?[1,2,3,4,5]:[2,3,4,5,6]);
}
var YT_PIN='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.5 3.5l6 6-2.6 1-3.4 6.4-1.7-1.7-4.3 4.3-1.4-1.4 4.3-4.3-1.7-1.7L16.1 8.7l-1.6-5.2z"/></svg>';
var YT_DIE_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="8.2" cy="8.2" r="1.7" fill="currentColor" stroke="none"/><circle cx="15.8" cy="8.2" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="8.2" cy="15.8" r="1.7" fill="currentColor" stroke="none"/><circle cx="15.8" cy="15.8" r="1.7" fill="currentColor" stroke="none"/></svg>';
var YT_ANCHOR='<svg class="yt-anchor" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.6" r="2.1"/><path d="M12 6.7V21"/><path d="M8.5 10h7"/><path d="M4.5 14.5c.6 3.9 3.6 6.5 7.5 6.5s6.9-2.6 7.5-6.5"/><path d="M4.5 14.5L3 17.8M4.5 14.5l3.3.9M19.5 14.5L21 17.8M19.5 14.5l-3.3.9"/></svg>';

/* 소리 : 코드로 만드는 짧은 효과음. 기본 켜짐, 상단 버튼으로 끈다 */
var ytSnd={on:true,ctx:null,
  ac:function(){
    if(!this.on||(window.BangSnd&&!BangSnd.on)) return null;
    if(!this.ctx){
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC) return null;
      this.ctx=new AC();
    }
    if(this.ctx.state==='suspended') this.ctx.resume();
    return this.ctx;
  },
  tone:function(freq,dur,type,vol,delay){
    var ctx=this.ac(); if(!ctx) return;
    var t=ctx.currentTime+(delay||0);
    var o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(vol||0.12,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t+dur+0.02);
  },
  click:function(){ this.tone(1400,0.05,'triangle',0.08); },
  keep:function(kept){ this.tone(kept?880:520,0.07,'triangle',0.10); },
  roll:function(){
    var ctx=this.ac(); if(!ctx) return;
    for(var i=0;i<6;i++){
      var t=ctx.currentTime+i*0.07+Math.random()*0.02;
      var len=0.035,buf=ctx.createBuffer(1,ctx.sampleRate*len,ctx.sampleRate);
      var d=buf.getChannelData(0);
      for(var j=0;j<d.length;j++) d[j]=(Math.random()*2-1)*(1-j/d.length);
      var src=ctx.createBufferSource(); src.buffer=buf;
      var f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1800+Math.random()*1200;
      var g=ctx.createGain(); g.gain.value=0.16;
      src.connect(f); f.connect(g); g.connect(ctx.destination);
      src.start(t);
    }
  },
  stamp:function(){ this.tone(180,0.16,'sine',0.22); this.tone(660,0.12,'triangle',0.10,0.03); },
  fanfare:function(){
    var notes=[523,659,784,1047];
    for(var i=0;i<notes.length;i++) this.tone(notes[i],0.22,'triangle',0.13,i*0.11);
  }
};
var YT_SND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" stroke="none"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>';
var YT_SND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" stroke="none"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>';
function ytSoundBtnRender(){
  var b=$('ytSoundBtn'); if(!b) return;
  b.innerHTML=ytSnd.on?YT_SND_ON:YT_SND_OFF;
  b.setAttribute('aria-pressed',String(ytSnd.on));
  b.setAttribute('aria-label',ytSnd.on?'소리 끄기':'소리 켜기');
}
if($('ytSoundBtn')) $('ytSoundBtn').addEventListener('click',function(){
  ytSnd.on=!ytSnd.on;
  ytSoundBtnRender();
  if(ytSnd.on) ytSnd.click();
});
ytSoundBtnRender();

if($('ytSetupArt')) $('ytSetupArt').innerHTML=[5,1,6,3,4].map(function(v){
  return '<div class="yt-die-wrap"><div class="yt-die" aria-hidden="true">'+ytPipsHtml(v)+'</div></div>';
}).join('');

function ytStart(){
  if(segVal('ytModeSeg')==='online'){
    if(window.ytSession&&ytSession.isActive()) ytSession.rematch();
    return;
  }
  ytGameId++;
  var mode=segVal('ytModeSeg'), count=+segVal('ytCountSeg'), diff=+segVal('ytDiffSeg');
  var players=[];
  var ids=BangProfile.assign(count), mine=BangProfile.get();
  for(var i=0;i<count;i++){
    players.push({
      name:i===0?mine.nickname:(mode==='solo'?['민트','코코','두부'][i-1]:'플레이어 '+(i+1)),
      isAI:mode==='solo'&&i>0, profileId:ids[i],
      scores:[null,null,null,null,null,null,null,null,null,null,null,null]
    });
  }
  yt={mode:mode,count:count,diff:diff,players:players,turn:0,
      dice:[0,0,0,0,0],kept:[false,false,false,false,false],
      rollsUsed:0,busy:false,over:false,selectedCat:null,scoringCat:null,
      rollingMask:0,landedMask:0,showAll:false,freshTurn:0,log:[]};
  $('ytSetup').hidden=true; $('ytGame').hidden=false;
  ytLog('게임 시작! 12칸을 다 채우면 끝나.');
  ytMsg('<b>'+esc(players[0].name)+'</b> 차례야. 주사위를 굴려봐.');
  ytRender();
  window.scrollTo(0,0);
}
function ytLog(s){
  yt.log.unshift(s);
  if(yt.log.length>8) yt.log.pop();
}
function ytMsg(html,special){
  var m=$('ytMsg'); if(!m) return;
  m.innerHTML=html;
  m.className='msgbar'+(special?' special':'');
}
function ytFilled(p){ return p.scores.filter(function(s){ return s!==null; }).length; }
function ytIsYacht(dice){
  return dice[0]!==0&&dice.every(function(v){ return v===dice[0]; });
}
function ytSpecial(dice){
  if(ytScore(11,dice)>0) return '<b>요트!</b> 같은 눈 5개가 나왔어. ';
  if(ytScore(10,dice)>0) return '<b>라지 스트레이트!</b> 30점짜리야. ';
  if(ytScore(9,dice)>0) return '<b>스몰 스트레이트!</b> 15점짜리야. ';
  if(ytScore(8,dice)>0) return '<b>풀하우스!</b> ';
  if(ytScore(7,dice)>0) return '<b>포카드!</b> ';
  return '';
}
function ytReduced(){
  return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function ytStamp(text){
  if(ytReduced()) return;
  var tray=$('ytTrayIn'); if(!tray) return;
  var old=tray.querySelector('.yt-stamp');
  if(old) old.remove();
  var el=document.createElement('div');
  el.className='yt-stamp'; el.textContent=text;
  tray.appendChild(el);
  setTimeout(function(){ el.remove(); },1550);
}
function ytSparkles(){
  if(ytReduced()) return;
  var tray=$('ytTrayIn'); if(!tray) return;
  for(var i=0;i<16;i++){
    var s=document.createElement('span');
    s.className='yt-spark';
    var x=18+Math.random()*64, y=30+Math.random()*36;
    s.style.left=x+'%'; s.style.top=y+'%';
    tray.appendChild(s);
    if(s.animate){
      s.animate([
        {transform:'translate(0,0) scale(1)',opacity:1},
        {transform:'translate('+((Math.random()*2-1)*70)+'px,'+(-34-Math.random()*56)+'px) scale(.25)',opacity:0}
      ],{duration:780+Math.random()*420,easing:'cubic-bezier(.2,.7,.3,1)'});
    }
    (function(el){ setTimeout(function(){ el.remove(); },1250); })(s);
  }
}
function ytCelebrateRoll(){
  if(ytIsYacht(yt.dice)&&yt.rollsUsed>0){
    ytStamp('YACHT!');
    ytSparkles();
    ytSnd.fanfare();
  }
}

function ytDieHtml(v,idx){
  var cur=yt.players[yt.turn];
  var canToggle=!yt.busy&&!yt.over&&!cur.isAI&&yt.rollsUsed>0&&yt.rollsUsed<3;
  var idle=v===0;
  var face=idle?YT_IDLE[idx]:v;
  var spot=yt.selectedCat!==null&&!idle&&yt.rollsUsed>0&&!yt.over&&
    ytUsedDice(yt.selectedCat,yt.dice).indexOf(idx)>-1;
  var dim=yt.selectedCat!==null&&!idle&&yt.rollsUsed>0&&!yt.over&&!spot;
  var cls='yt-die'+(idle?' idle':'')+(yt.kept[idx]&&!idle?' kept':'')+
    (spot?' spot':'')+(dim?' dim':'')+
    ((yt.rollingMask&(1<<idx))?' rolling':'')+
    ((yt.landedMask&(1<<idx))&&!yt.kept[idx]?' landed':'')+
    (!idle&&!yt.over&&yt.rollsUsed>0&&ytIsYacht(yt.dice)?' yacht-glow':'');
  var label;
  if(spot) label='쓰임';
  else if(!idle&&yt.kept[idx]) label=YT_PIN+'보관';
  else label='';
  return '<div class="yt-die-wrap"><button type="button" class="'+cls+'" data-die="'+idx+'"'+
    ' style="--d:'+(idx*45)+'ms"'+(canToggle?'':' disabled')+
    ' aria-pressed="'+(!!yt.kept[idx]&&!idle)+'" aria-label="'+
    (idle?'아직 안 굴린 주사위':'주사위 '+v+(yt.kept[idx]?', 보관됨':(canToggle?', 눌러서 보관':'')))+'">'+
    ytPipsHtml(face)+'</button><div class="yt-keep-label">'+label+'</div></div>';
}

function ytCatRowHtml(cat,cur,showPreview,bestCat){
  var score=cur.scores[cat];
  var badge=ytCatIcon(cat);
  var nm='<span class="nm">'+YT_CATS[cat].name+'<small>'+YT_CATS[cat].desc+'</small></span>';
  if(score!==null){
    return '<div class="yt-cat-row'+(cat>=6?' lower':'')+' done'+(score===0?' zero':'')+'">'+badge+nm+
      '<span class="val">'+score+'</span></div>';
  }
  if(!showPreview){
    return '<div class="yt-cat-row'+(cat>=6?' lower':'')+' waiting">'+badge+nm+'<span class="val"></span></div>';
  }
  var pv=ytScore(cat,yt.dice);
  var sel=yt.selectedCat===cat;
  var cls='yt-cat-row'+(cat>=6?' lower':'')+' open'+(pv===0?' zero':'')+(sel?' selected':'')+
    (yt.scoringCat===cat?' scoring':'')+(!sel&&cat===bestCat?' best':'');
  var inner=badge+nm+'<span class="val">'+(pv>0?pv:'')+'</span>';
  if(cur.isAI||yt.busy||yt.over){
    return '<div class="'+cls+'">'+inner+'</div>';
  }
  return '<button type="button" class="'+cls+'" data-cat="'+cat+'" aria-label="'+
    YT_CATS[cat].name+'에 '+pv+'점 기록하기">'+inner+'</button>';
}

function ytAllTableHtml(showPreview){
  var html='<div class="yt-all"><h4>전체 점수표</h4><table class="yt-table"><thead><tr><th class="cat">족보</th>';
  yt.players.forEach(function(p,i){
    html+='<th class="'+(i===yt.turn&&!yt.over?'cur':'')+'">'+esc(p.name)+'</th>';
  });
  html+='</tr></thead><tbody>';
  function row(cat){
    var r='<tr><td class="cat">'+YT_CATS[cat].name+'</td>';
    yt.players.forEach(function(p,i){
      var curCls=i===yt.turn&&!yt.over?' class="cur"':'';
      if(p.scores[cat]!==null){
        r+='<td'+curCls+'><span class="'+(p.scores[cat]===0?'zero':'')+'">'+p.scores[cat]+'</span></td>';
      }else if(showPreview&&i===yt.turn){
        var pv3=ytScore(cat,yt.dice);
        r+='<td'+curCls+'><span class="pv">'+(pv3>0?pv3:'')+'</span></td>';
      }else{
        r+='<td'+curCls+'><span class="blank"></span></td>';
      }
    });
    return r+'</tr>';
  }
  var c;
  for(c=0;c<6;c++) html+=row(c);
  html+='<tr class="sum"><td class="cat">윗단 소계</td>';
  yt.players.forEach(function(p,i){
    html+='<td class="'+(i===yt.turn&&!yt.over?'cur':'')+'"><span class="v">'+ytUpperSum(p.scores)+'</span> / 63</td>';
  });
  html+='</tr><tr class="sum"><td class="cat">보너스</td>';
  yt.players.forEach(function(p,i){
    var b=ytBonus(p.scores);
    var upperDone=p.scores.slice(0,6).every(function(s){ return s!==null; });
    html+='<td class="'+(i===yt.turn&&!yt.over?'cur':'')+'"><span class="v">'+(b?'+35':(upperDone?'0':'—'))+'</span></td>';
  });
  html+='</tr>';
  for(c=6;c<12;c++) html+=row(c);
  html+='<tr class="total"><td class="cat">총점</td>';
  yt.players.forEach(function(p,i){
    html+='<td class="'+(i===yt.turn&&!yt.over?'cur':'')+'"><span class="v">'+ytTotal(p.scores)+'</span></td>';
  });
  html+='</tr></tbody></table></div>';
  return html;
}

function ytRender(){
  if(!yt) return;
  var cur=yt.players[yt.turn];
  /* players */
  var ph='';
  yt.players.forEach(function(p,i){
    var up=ytUpperSum(p.scores), bonus=ytBonus(p.scores);
    var active=i===yt.turn&&!yt.over;
    ph+='<div class="yt-pcard'+(active?' active':'')+(yt.freshTurn===i&&active?' turn-fresh':'')+'">'+
      '<div class="nm">'+BangProfile.avatarHtml(p.profileId,'yt-ava')+
      '<span class="nm-txt">'+esc(p.name)+'</span>'+(active?'<span class="tag">차례</span>':'')+'</div>'+
      '<div class="totrow"><span class="tot">'+ytTotal(p.scores)+'<small>점</small></span>'+
      '<span class="up">'+(bonus?'<span class="done">보너스 +35 ✓</span>':'윗단 <b>'+up+'</b>/63')+'</span></div>'+
      '<div class="yt-pbar"><i style="width:'+Math.min(100,Math.round(up/63*100))+'%"></i></div></div>';
  });
  $('ytPlayers').innerHTML=ph;
  $('ytPlayers').className='yt-players n'+yt.players.length;
  yt.freshTurn=null;
  /* tray */
  var round=Math.min(12,Math.min.apply(null,yt.players.map(ytFilled))+1);
  $('ytTurnLabel').textContent=yt.over?'게임 종료':cur.name+' 차례 · '+round+'/12 라운드';
  var dots='';
  for(var d=0;d<3;d++) dots+='<i class="'+(d<yt.rollsUsed?'on':'')+'"></i>';
  dots+='<span class="left">'+(yt.over?'':('남은 굴리기 '+(3-yt.rollsUsed)+'회'))+'</span>';
  $('ytRolls').innerHTML=dots;
  $('ytDice').innerHTML=yt.dice.map(function(v,i){ return ytDieHtml(v,i); }).join('');
  yt.landedMask=0;
  $('ytDice').querySelectorAll('[data-die]').forEach(function(b){
    b.addEventListener('click',function(){
      var idx=+b.dataset.die;
      if(yt.mode==='online'){ ytSession.act({t:'keep',idx:idx}); return; }
      yt.kept[idx]=!yt.kept[idx];
      ytSnd.keep(yt.kept[idx]);
      ytRender();
    });
  });
  var rollBtn=$('ytRollBtn'), allKept=yt.kept.every(function(k){ return k; });
  if(yt.over){ rollBtn.innerHTML=YT_DIE_ICON+'게임 종료'; rollBtn.disabled=true; }
  else if(cur.isAI){ rollBtn.innerHTML=YT_DIE_ICON+(yt.mode==='online'?'상대 차례야':'AI 차례야'); rollBtn.disabled=true; }
  else if(yt.busy){ rollBtn.innerHTML=YT_DIE_ICON+'굴리는 중…'; rollBtn.disabled=true; }
  else if(yt.rollsUsed===0){ rollBtn.innerHTML=YT_DIE_ICON+'주사위 굴리기<span class="cnt">1 / 3</span>'; rollBtn.disabled=false; }
  else if(yt.rollsUsed>=3){ rollBtn.innerHTML=YT_DIE_ICON+'굴리기 끝났어'; rollBtn.disabled=true; }
  else if(allKept){ rollBtn.innerHTML=YT_DIE_ICON+'전부 보관했어'; rollBtn.disabled=true; }
  else { rollBtn.innerHTML=YT_DIE_ICON+'다시 굴리기<span class="cnt">'+(yt.rollsUsed+1)+' / 3</span>'; rollBtn.disabled=false; }
  /* scorecard */
  var showPreview=!yt.over&&yt.rollsUsed>0;
  var bestCat=-1,bestPv=0;
  if(showPreview){
    for(var c=0;c<12;c++){
      if(cur.scores[c]!==null) continue;
      var pv0=ytScore(c,yt.dice);
      if(pv0>bestPv){ bestPv=pv0; bestCat=c; }
    }
  }
  var up=ytUpperSum(cur.scores), bonus=ytBonus(cur.scores);
  var lowerSum=0;
  for(c=6;c<12;c++) if(cur.scores[c]!==null) lowerSum+=cur.scores[c];
  var html='<div class="yt-sheet-head"><h3>'+esc(cur.name)+' 족보</h3>'+
    '<span class="sp">'+
    '<button type="button" class="yt-mini-btn" id="ytAllBtn">전체 점수표</button>'+
    '<button type="button" class="yt-mini-btn" id="ytHelpBtn" aria-label="족보 도움말">? 도움말</button>'+
    '</span></div>';
  html+='<div class="yt-bonus-line"><span>윗단 '+up+' / 63</span>'+
    '<span class="bar'+(bonus?' full':'')+'"><i style="width:'+Math.min(100,Math.round(up/63*100))+'%"></i></span>'+
    '<span class="badge'+(bonus?' got':'')+'">'+(bonus?'보너스 +35 확정':'보너스 +35까지 '+(63-up)+'점')+'</span></div>';
  html+='<div class="yt-cols"><div><div class="yt-col-head"><span>윗단</span><span class="sum">'+up+'</span></div>';
  for(c=0;c<6;c++) html+=ytCatRowHtml(c,cur,showPreview,bestCat);
  html+='</div><div><div class="yt-col-head"><span>아랫단</span><span class="sum">'+lowerSum+'</span></div>';
  for(c=6;c<12;c++) html+=ytCatRowHtml(c,cur,showPreview,bestCat);
  html+='</div></div>';
  $('ytSheet').innerHTML=html;
  $('ytSheet').querySelectorAll('[data-cat]').forEach(function(b){
    b.addEventListener('click',function(){ ytSelectCat(+b.dataset.cat); });
  });
  $('ytAllBtn').addEventListener('click',function(){
    var pv2=!yt.over&&yt.rollsUsed>0;
    showOverlay('<div class="yt-all-pop">'+ytAllTableHtml(pv2)+
      '<div class="row-btns"><button class="primary" id="ytAllClose">닫기</button></div></div>');
    $('ytAllClose').addEventListener('click',hideOverlay);
  });
  $('ytHelpBtn').addEventListener('click',ytShowHelp);
  $('ytLog').innerHTML=yt.log.map(function(s){ return '<div>'+esc(s)+'</div>'; }).join('');
  /* confirm bar */
  var showConfirm=yt.selectedCat!==null&&yt.scoringCat===null&&!cur.isAI&&!yt.busy&&!yt.over;
  $('ytConfirm').hidden=!showConfirm;
  if(showConfirm){
    var pv=ytScore(yt.selectedCat,yt.dice);
    $('ytConfirmText').innerHTML='<b>'+YT_CATS[yt.selectedCat].name+'</b> <span class="pts">'+pv+'점</span> 기록할까?';
  }
}

function ytSelectCat(cat){
  if(!yt||yt.busy||yt.over) return;
  var cur=yt.players[yt.turn];
  if(cur.isAI||yt.rollsUsed===0||cur.scores[cat]!==null) return;
  if(yt.selectedCat===cat){ ytCommitScore(cat); return; }
  yt.selectedCat=cat;
  ytSnd.click();
  ytRender();
}
function ytCommitScore(cat){
  if(!yt||yt.busy||yt.over) return;
  if(yt.mode==='online'){ ytSnd.stamp(); ytSession.act({t:'score',cat:cat}); return; }
  var gid=ytGameId;
  yt.busy=true; yt.scoringCat=cat; yt.selectedCat=cat;
  ytSnd.stamp();
  ytRender();
  setTimeout(function(){
    if(gid!==ytGameId||!yt) return;
    yt.scoringCat=null; yt.busy=false;
    ytScoreCat(cat);
  },500);
}
function ytAnimateRoll(done){
  ytSnd.roll();
  var gid=ytGameId;
  var finalDice=yt.dice.map(function(v,i){
    return yt.kept[i]&&v!==0?v:1+Math.floor(Math.random()*6);
  });
  yt.rollingMask=0;
  yt.kept.forEach(function(k,i){ if(!k) yt.rollingMask|=(1<<i); });
  if(ytReduced()){
    yt.dice=finalDice; yt.landedMask=yt.rollingMask; yt.rollingMask=0; done(); return;
  }
  var ticks=0;
  var iv=setInterval(function(){
    if(gid!==ytGameId){ clearInterval(iv); return; }
    ticks++;
    yt.dice=yt.dice.map(function(v,i){
      return yt.kept[i]&&v!==0?v:1+Math.floor(Math.random()*6);
    });
    ytRender();
    if(ticks>=6){
      clearInterval(iv);
      yt.dice=finalDice;
      yt.landedMask=yt.rollingMask;
      yt.rollingMask=0;
      done();
    }
  },72);
}
function ytHumanRoll(){
  if(!yt||yt.busy||yt.over) return;
  if(yt.mode==='online'){
    if(yt.players[yt.turn].isAI||yt.rollsUsed>=3) return;
    ytSession.act({t:'roll'});
    return;
  }
  var cur=yt.players[yt.turn];
  if(cur.isAI||yt.rollsUsed>=3) return;
  if(yt.rollsUsed>0&&yt.kept.every(function(k){ return k; })) return;
  yt.busy=true; yt.selectedCat=null;
  ytRender();
  ytAnimateRoll(function(){
    yt.rollsUsed++; yt.busy=false;
    var special=ytSpecial(yt.dice);
    if(yt.rollsUsed<3){
      ytMsg(special+'보관할 주사위를 눌러줘. 족보를 골라 기록해도 돼.',!!special);
    }else{
      ytMsg(special+'굴리기 끝. 기록할 족보를 골라줘.',!!special);
    }
    ytRender();
    ytCelebrateRoll();
  });
}
function ytScoreCat(cat){
  var cur=yt.players[yt.turn];
  var score=ytScore(cat,yt.dice);
  var bonusBefore=ytBonus(cur.scores);
  cur.scores[cat]=score;
  var bonusGained=!bonusBefore&&ytBonus(cur.scores)>0;
  yt.selectedCat=null; yt.scoringCat=null;
  ytLog(cur.name+' · '+YT_CATS[cat].name+' '+score+'점'+(bonusGained?' · 윗단 보너스 +35':'')); 
  var allDone=yt.players.every(function(p){ return ytFilled(p)===12; });
  if(allDone){ ytEnd(bonusGained); return; }
  yt.turn=(yt.turn+1)%yt.count;
  yt.dice=[0,0,0,0,0];
  yt.kept=[false,false,false,false,false];
  yt.rollsUsed=0; yt.busy=false;
  yt.freshTurn=yt.turn;
  var next=yt.players[yt.turn];
  var note='';
  if(cat===11&&score===50) note='<b>요트 50점!</b> ';
  else if(bonusGained) note='<b>윗단 보너스 +35점!</b> ';
  ytMsg(note+'<b>'+esc(cur.name)+'</b> '+YT_CATS[cat].name+' '+score+'점 기록. '+
    (next.isAI?'<b>'+esc(next.name)+'</b> 차례야.':'<b>'+esc(next.name)+'</b> 차례야. 주사위를 굴려봐.'),
    !!note);
  ytRender();
  if(bonusGained){ ytStamp('보너스 +35'); ytSparkles(); ytSnd.fanfare(); }
  if(next.isAI){
    var gid=ytGameId;
    setTimeout(function(){ if(gid===ytGameId) ytAiTurn(); },480);
  }
}
function ytAiTurn(){
  if(!yt||yt.over) return;
  var cur=yt.players[yt.turn];
  if(!cur.isAI) return;
  var gid=ytGameId;
  yt.busy=true;
  ytMsg('<b>'+esc(cur.name)+'</b>가 주사위를 굴리고 있어.');
  ytRender();
  var rollStep=function(){
    if(gid!==ytGameId||!yt||yt.over) return;
    ytAnimateRoll(function(){
      if(gid!==ytGameId||!yt||yt.over) return;
      yt.rollsUsed++;
      ytRender();
      ytCelebrateRoll();
      setTimeout(decideStep,380);
    });
  };
  var decideStep=function(){
    if(gid!==ytGameId||!yt||yt.over) return;
    var special=ytSpecial(yt.dice);
    if(yt.rollsUsed>=3){ scoreStep(special); return; }
    var dec=ytAiDecide(yt.dice,cur.scores,3-yt.rollsUsed,yt.diff);
    if(dec.stop||dec.mask===31){ scoreStep(special); return; }
    yt.kept=[0,1,2,3,4].map(function(i){ return !!(dec.mask&(1<<i)); });
    var keptCount=yt.kept.filter(function(k){ return k; }).length;
    ytMsg(special+'<b>'+esc(cur.name)+'</b>가 주사위 '+keptCount+'개를 보관하고 다시 굴려.',!!special);
    ytRender();
    setTimeout(rollStep,440);
  };
  var scoreStep=function(special){
    if(gid!==ytGameId||!yt||yt.over) return;
    var cat=ytAiChooseCat(yt.dice,cur.scores,yt.diff);
    yt.selectedCat=cat;
    ytMsg(special+'<b>'+esc(cur.name)+'</b>가 '+YT_CATS[cat].name+'에 '+ytScore(cat,yt.dice)+'점 기록해.',!!special);
    ytRender();
    setTimeout(function(){
      if(gid!==ytGameId||!yt||yt.over) return;
      yt.busy=false;
      ytScoreCat(cat);
    },680);
  };
  setTimeout(rollStep,200);
}
function ytEnd(bonusGained){
  yt.over=true; yt.busy=false; yt.selectedCat=null; yt.scoringCat=null;
  var ranked=yt.players.map(function(p){
    return {name:p.name,profileId:p.profileId,total:ytTotal(p.scores),upper:ytUpperSum(p.scores),bonus:ytBonus(p.scores)};
  }).sort(function(a,b){ return b.total-a.total; });
  var top=ranked[0].total;
  var winners=ranked.filter(function(r){ return r.total===top; });
  ytLog('게임 종료! '+winners.map(function(w){ return w.name; }).join(', ')+' 승리 ('+top+'점)');
  ytMsg('<b>'+esc(winners.map(function(w){ return w.name; }).join(', '))+'</b> 승리! 최종 '+top+'점이야.',true);
  ytRender();
  if(bonusGained){ ytStamp('보너스 +35'); }
  ytSparkles();
  var rankHtml='<div class="yt-rank">';
  ranked.forEach(function(r){
    var rank=1+ranked.filter(function(x){ return x.total>r.total; }).length;
    rankHtml+='<div class="'+(rank===1?'first':'')+'"><span class="rk">'+rank+'위</span>'+
      BangProfile.avatarHtml(r.profileId,'yt-ava')+'<span>'+esc(r.name)+'</span>'+
      '<span class="sub2">윗단 '+r.upper+(r.bonus?' + 보너스 35':'')+'</span>'+
      '<span class="sc">'+r.total+'<small>점</small></span></div>';
  });
  rankHtml+='</div>';
  var winFigs='<div class="yt-win-figs">'+winners.map(function(w){
    return '<span class="yt-win-fig">'+BangProfile.figureHtml(w.profileId)+'</span>';
  }).join('')+'</div>';
  showOverlay('<div class="yt-overlay-card">'+winFigs+
    '<h3>'+esc(winners.map(function(w){ return w.name; }).join(', '))+' 승리!</h3>'+
    '<p>'+(winners.length>1?'공동 1위야. ':'')+'12칸을 다 채웠어.</p>'+rankHtml+
    '<div class="row-btns"><button class="primary" id="ytWinAgain">한 판 더</button>'+
    '<button id="ytWinHub">보드방앗간으로</button></div></div>');
  $('ytWinAgain').addEventListener('click',function(){ hideOverlay(); ytStart(); });
  $('ytWinHub').addEventListener('click',function(){ if(window.ytSession&&ytSession.isActive()) ytSession.leave(); ytGameId++; showView('hub'); });
}
function ytShowHelp(){
  var html='<div class="yt-overlay-card"><h3>족보 도움말</h3>'+
    '<p>검은 숫자는 지금 주사위로 그 족보에 기록하면 받는 예상 점수야. 테두리 친 칸이 지금 가장 높은 점수고, 빈칸은 0점이야.</p>'+
    '<div class="yt-help-list"><div class="hgroup">윗단 · 합계 63점 이상이면 보너스 35점</div>';
  var c;
  for(c=0;c<6;c++){
    html+='<div class="hrow"><span class="hn">'+YT_CATS[c].name+'</span><span class="hd">'+
      (c+1)+'이 나온 주사위 눈의 합 (최대 '+((c+1)*5)+'점)</span></div>';
  }
  html+='<div class="hgroup">아랫단</div>';
  var lowerHelp=[
    '주사위 5개 눈의 합',
    '같은 눈 4개 이상이면 주사위 전체 합, 아니면 0점',
    '같은 눈 3개 + 다른 같은 눈 2개면 전체 합. 같은 눈 5개도 인정해',
    '1·2·3·4·5 조합이면 15점',
    '2·3·4·5·6 조합이면 30점',
    '같은 눈 5개면 50점'
  ];
  for(c=6;c<12;c++){
    html+='<div class="hrow"><span class="hn">'+YT_CATS[c].name+'</span><span class="hd">'+lowerHelp[c-6]+'</span></div>';
  }
  html+='</div><div class="row-btns"><button class="primary" id="ytHelpClose">닫기</button></div></div>';
  /* 도움말은 족보 창 크기만큼만, 족보 위에 겹쳐 띄운다 */
  var sheet=$('ytSheet'); if(!sheet) return;
  var oldPop=sheet.querySelector('.yt-help-pop');
  if(oldPop){ oldPop.remove(); return; }
  var pop=document.createElement('div');
  pop.className='yt-help-pop';
  pop.innerHTML=html;
  sheet.appendChild(pop);
  pop.querySelector('#ytHelpClose').addEventListener('click',function(){ pop.remove(); });
}
function ytInProgress(){
  if(!yt||yt.over||$('ytGame').hidden) return false;
  if(yt.rollsUsed>0) return true;
  return yt.players.some(function(p){ return ytFilled(p)>0; });
}
function ytAsk(title,body,okLabel,fn){
  showOverlay('<div class="yt-overlay-card">'+YT_ANCHOR+'<h3>'+title+'</h3><p>'+sentenceBreaks(body)+'</p>'+
    '<div class="row-btns"><button id="ytAskCancel">계속 하기</button>'+
    '<button class="primary" id="ytAskOk">'+okLabel+'</button></div></div>');
  $('ytAskCancel').addEventListener('click',hideOverlay);
  $('ytAskOk').addEventListener('click',function(){ hideOverlay(); fn(); });
}
$('ytStartBtn').addEventListener('click',ytStart);
$('ytRollBtn').addEventListener('click',ytHumanRoll);
$('ytConfirmBtn').addEventListener('click',function(){
  if(yt&&yt.selectedCat!==null&&!yt.busy) ytCommitScore(yt.selectedCat);
});
$('ytConfirmCancel').addEventListener('click',function(){
  if(!yt) return;
  yt.selectedCat=null;
  ytRender();
});
$('ytRestartBtn').addEventListener('click',function(){
  if(ytInProgress()){
    ytAsk('다시 시작할까?','지금까지 기록한 점수가 사라져.','다시 시작',function(){ ytStart(); });
  }else{ hideOverlay(); ytStart(); }
});
$('ytToSetupBtn').addEventListener('click',function(){
  var go=function(){
    if(window.ytSession&&ytSession.isActive()) ytSession.leave();
    ytGameId++; $('ytConfirm').hidden=true;
    $('ytGame').hidden=true; $('ytSetup').hidden=false; window.scrollTo(0,0);
  };
  if(ytInProgress()) ytAsk('설정으로 돌아갈까?','진행 중인 게임이 끝나고 점수가 사라져.','설정으로',go);
  else go();
});
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-yt-back]'):null;
  if(!btn||$('viewYacht').hidden) return;
  if(!ytInProgress()) return;
  e.preventDefault();
  e.stopPropagation();
  ytAsk('보드방앗간으로 나갈까?','진행 중인 게임이 끝나고 점수가 사라져.','나가기',function(){
    if(window.ytSession&&ytSession.isActive()) ytSession.leave();
    ytGameId++; showView('hub');
  });
},true);

showView('yacht');

/* ================= 온라인 멀티 ================= */
var ytOnlinePrevDice='', ytOnlineOverShown=false;
function ytOnlineView(view){
  var st=view.state; if(!st) return;
  $('ytSetup').hidden=true; $('ytGame').hidden=false;
  var prevSel=(yt&&yt.mode==='online'&&st.turn===view.you&&st.rollsUsed>0)?yt.selectedCat:null;
  if(prevSel!==null&&st.players[view.you].scores[prevSel]!==null) prevSel=null;
  var diceKey=st.turn+':'+st.rollsUsed+':'+st.dice.join(',');
  var rolled=diceKey!==ytOnlinePrevDice&&st.rollsUsed>0;
  ytOnlinePrevDice=diceKey;
  yt={mode:'online',count:st.players.length,diff:1,
      players:st.players.map(function(p,i){
        return {name:p.name,isAI:i!==view.you,profileId:p.profileId,scores:p.scores};
      }),
      turn:st.turn,dice:st.dice,kept:st.kept,rollsUsed:st.rollsUsed,
      busy:false,over:st.over,selectedCat:prevSel,scoringCat:null,
      rollingMask:0,landedMask:rolled?31:0,showAll:false,freshTurn:st.turn,log:view.log||[]};
  ytMsg(esc(view.msg),/요트|보너스|승리/.test(view.msg));
  ytRender();
  if(rolled){ ytSnd.roll(); ytCelebrateRoll(); }
  if(st.over&&!ytOnlineOverShown){
    ytOnlineOverShown=true;
    ytEnd(false);
  }
  if(!st.over) ytOnlineOverShown=false;
}
var ytSession=BangMulti.createSession({
  game:'yacht',title:'요트 다이스',min:2,max:4,mount:'ytRoom',
  getOptions:function(){
    return {totalPlayers:+segVal('ytCountSeg'),options:{}};
  },
  onView:ytOnlineView,
  onLeave:function(){
    ytGameId++; hideOverlay(); $('ytConfirm').hidden=true;
    $('ytGame').hidden=true; $('ytSetup').hidden=false; window.scrollTo(0,0);
  }
});
window.ytSession=ytSession;
document.addEventListener('click',function(e){
  if(!e.target.closest||!e.target.closest('[data-yt-back]')) return;
  if(ytSession.isActive()&&!ytInProgress()) ytSession.leave();
},true);
