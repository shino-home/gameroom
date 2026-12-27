/* ================= 섯다 ================= */
var sd=null;
function sdDeck(){
  return hwDeck().filter(function(c){ return c.m<=10&&c.type!=='피'; });
}
function sdHandInfo(cards){
  var a=cards[0],b=cards[1];
  var months=[a.m,b.m].sort(function(x,y){ return x-y; });
  var key=months.join('+');
  var bothGwang=a.type==='광'&&b.type==='광';
  var info={rank:0,name:'',special:null};
  if(bothGwang&&key==='3+8'){ info.rank=100; info.name='38광땡'; return info; }
  if(bothGwang&&(key==='1+8'||key==='1+3')){
    info.rank=99; info.name=(key==='1+8'?'18':'13')+'광땡'; return info;
  }
  if(a.m===b.m){
    info.rank=80+a.m;
    info.name=a.m===10?'장땡':a.m===1?'삥땡':a.m+'땡';
    return info;
  }
  var named={'1+2':[75,'알리'],'1+4':[74,'독사'],'1+9':[73,'구삥'],
             '1+10':[72,'장삥'],'4+10':[71,'장사'],'4+6':[70,'세륙']};
  if(named[key]){ info.rank=named[key][0]; info.name=named[key][1]; }
  else{
    var kkeut=(a.m+b.m)%10;
    info.rank=10+kkeut;
    info.name=kkeut===9?'갑오':kkeut===0?'망통':kkeut+'끗';
  }
  // specials (fall back to kkeut rank above if condition not met)
  var yeol4=cards.some(function(c){ return c.m===4&&c.type==='열'; });
  var yeol7=cards.some(function(c){ return c.m===7&&c.type==='열'; });
  var yeol9=cards.some(function(c){ return c.m===9&&c.type==='열'; });
  var gwang3=cards.some(function(c){ return c.m===3&&c.type==='광'; });
  if(yeol4&&yeol7){ info.special='암행어사'; info.name='암행어사 (1끗)'; }
  else if(gwang3&&yeol7){ info.special='땡잡이'; info.name='땡잡이 (망통)'; }
  else if(yeol4&&yeol9){ info.special='멍텅구리구사'; info.name='멍텅구리구사 (3끗)'; }
  else if(key==='4+9'){ info.special='구사'; info.name='구사 (3끗)'; }
  return info;
}
function sdCompare(a,b){
  // 1: a wins, -1: b wins, 0: tie (pairwise, specials applied)
  if(a.special==='암행어사'&&b.rank===99) return 1;
  if(b.special==='암행어사'&&a.rank===99) return -1;
  if(a.special==='땡잡이'&&b.rank>=81&&b.rank<=89) return 1;
  if(b.special==='땡잡이'&&a.rank>=81&&a.rank<=89) return -1;
  if(a.rank>b.rank) return 1;
  if(a.rank<b.rank) return -1;
  return 0;
}
function sdStrength(cards,deck){
  var mine=sdHandInfo(cards),win=0,tie=0,total=0;
  for(var i=0;i<deck.length;i++)for(var j=i+1;j<deck.length;j++){
    var opp=sdHandInfo([deck[i],deck[j]]);
    var r=sdCompare(mine,opp);
    if(r>0) win++; else if(r===0) tie++;
    total++;
  }
  return total?(win+tie*0.5)/total:0.5;
}
NG.seotda={
  name:'섯다',desc:'화투 두 장 족보와 배팅 심리전. 광땡부터 망통까지.',
  players:'2~4명',min:2,max:4,time:'한 판 15분',genreLabel:'화투 · 배팅',genres:'화투 카드 블러핑',art:'a-seotda',
  svg:'<g transform="translate(14 16) rotate(-9 24 36) scale(.8)">'+gsCardSvg(gsFakeCard(3,'광'))+'</g>'+
      '<g transform="translate(58 12) rotate(9 24 36) scale(.8)">'+gsCardSvg(gsFakeCard(8,'광'))+'</g>',
  setupArt:function(){
    return '<div class="sd-setup-art"><span class="sd-lantern l"></span><span class="sd-lantern r"></span>'+
      '<div class="sd-setup-fan">'+
      gsCardHtml(gsFakeCard(3,'광'))+gsCardHtml(gsFakeCard(8,'광'))+gsCardHtml(gsFakeCard(1,'광'))+
      '</div><div class="sd-setup-cap">전통 객잔 섯다판<small>등불 아래 자주색 테이블에서 펼치는 심리전</small></div></div>';
  },
  setup:[ngCountField(2,4,3,'게임용 칩 1,000개로 시작해. 판돈은 계속 이어져.'),ngDiffField()],
  rules:[
    '1~10월 화투 20장 중 <b>2장</b>을 받아 족보를 겨뤄. 기본 판돈 10칩을 내고 시작해.',
    '족보 순서: <b>38광땡 > 18·13광땡 > 장땡~삥땡 > 알리 > 독사 > 구삥 > 장삥 > 장사 > 세륙 > 갑오(9끗) > 끗 > 망통</b>.',
    '특수패: <b>암행어사</b>(4열+7열)는 13·18광땡을 잡고, <b>땡잡이</b>(3광+7열)는 1~9땡을 잡아. 조건이 안 맞으면 그냥 끗이야.',
    '<b>구사</b>(4+9)는 상대 최고 패가 알리 이하일 때, <b>멍텅구리구사</b>(4열+9열)는 9땡 이하일 때 재경기야. 판돈은 그대로 이어져.',
    '차례대로 체크·콜·레이즈·다이를 골라. 한 명만 남거나 모두 맞추면 패를 공개해. 동점이면 판돈을 나눠.'
  ],
  rulesHtml:function(){
    var C=function(m,t,sub){ return gsCardHtml(gsFakeCard(m,t,sub)); };
    var rows=[
      [C(3,'광')+C(8,'광'),'1~10월 화투 20장 중 <b>2장</b>을 받아. 기본 판돈 10칩을 내고, 차례대로 체크·콜·레이즈·다이를 골라.'],
      [C(1,'광')+C(3,'광'),'<b>광땡</b>이 가장 세. 38광땡 > 18·13광땡 순서야.'],
      [C(10,'열')+C(10,'띠'),'<b>땡</b>은 같은 달 두 장. 장땡(10)부터 삥땡(1)까지 숫자가 클수록 세.'],
      [C(1,'광')+C(2,'열','고도리'),'<b>알리·독사·구삥·장삥·장사·세륙</b>은 정해진 조합. 그 아래는 두 달 합 끝자리인 <b>끗</b>이야. 9끗은 갑오, 0끗은 망통.'],
      [C(4,'열','고도리')+C(7,'열'),'<b>암행어사</b>(4열+7열)는 13·18광땡을, <b>땡잡이</b>(3광+7열)는 1~9땡을 잡아. 조건이 안 맞으면 그냥 끗이야.'],
      [C(4,'띠','초단')+C(9,'띠','청단'),'<b>구사</b>(4+9)는 상대 최고 패가 알리 이하일 때, <b>멍텅구리구사</b>(4열+9열)는 9땡 이하일 때 재경기야. 판돈은 그대로 이어져.']
    ];
    return rows.map(function(r){
      return '<li class="sd-rule"><span class="ric">'+r[0]+'</span><span>'+r[1]+'</span></li>';
    }).join('');
  },
  start:function(opts){
    var count=+opts.count;
    sd={count:count,diff:+opts.diff,handNo:0,starter:0,over:false,pot:0,currentBet:0,
        showdown:false,sound:true,settle:null,stamp:null,dealAnim:false,revealAnim:false,prevPot:-1,
        players:ngPlayerNames(count).map(function(n,i){
          return {name:n,isAI:i>0,chips:1000,cards:[],bet:0,folded:false,acted:false,
                  lastAct:'',lastCls:'',paid:0};
        })};
    sdStartHand(0);
  }
};
function sdAlive(){ return sd.players.filter(function(p){ return !p.folded; }); }
function sdStartHand(carryPot){
  sd.handNo++;
  sd.pot=carryPot||0;
  sd.currentBet=0;
  sd.showdown=false;
  sd.settle=null; sd.stamp=null; sd.revealAnim=false; sd.prevPot=-1;
  var deck=shuffle(sdDeck());
  sd.players.forEach(function(p){
    p.cards=[]; p.bet=0; p.folded=p.chips<10; p.acted=false;
    p.lastAct=''; p.lastCls=''; p.paid=0;
    if(!p.folded){
      p.chips-=10; sd.pot+=10; p.paid=10;
      p.cards=[deck.pop(),deck.pop()];
    }
  });
  sd.dealAnim=true;
  ngLater(function(){ if(sd) sd.dealAnim=false; },900);
  sdSound('deal');
  sd.deck=deck;
  sd.turn=sd.starter;
  while(sd.players[sd.turn].folded) sd.turn=(sd.turn+1)%sd.count;
  ngLog(sd.handNo+'판 시작 · 판돈 '+sd.pot+'칩');
  var me=sd.players[0];
  if(me.folded){ sdEndGame(); return; }
  ngMsg('<b>'+sd.handNo+'판</b> 시작! 내 패는 <b>'+sdHandInfo(me.cards).name+'</b>이야. 배팅을 시작해.');
  sdRender();
  sdNextTurn(true);
}
function sdNeedsAction(p){
  return !p.folded&&p.chips>0&&(!p.acted||p.bet<sd.currentBet);
}
function sdNextTurn(first){
  if(sd.over) return;
  var alive=sdAlive();
  if(alive.length<=1){ sdAward(alive[0],'다른 사람이 모두 다이했어'); return; }
  if(!sd.players.some(sdNeedsAction)){ sdShowdown(); return; }
  if(!first) sd.turn=(sd.turn+1)%sd.count;
  var guard=0;
  while(!sdNeedsAction(sd.players[sd.turn])&&guard++<20){
    sd.turn=(sd.turn+1)%sd.count;
  }
  sdRender();
  if(sd.turn===0) sdHumanActions();
  else{
    ngActions([]);
    ngLater(sdAiAct,900);
  }
}
function sdHumanActions(){
  var me=sd.players[0];
  var callAmt=Math.min(sd.currentBet-me.bet,me.chips);
  var acts=[];
  acts.push({label:callAmt===0?'체크':'콜 '+callAmt+'칩',cls:'primary',
    sub:'판돈 '+sd.pot+'칩 · 내 칩 '+me.chips,
    fn:function(){ sdBet(0,callAmt); }});
  [20,50].forEach(function(raise){
    var amt=callAmt+raise;
    if(me.chips>amt){
      acts.push({label:'레이즈 +'+raise,sub:'총 '+amt+'칩 걸기',
        fn:function(){ sdBet(0,amt); }});
    }
  });
  if(me.chips>callAmt&&me.chips<=callAmt+50){
    acts.push({label:'올인 '+me.chips+'칩',cls:'danger',fn:function(){ sdBet(0,me.chips); }});
  }
  acts.push({label:'다이',sub:'이번 판 포기',fn:function(){
    ngActions([]);
    me.folded=true; me.acted=true; me.lastAct='다이'; me.lastCls='fold';
    sdSound('fold');
    ngLog('나 다이');
    ngMsg('다이했어. 남은 사람들끼리 계속해.');
    sdRender();
    ngLater(function(){ sdNextTurn(false); },700);
  }});
  ngActions(acts);
}
function sdBet(playerIdx,amount){
  ngActions([]);
  var p=sd.players[playerIdx];
  amount=Math.min(amount,p.chips);
  var prevBet=sd.currentBet;
  p.chips-=amount; p.bet+=amount; sd.pot+=amount; p.paid+=amount;
  p.acted=true;
  sdSound(amount>0?'chip':'check');
  if(p.bet>sd.currentBet){
    p.lastAct=(p.chips===0?'올인 ':'레이즈 +')+(p.bet-prevBet);
    p.lastCls=p.chips===0?'allin':'raise';
    sd.currentBet=p.bet;
    sd.players.forEach(function(q,i){ if(i!==playerIdx&&!q.folded) q.acted=false; });
    ngLog(esc(p.name)+' 레이즈 · 현재 베팅 '+sd.currentBet+'칩');
  }else{
    p.lastAct=amount===0?'체크':(p.chips===0?'올인 콜':'콜 '+amount);
    p.lastCls=amount===0?'check':(p.chips===0?'allin':'call');
    ngLog(esc(p.name)+(amount===0?' 체크':' 콜 '+amount+'칩'));
  }
  sdRender();
  ngLater(function(){ sdNextTurn(false); },playerIdx===0?350:650);
}
function sdAiAct(){
  if(sd.over||sd.turn===0) return;
  var idx=sd.turn,p=sd.players[idx];
  var aliveCount=sdAlive().length;
  var ownIds=p.cards.map(function(c){ return c.id; });
  var unknown=sdDeck().filter(function(c){ return ownIds.indexOf(c.id)===-1; });
  var s=Math.pow(sdStrength(p.cards,unknown),Math.max(1,aliveCount-1));
  s+=ngNoise(sd.diff,0.16);
  var callAmt=Math.min(sd.currentBet-p.bet,p.chips);
  var potOdds=callAmt/(sd.pot+callAmt+1);
  var bluff=sd.diff>0&&Math.random()<(sd.diff===2?0.09:0.05);
  if(callAmt>0&&s<potOdds*0.92&&!bluff){
    p.folded=true; p.acted=true; p.lastAct='다이'; p.lastCls='fold';
    sdSound('fold');
    ngLog(esc(p.name)+' 다이');
    ngMsg('<b>'+esc(p.name)+'</b>가 다이했어.');
    sdRender();
    ngLater(function(){ sdNextTurn(false); },700);
    return;
  }
  if((s>0.72||bluff)&&p.chips>callAmt+20&&Math.random()<0.75){
    var raise=s>0.88?50:20;
    var amt=Math.min(callAmt+raise,p.chips);
    ngMsg('<b>'+esc(p.name)+'</b>가 레이즈했어!');
    sdBet(idx,amt);
    return;
  }
  ngMsg('<b>'+esc(p.name)+'</b>가 '+(callAmt===0?'체크':'콜')+'했어.');
  sdBet(idx,callAmt);
}
function sdShowdown(){
  ngActions([]);
  sd.showdown=true;
  var alive=sdAlive();
  var infos=alive.map(function(p){ return {p:p,info:sdHandInfo(p.cards)}; });
  var bestRank=Math.max.apply(null,infos.map(function(x){ return x.info.rank; }));
  // 구사 재경기
  var redeal=infos.some(function(x){
    if(x.info.special==='구사') return bestRank<=75&&x.info.rank<bestRank;
    if(x.info.special==='멍텅구리구사') return bestRank<=89&&x.info.rank<bestRank;
    return false;
  });
  sd.revealAnim=true;
  ngLater(function(){ if(sd) sd.revealAnim=false; },900);
  sdSound('flip');
  if(redeal){
    sd.stamp={text:'구사 재경기',sub:'판돈 '+sd.pot+'칩 이월',cls:'gold'};
    sdRender();
    ngMsg('구사! 재경기야. 판돈 <b>'+sd.pot+'칩</b>은 그대로 이어져.');
    ngLog('구사 재경기 · 판돈 '+sd.pot+'칩 이월');
    ngActions([{label:'재경기 시작',cls:'primary',fn:function(){
      var pot=sd.pot; sd.handNo--;
      sdStartHand(pot);
    }}]);
    return;
  }
  // winner with specials: a caught hand (13/18광땡 vs 암행어사,
  // 1~9땡 vs 땡잡이) is dead, then highest rank wins.
  // (old pairwise champion was order-dependent in 3-way specials)
  var hasAmhaeng=infos.some(function(x){ return x.info.special==='암행어사'; });
  var hasTtaengjabi=infos.some(function(x){ return x.info.special==='땡잡이'; });
  infos.forEach(function(x){
    x.eff=x.info.rank;
    if(hasAmhaeng&&x.info.rank===99) x.eff=0;
    if(hasTtaengjabi&&x.info.rank>=81&&x.info.rank<=89) x.eff=0;
  });
  var topEff=Math.max.apply(null,infos.map(function(x){ return x.eff; }));
  var winners=infos.filter(function(x){ return x.eff===topEff; });
  var share=Math.floor(sd.pot/winners.length);
  var remainder=sd.pot-share*winners.length;
  winners.forEach(function(x,i){
    x.gain=share+(i<remainder?1:0);
    x.p.chips+=x.gain;
  });
  var msg='패 공개! '+infos.map(function(x){
    return esc(x.p.name)+' <b>'+x.info.name+'</b>';
  }).join(' · ')+'. <b>'+winners.map(function(x){ return esc(x.p.name); }).join(', ')+
    '</b> 승리, '+share+'칩 획득.';
  ngMsg(msg);
  ngLog(msg.replace(/<[^>]+>/g,''));
  sd.stamp={text:winners.length>1?'동점 나눠 갖기':'승리',
            sub:winners.map(function(x){ return x.p.name; }).join(', ')+' · +'+share+'칩',
            cls:winners.some(function(x){ return x.p===sd.players[0]; })?'gold':''};
  sd.settle=sdSettleRows(winners.map(function(x){ return x.p; }),
    infos.reduce(function(m,x){ m[x.p.name]=x; return m; },{}));
  sdSound(winners.some(function(x){ return x.p===sd.players[0]; })?'win':'lose');
  sd.pot=0;
  sdRender();
  sdAfterHand();
}
function sdAward(winner,reason){
  ngActions([]);
  if(!winner){ sdEndGame(); return; }
  var potAmt=sd.pot;
  winner.chips+=potAmt;
  ngMsg(reason+'. <b>'+esc(winner.name)+'</b>가 판돈 '+potAmt+'칩을 가져가.');
  ngLog(esc(winner.name)+' 승리 · '+potAmt+'칩');
  sd.stamp={text:'승리',sub:winner.name+' · +'+potAmt+'칩',
            cls:winner===sd.players[0]?'gold':''};
  var gains={}; gains[winner.name]={gain:potAmt};
  sd.settle=sdSettleRows([winner],gains);
  sdSound(winner===sd.players[0]?'win':'lose');
  sd.pot=0;
  sdRender();
  sdAfterHand();
}
function sdSettleRows(winnerPlayers,gainMap){
  return sd.players.map(function(p,i){
    var g=gainMap[p.name];
    var revealed=sd.showdown&&!p.folded&&p.cards.length;
    return {idx:i,name:p.name,win:winnerPlayers.indexOf(p)!==-1,
      hand:revealed?sdHandInfo(p.cards).name:(p.folded?(p.cards.length?'다이 · 비공개':'칩 부족'):'비공개'),
      delta:(g?g.gain:0)-p.paid,chips:p.chips};
  });
}
function sdAfterHand(){
  ngActions([]);
  ngLater(function(){
    var broke=sd.players[0].chips<10;
    var aiAlive=sd.players.slice(1).some(function(p){ return p.chips>=10; });
    if(broke||!aiAlive){ sdEndGame(); return; }
    ngActions([
      {label:'다음 판으로',cls:'primary',sub:'내 칩 '+sd.players[0].chips+'개',
        fn:function(){ sd.starter=(sd.starter+1)%sd.count; sdStartHand(0); }},
      {label:'그만하고 결과 보기',fn:sdEndGame}
    ]);
  },800);
}
function sdEndGame(){
  sd.over=true;
  ngActions([]);
  var rows=sd.players.map(function(p,i){ return {name:p.name,score:p.chips,idx:i}; })
    .sort(function(a,b){ return b.score-a.score; });
  var winners=rows.filter(function(r){ return r.score===rows[0].score; });
  var title=winners.length>1?'공동 승리!':
    (rows[0].idx===0?'내 승리!':esc(rows[0].name)+' 승리!');
  var rankHtml='<div class="sd-rank">'+rows.map(function(r){
    var rank=1+rows.filter(function(x){ return x.score>r.score; }).length;
    return '<div class="rrow'+(rank===1?' first':'')+'"><span class="rk">'+rank+'위</span>'+
      '<span class="av">'+sdAvatar(r.idx,rank===1?'happy':'sad')+'</span>'+
      '<span>'+esc(r.name)+(r.idx>0?' (AI)':'')+'</span>'+
      '<span class="sc">'+r.score+'<small>칩</small></span></div>';
  }).join('')+'</div>';
  showOverlay('<div class="sd-pop"><div class="pop-art">'+
    gsCardHtml(gsFakeCard(3,'광'))+gsCardHtml(gsFakeCard(8,'광'))+gsCardHtml(gsFakeCard(1,'광'))+'</div>'+
    '<h3>'+title+'</h3>'+
    '<p style="text-align:center">'+sd.handNo+'판 진행한 최종 게임용 칩이야.</p>'+rankHtml+
    '<div class="row-btns"><button class="primary" id="sdFinalAgain">한 판 더</button>'+
    '<button id="sdFinalSetup">설정으로</button>'+
    '<button id="sdFinalHub">보드방앗간으로</button></div></div>');
  $('sdFinalAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  $('sdFinalSetup').addEventListener('click',sdToSetup);
  $('sdFinalHub').addEventListener('click',sdLeave);
  sdRender();
}
/* ---- seotda graphics helpers (hwatu cards shared with gostop) ---- */
var SD_AV=[
  {bg:'#fde8d8',cloth:'#5e1f33',hat:'sangtu'},
  {bg:'#dce9f5',cloth:'#2e5fa3',hat:'gat'},
  {bg:'#e6f0dc',cloth:'#2e6b4f',hat:'dugeon'},
  {bg:'#f7e3ea',cloth:'#8a5a1e',hat:'gat2'}
];
function sdAvatar(idx,mood){
  var a=SD_AV[idx%SD_AV.length];
  var mouth=mood==='happy'?'<path d="M42 62q8 8 16 0" fill="none" stroke="#6b4226" stroke-width="3.4" stroke-linecap="round"/>'
    :mood==='sad'?'<path d="M43 66q7-6 14 0" fill="none" stroke="#6b4226" stroke-width="3.4" stroke-linecap="round"/>'
    :'<path d="M44 63q6 5 12 0" fill="none" stroke="#6b4226" stroke-width="3.2" stroke-linecap="round"/>';
  var hat='';
  if(a.hat==='gat'||a.hat==='gat2'){
    hat='<path d="M22 34q28-14 56 0l4 7q-32-10-64 0z" fill="#2b2118"/>'+
      '<path d="M36 30q2-16 14-18q12 2 14 18q-14-6-28 0z" fill="#3a2c1e"/>'+
      '<circle cx="50" cy="20" r="3.4" fill="'+(a.hat==='gat'?'#d9a441':'#c0392b')+'"/>';
  }else if(a.hat==='dugeon'){
    hat='<path d="M27 38q3-17 23-17t23 17q-11-7-23-7t-23 7z" fill="#7a4a5e"/>'+
      '<path d="M27 38q23-9 46 0l-2 6q-21-8-42 0z" fill="#5e3547"/>';
  }else{
    hat='<path d="M26 40q4-20 24-20t24 20q-12-9-24-9t-24 9z" fill="#4a3421"/>'+
      '<circle cx="50" cy="17" r="6" fill="#4a3421"/>';
  }
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+
    '<circle cx="50" cy="50" r="47" fill="'+a.bg+'"/>'+
    '<path d="M24 100q4-22 26-22t26 22z" fill="'+a.cloth+'"/>'+
    '<path d="M42 80l8 12 8-12-8-3z" fill="#fff8ea"/>'+
    '<circle cx="50" cy="52" r="25" fill="#f7d9b8"/>'+hat+
    '<circle cx="41" cy="53" r="3" fill="#2b2118"/><circle cx="59" cy="53" r="3" fill="#2b2118"/>'+
    '<ellipse cx="34" cy="61" rx="5" ry="3.2" fill="#f2a0a8" opacity=".8"/>'+
    '<ellipse cx="66" cy="61" rx="5" ry="3.2" fill="#f2a0a8" opacity=".8"/>'+
    mouth+'</svg>';
}
/* ---- sound (WebAudio synth, mute toggle) ---- */
var sdAudioCtx=null;
function sdSound(kind){
  if(!sd||!sd.sound) return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    if(!sdAudioCtx) sdAudioCtx=new AC();
    var ctx=sdAudioCtx;
    if(ctx.state==='suspended') ctx.resume();
    var t=ctx.currentTime;
    function noise(dur,freq,gain,type){
      var len=Math.max(1,Math.floor(ctx.sampleRate*dur));
      var buf=ctx.createBuffer(1,len,ctx.sampleRate);
      var d=buf.getChannelData(0);
      for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
      var src=ctx.createBufferSource(); src.buffer=buf;
      var f=ctx.createBiquadFilter(); f.type=type||'bandpass'; f.frequency.value=freq; f.Q.value=0.9;
      var g=ctx.createGain(); g.gain.setValueAtTime(gain,t);
      g.gain.exponentialRampToValueAtTime(0.001,t+dur);
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
    }
    function tone(freq,dur,gain,delay,type){
      var o=ctx.createOscillator(); o.type=type||'sine'; o.frequency.value=freq;
      var g=ctx.createGain(); var st=t+(delay||0);
      g.gain.setValueAtTime(0.0001,st);
      g.gain.exponentialRampToValueAtTime(gain,st+0.015);
      g.gain.exponentialRampToValueAtTime(0.0001,st+dur);
      o.connect(g); g.connect(ctx.destination); o.start(st); o.stop(st+dur+0.05);
    }
    if(kind==='chip'){ tone(2400,0.07,0.10); tone(3200,0.09,0.08,0.045); noise(0.05,4200,0.10,'highpass'); }
    else if(kind==='check'){ tone(520,0.08,0.10,0,'triangle'); noise(0.05,700,0.16,'lowpass'); }
    else if(kind==='fold'){ noise(0.14,1500,0.16,'highpass'); }
    else if(kind==='deal'){ noise(0.10,2000,0.14,'highpass'); noise(0.10,1700,0.12,'highpass'); }
    else if(kind==='flip'){ noise(0.16,2400,0.20,'highpass'); tone(740,0.12,0.10,0.05,'triangle'); }
    else if(kind==='win'){ [523,659,784,1046].forEach(function(f,i){ tone(f,0.26,0.15,i*0.11,'triangle'); }); }
    else if(kind==='lose'){ [392,330,262].forEach(function(f,i){ tone(f,0.28,0.13,i*0.13,'triangle'); }); }
  }catch(e){ /* 소리는 없어도 게임 진행에 영향 없음 */ }
}
function sdSeatHtml(p,i,pos){
  var isMe=i===0;
  var active=sd.turn===i&&!sd.showdown&&!sd.over&&!p.folded;
  var winner=!!(sd.settle&&sd.settle[i]&&sd.settle[i].win);
  var mood=winner?'happy':(p.folded?'sad':'');
  var cardsHtml='',handName='';
  if(p.cards.length){
    if(isMe||sd.showdown){
      cardsHtml=p.cards.map(function(c,k){
        var cls=(sd.dealAnim&&isMe?'deal':'')+(sd.revealAnim&&!isMe?' flip':'');
        return gsCardHtml(c,{cls:cls.trim(),style:'--d:'+(k*130)+'ms'});
      }).join('');
      if(isMe||!p.folded) handName=sdHandInfo(p.cards).name;
    }else{
      cardsHtml=p.cards.map(function(c,k){
        return gsBackHtml(sd.dealAnim?'deal':'','--d:'+(i*160+k*130)+'ms');
      }).join('');
    }
  }else{
    cardsHtml='<span style="color:#e8c9a8;font-size:12px;font-weight:800">패 없음</span>';
  }
  var betLine='';
  if(p.bet>0||p.lastAct){
    betLine='<div class="sd-betline">'+
      (p.bet>0?'<span class="sd-bet">'+sdChipHtml(p.bet)+'베팅 '+p.bet+'칩</span>':'')+
      (p.lastAct?'<span class="sd-act-badge '+p.lastCls+'">'+esc(p.lastAct)+'</span>':'')+
      '</div>';
  }
  return '<div class="sd-seat pos-'+pos+(isMe?' me':'')+(active?' active':'')+
    (p.folded?' folded':'')+(winner?' winner':'')+'">'+
    '<div class="sd-plaque"><span class="av">'+sdAvatar(i,mood)+'</span>'+
    '<span class="who"><span class="nm">'+esc(p.name)+(isMe?'<em>나</em>':'<em>AI</em>')+'</span>'+
    '<span class="chips">'+sdChipHtml(p.chips)+'<b>'+p.chips+'</b>칩 보유</span></span>'+
    (active?'<span class="sd-turn">차례</span>':'')+'</div>'+
    '<div class="sd-cards">'+cardsHtml+'</div>'+
    (handName?'<div class="sd-hand-name">'+esc(handName)+'</div>':'')+
    (isMe?'<div class="sd-my-info">'+betLine.replace('sd-betline','sd-betline" style="display:contents')+'</div>':betLine)+
    '</div>';
}
function sdRender(){
  if(!sd) return;
  var posMap={2:['top'],3:['left','right'],4:['left','top','right']}[sd.count];
  var seats='';
  for(var i=1;i<sd.count;i++) seats+=sdSeatHtml(sd.players[i],i,posMap[i-1]);
  var bump=sd.prevPot>=0&&sd.pot!==sd.prevPot;
  sd.prevPot=sd.pot;
  var center='<div class="sd-center pos-center">'+
    '<div class="sd-pot-pile">'+sdPotPileHtml(sd.pot)+'</div>'+
    '<div class="sd-pot-lab">판돈</div>'+
    '<div class="sd-pot-amt'+(bump?' bump':'')+'">'+sd.pot+'<small>칩</small></div>'+
    '<div class="sd-pot-sub"><b>'+sd.handNo+'판</b> · 현재 베팅 <b>'+sd.currentBet+'칩</b>'+
    (sd.showdown?' · 패 공개':'')+'</div>'+
    (sd.stamp?'<div class="sd-stamp '+sd.stamp.cls+'">'+esc(sd.stamp.text)+
      '<small>'+esc(sd.stamp.sub)+'</small></div>':'')+
    '</div>';
  var html='<div class="sd-tools">'+
    '<button type="button" class="sd-tool" id="sdHelpBtn">족보표</button>'+
    '<button type="button" class="sd-tool'+(sd.sound?' on':'')+'" id="sdSoundBtn" aria-pressed="'+sd.sound+'">소리 '+(sd.sound?'켜짐':'꺼짐')+'</button>'+
    '</div>'+
    '<div class="sd-table"><div class="sd-felt n'+sd.count+'">'+
    seats+center+sdSeatHtml(sd.players[0],0,'me')+
    '</div></div>';
  if(sd.settle){
    html+='<div class="sd-settle"><h4><span class="stamp">'+sd.handNo+'판</span>정산</h4>'+
      '<div class="cap">기본 판돈 10칩과 베팅을 뺀 이번 판 손익이야.</div>'+
      '<div class="sd-srows">'+sd.settle.map(function(r){
        return '<div class="sd-srow'+(r.win?' win':'')+'">'+
          '<span class="av">'+sdAvatar(r.idx,r.win?'happy':'sad')+'</span>'+
          '<span class="who"><span class="nm">'+esc(r.name)+(r.win?' · 승리':'')+'</span>'+
          '<span class="hn" style="display:block">'+esc(r.hand)+'</span></span>'+
          '<span class="delta'+(r.delta>0?' plus':'')+'">'+(r.delta>0?'+':'')+r.delta+'칩</span>'+
          '<span class="left">남은 칩<b>'+r.chips+'</b></span></div>';
      }).join('')+'</div></div>';
  }
  html+='<div class="sd-foot" id="sdFoot">'+
    '<button type="button" id="sdRestartBtn">다시 시작</button>'+
    '<button type="button" id="sdSetupBtn">설정으로</button>'+
    '<button type="button" id="sdHubBtn">보드방앗간으로</button></div>';
  ngArea(html);
  document.querySelectorAll('#sdFoot').forEach(function(el){
    if(!$('ngArea').contains(el)) el.remove();
  });
  var foot=$('sdFoot');
  if(foot&&$('ngLog')) $('ngLog').before(foot);
  $('sdHelpBtn').addEventListener('click',sdHelpOverlay);
  $('sdSoundBtn').addEventListener('click',function(){
    sd.sound=!sd.sound; sdRender();
  });
  $('sdRestartBtn').addEventListener('click',function(){ sdConfirmDialog('restart'); });
  $('sdSetupBtn').addEventListener('click',function(){ sdConfirmDialog('setup'); });
  $('sdHubBtn').addEventListener('click',function(){ sdConfirmDialog('leave'); });
}
function sdToSetup(){
  ngGameId++; ngClearTimers(); hideOverlay();
  $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
}
function sdLeave(){
  ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
}
function sdConfirmDialog(kind){
  if(sd&&sd.over){
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') sdToSetup();
    else sdLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',leave:'보드방앗간으로 나갈까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기'};
  showOverlay('<div class="sd-pop"><div class="pop-art">'+
    gsCardHtml(gsFakeCard(3,'광'))+gsCardHtml(gsFakeCard(8,'광'))+'</div>'+
    '<h3>'+titles[kind]+'</h3>'+
    '<p style="text-align:center">진행 중인 게임이 끝나고 칩이 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="sdConfirmYes">'+labels[kind]+'</button>'+
    '<button id="sdConfirmNo">계속하기</button></div></div>');
  $('sdConfirmNo').addEventListener('click',hideOverlay);
  $('sdConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') sdToSetup();
    else sdLeave();
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('sd-mode')) return;
  if(!sd||sd.over||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  sdConfirmDialog('leave');
},true);
function sdHelpOverlay(){
  var C=function(m,t,sub){ return gsCardHtml(gsFakeCard(m,t,sub)); };
  function row(cards,txt,pts){
    return '<div class="sd-help-row"><span class="ric">'+cards+'</span><span>'+txt+'</span>'+
      (pts?'<span class="pts">'+pts+'</span>':'')+'</div>';
  }
  showOverlay('<div class="sd-pop"><h3>섯다 족보표</h3>'+
    '<p style="text-align:center;margin:0 0 4px">위에서 아래로 셀수록 강한 족보야. 1~10월 화투 20장 중 2장을 써.</p>'+
    '<div class="sd-help-sec">광땡 · 땡</div>'+
    row(C(3,'광')+C(8,'광'),'<b>38광땡</b> 가장 강한 패','1위')+
    row(C(1,'광')+C(8,'광'),'<b>18광땡 · 13광땡</b> 광 두 장','2위')+
    row(C(10,'열')+C(10,'띠'),'<b>땡</b> 같은 달 두 장. 장땡(10)부터 삥땡(1)까지','3위')+
    '<div class="sd-help-sec">이름 족보 · 끗</div>'+
    row(C(1,'광')+C(2,'열','고도리'),'<b>알리</b> 1+2','4위')+
    row(C(1,'광')+C(4,'열','고도리'),'<b>독사</b> 1+4','5위')+
    row(C(1,'광')+C(9,'열','국진'),'<b>구삥</b> 1+9','6위')+
    row(C(1,'광')+C(10,'열'),'<b>장삥</b> 1+10','7위')+
    row(C(4,'열','고도리')+C(10,'열'),'<b>장사</b> 4+10','8위')+
    row(C(4,'열','고도리')+C(6,'열'),'<b>세륙</b> 4+6','9위')+
    row(C(2,'열','고도리')+C(7,'열'),'<b>갑오</b> 두 달 합 끝자리 9, 그 아래는 <b>끗</b> 숫자 순, 0은 <b>망통</b>','10위~')+
    '<div class="sd-help-sec">특수패</div>'+
    row(C(4,'열','고도리')+C(7,'열'),'<b>암행어사</b> 13·18광땡을 잡아. 38광땡은 못 잡고, 조건이 안 맞으면 1끗이야.','')+
    row(C(3,'광')+C(7,'열'),'<b>땡잡이</b> 1~9땡을 잡아. 장땡은 못 잡고, 조건이 안 맞으면 망통이야.','')+
    row(C(4,'띠','초단')+C(9,'띠','청단'),'<b>구사</b> 상대 최고 패가 알리 이하이면 재경기. 판돈은 그대로 이어져.','')+
    row(C(4,'열','고도리')+C(9,'열','국진'),'<b>멍텅구리구사</b> 상대 최고 패가 9땡 이하이면 재경기야.','')+
    '<div class="sd-help-sec">진행</div>'+
    row(C(1,'띠','홍단'),'<b>기본 판돈 10칩</b>을 내고 시작해. 체크는 그냥 넘기기, 콜은 상대 베팅 맞추기, 레이즈는 더 걸기, 다이는 포기야. 동점이면 판돈을 나눠 갖고, 칩이 10개 미만이면 다음 판에 못 들어가.','')+
    '<div class="row-btns"><button class="primary" id="sdHelpClose">닫기</button></div></div>');
  $('sdHelpClose').addEventListener('click',hideOverlay);
}


ngOpenGame('seotda');
