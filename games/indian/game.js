/* ================= 인디언포커 ================= */
var ip=null;
NG.indian={
  name:'인디언포커',desc:'내 카드는 나만 못 봐. 상대 숫자만 보고 베팅하는 블러핑.',
  players:'2~4명',min:2,max:4,time:'한 판 15분',genreLabel:'블러핑 · 배팅',genres:'블러핑 카드',art:'a-indian',
  svg:'<circle cx="42" cy="58" r="26" fill="#fff3f6"/><path d="M28 40q-4-24 6-30q8 8 6 26z" fill="#fff3f6"/><path d="M56 40q4-24-6-30q-8 8-6 26z" fill="#fff3f6"/>'+
      '<circle cx="33" cy="58" r="3.2" fill="#3d2b56"/><circle cx="51" cy="58" r="3.2" fill="#3d2b56"/>'+
      '<rect x="74" y="18" width="34" height="50" rx="6" fill="#fffdf6" stroke="#c9a44a" stroke-width="2.5" transform="rotate(8 91 43)"/>'+
      '<text x="91" y="54" text-anchor="middle" font-size="26" font-weight="800" fill="#c23a58" font-family="Pretendard,sans-serif" transform="rotate(8 91 43)">9</text>',
  setupArt:function(){
    var cast=[0,1,2,3].map(function(i){
      return '<span class="cast">'+ipCardHtml(i===0?0:[9,4,7][i-1],i===0)+
        '<span class="face">'+ipAnimal(i,'')+'</span></span>';
    }).join('');
    return '<div class="ip-setup-art"><div class="ip-setup-cast">'+cast+'</div>'+
      '<div class="ip-setup-cap">동물 친구들의 눈치 싸움<small>내 카드만 나만 못 보는 심리전</small></div></div>';
  },
  setup:[ngCountField(2,4,3,'게임용 칩 500개로 시작해. 카드 1~10이 각 4장씩 있어.'),ngDiffField()],
  rules:[
    '각자 카드 1장을 받아 <b>자기만 못 보게</b> 이마에 붙여. 상대 카드는 다 보여.',
    '기본 판돈 10칩을 내고, 차례대로 체크·콜·레이즈·다이를 골라.',
    '한 명만 남거나 모두 베팅을 맞추면 공개해. <b>가장 큰 숫자</b>가 판돈을 가져가. 동점이면 나눠.',
    '10을 들고 다이하면 벌칙으로 10칩을 더 내. 상대 행동을 읽어봐.'
  ],
  rulesHtml:function(){
    var rows=[
      [ipCardHtml(0,true)+ipCardHtml(9,false),'각자 카드 1장을 이마에 붙여. <b>내 카드만 나만 못 보고</b>, 상대 카드는 다 보여.'],
      [ipCardHtml(5,false),'기본 판돈 <b>10칩</b>을 내고 차례대로 체크·콜·레이즈·다이를 골라. 레이즈는 +20, +50이야.'],
      [ipCardHtml(10,false),'<b>가장 큰 숫자</b>가 판돈을 가져가. 동점이면 나눠 갖고, 10을 들고 다이하면 벌칙 10칩을 더 내.'],
      [ipCardHtml(1,false),'상대가 세게 나오는지, 슬쩍 빠지는지를 보고 내 카드를 추측하는 게 핵심이야.']
    ];
    return rows.map(function(r){
      return '<li class="ip-rule"><span class="ric">'+r[0]+'</span><span>'+r[1]+'</span></li>';
    }).join('');
  },
  start:function(opts){
    var count=+opts.count;
    ip={count:count,diff:+opts.diff,handNo:0,starter:0,over:false,pot:0,currentBet:0,
        showdown:false,sound:true,settle:null,stamp:null,dealAnim:false,revealAnim:false,prevPot:-1,
        players:ngPlayerNames(count).map(function(n,i){
          return {name:n,isAI:i>0,chips:500,card:0,bet:0,folded:false,acted:false,
                  lastAct:'',lastCls:'',paid:0,penalty:0};
        })};
    ipStartHand();
  }
};
function ipAlive(){ return ip.players.filter(function(p){ return !p.folded; }); }
function ipStartHand(){
  ip.handNo++;
  ip.pot=0; ip.currentBet=0; ip.showdown=false;
  ip.settle=null; ip.stamp=null; ip.revealAnim=false; ip.prevPot=-1;
  var deck=[];
  for(var n=1;n<=10;n++)for(var i=0;i<4;i++) deck.push(n);
  shuffle(deck);
  ip.players.forEach(function(p){
    p.bet=0; p.folded=p.chips<10; p.acted=false; p.card=0;
    p.lastAct=''; p.lastCls=''; p.paid=0; p.penalty=0;
    if(!p.folded){
      p.chips-=10; ip.pot+=10; p.paid=10;
      p.card=deck.pop();
    }
  });
  ip.dealAnim=true;
  ngLater(function(){ if(ip) ip.dealAnim=false; },900);
  ipSound('deal');
  ip.deck=deck;
  ip.turn=ip.starter;
  while(ip.players[ip.turn].folded) ip.turn=(ip.turn+1)%ip.count;
  ngLog(ip.handNo+'판 시작 · 판돈 '+ip.pot+'칩');
  if(ip.players[0].folded){ ipEndGame(); return; }
  ngMsg('<b>'+ip.handNo+'판</b> 시작! 상대 카드를 보고 베팅해. 내 카드는 안 보여.');
  ipRender();
  ipNextTurn(true);
}
function ipNeedsAction(p){
  return !p.folded&&p.chips>0&&(!p.acted||p.bet<ip.currentBet);
}
function ipNextTurn(first){
  if(ip.over) return;
  if(ipAlive().length<=1){ ipAward(ipAlive()[0],'다른 사람이 모두 다이했어'); return; }
  if(!ip.players.some(ipNeedsAction)){ ipShowdown(); return; }
  if(!first) ip.turn=(ip.turn+1)%ip.count;
  var guard=0;
  while(!ipNeedsAction(ip.players[ip.turn])&&guard++<20) ip.turn=(ip.turn+1)%ip.count;
  ipRender();
  if(ip.turn===0) ipHumanActions();
  else{ ngActions([]); ngLater(ipAiAct,900); }
}
function ipHumanActions(){
  var me=ip.players[0];
  var callAmt=Math.min(ip.currentBet-me.bet,me.chips);
  var acts=[{label:callAmt===0?'체크':'콜 '+callAmt+'칩',cls:'primary',
    sub:'판돈 '+ip.pot+'칩 · 내 칩 '+me.chips,fn:function(){ ipBet(0,callAmt); }}];
  [20,50].forEach(function(raise){
    var amt=callAmt+raise;
    if(me.chips>amt) acts.push({label:'레이즈 +'+raise,sub:'총 '+amt+'칩 걸기',
      fn:function(){ ipBet(0,amt); }});
  });
  if(me.chips>callAmt&&me.chips<=callAmt+50){
    acts.push({label:'올인 '+me.chips+'칩',cls:'danger',fn:function(){ ipBet(0,me.chips); }});
  }
  acts.push({label:'다이',sub:'10이면 벌칙 10칩',fn:function(){ ipFold(0); }});
  ngActions(acts);
}
function ipFold(idx){
  ngActions([]);
  var p=ip.players[idx];
  p.folded=true; p.acted=true; p.lastAct='다이'; p.lastCls='fold';
  ipSound('fold');
  var penalty=0;
  if(p.card===10&&p.chips>0){
    penalty=Math.min(10,p.chips);
    p.chips-=penalty; ip.pot+=penalty; p.paid+=penalty; p.penalty=penalty;
  }
  ngLog(esc(p.name)+' 다이'+(penalty?' · 10 벌칙 '+penalty+'칩':''));
  ngMsg('<b>'+esc(p.name)+'</b>가 다이했어.'+(penalty?' 10을 들고 다이해서 벌칙 '+penalty+'칩!':''));
  ipRender();
  ngLater(function(){ ipNextTurn(false); },750);
}
function ipBet(idx,amount){
  ngActions([]);
  var p=ip.players[idx];
  amount=Math.min(amount,p.chips);
  var prevBet=ip.currentBet;
  p.chips-=amount; p.bet+=amount; ip.pot+=amount; p.paid+=amount; p.acted=true;
  ipSound(amount>0?'chip':'check');
  if(p.bet>ip.currentBet){
    p.lastAct=(p.chips===0?'올인 ':'레이즈 +')+(p.bet-prevBet);
    p.lastCls=p.chips===0?'allin':'raise';
    ip.currentBet=p.bet;
    ip.players.forEach(function(q,i){ if(i!==idx&&!q.folded) q.acted=false; });
    ngLog(esc(p.name)+' 레이즈 · 현재 베팅 '+ip.currentBet+'칩');
  }else{
    p.lastAct=amount===0?'체크':(p.chips===0?'올인 콜':'콜 '+amount);
    p.lastCls=amount===0?'check':(p.chips===0?'allin':'call');
    ngLog(esc(p.name)+(amount===0?' 체크':' 콜 '+amount+'칩'));
  }
  ipRender();
  ngLater(function(){ ipNextTurn(false); },idx===0?350:650);
}
function ipAiAct(){
  if(ip.over||ip.turn===0) return;
  var idx=ip.turn,p=ip.players[idx];
  // estimate own card from visible cards
  var seen=ip.players.filter(function(q,i){ return i!==idx&&q.card; })
    .map(function(q){ return q.card; });
  var remaining=[];
  for(var n=1;n<=10;n++){
    var left=4-seen.filter(function(c){ return c===n; }).length;
    for(var i=0;i<left;i++) remaining.push(n);
  }
  var aliveOthers=ipAlive().filter(function(q){ return q!==p; });
  var maxSeen=Math.max.apply(null,aliveOthers.map(function(q){ return q.card; }).concat([0]));
  var winProb=remaining.filter(function(c){ return c>maxSeen; }).length/remaining.length;
  var tieProb=remaining.filter(function(c){ return c===maxSeen; }).length/remaining.length;
  var s=winProb+tieProb*0.5+ngNoise(ip.diff,0.14);
  var callAmt=Math.min(ip.currentBet-p.bet,p.chips);
  var potOdds=callAmt/(ip.pot+callAmt+1);
  var bluff=ip.diff>0&&Math.random()<(ip.diff===2?0.1:0.06);
  if(callAmt>0&&s<potOdds*0.95&&!bluff){ ipFold(idx); return; }
  if((s>0.68||bluff)&&p.chips>callAmt+20&&Math.random()<0.72){
    ngMsg('<b>'+esc(p.name)+'</b>가 레이즈했어!');
    ipBet(idx,Math.min(callAmt+(s>0.85?50:20),p.chips));
    return;
  }
  ngMsg('<b>'+esc(p.name)+'</b>가 '+(callAmt===0?'체크':'콜')+'했어.');
  ipBet(idx,callAmt);
}
function ipShowdown(){
  ngActions([]);
  ip.showdown=true;
  var alive=ipAlive();
  var maxCard=Math.max.apply(null,alive.map(function(p){ return p.card; }));
  var winners=alive.filter(function(p){ return p.card===maxCard; });
  var share=Math.floor(ip.pot/winners.length);
  var remainder=ip.pot-share*winners.length;
  var gains={};
  winners.forEach(function(p,i){
    gains[p.name]=share+(i<remainder?1:0);
    p.chips+=gains[p.name];
  });
  var msg='공개! '+alive.map(function(p){
    return esc(p.name)+' <b>'+p.card+'</b>';
  }).join(' · ')+'. <b>'+winners.map(function(p){ return esc(p.name); }).join(', ')+
    '</b> 승리, '+share+'칩 획득.';
  ngMsg(msg);
  ngLog(msg.replace(/<[^>]+>/g,''));
  ip.revealAnim=true;
  ngLater(function(){ if(ip) ip.revealAnim=false; },1000);
  ip.stamp={text:winners.length>1?'동점 나눠 갖기':'승리',
            sub:winners.map(function(p){ return p.name; }).join(', ')+' · 숫자 '+maxCard+' · +'+share+'칩',
            cls:winners.indexOf(ip.players[0])!==-1?'gold':''};
  ip.settle=ipSettleRows(winners,gains);
  ipSound(winners.indexOf(ip.players[0])!==-1?'win':'lose');
  ip.pot=0;
  ipRender();
  ipAfterHand();
}
function ipSettleRows(winnerPlayers,gainMap){
  return ip.players.map(function(p,i){
    return {idx:i,name:p.name,card:p.card,win:winnerPlayers.indexOf(p)!==-1,
      note:p.folded?(p.penalty?'다이 · 10 벌칙 '+p.penalty+'칩':'다이')
        :(winnerPlayers.indexOf(p)!==-1?'승리':''),
      delta:(gainMap[p.name]||0)-p.paid,chips:p.chips};
  });
}
function ipAward(winner,reason){
  ngActions([]);
  if(!winner){ ipEndGame(); return; }
  ip.showdown=true;
  var potAmt=ip.pot;
  winner.chips+=potAmt;
  ngMsg(reason+'. <b>'+esc(winner.name)+'</b>가 판돈 '+potAmt+'칩을 가져가. 내 카드는 '+ip.players[0].card+'이었어.');
  ngLog(esc(winner.name)+' 승리 · '+potAmt+'칩');
  ip.revealAnim=true;
  ngLater(function(){ if(ip) ip.revealAnim=false; },1000);
  ip.stamp={text:'승리',sub:winner.name+' · +'+potAmt+'칩',
            cls:winner===ip.players[0]?'gold':''};
  var gains={}; gains[winner.name]=potAmt;
  ip.settle=ipSettleRows([winner],gains);
  ipSound(winner===ip.players[0]?'win':'lose');
  ip.pot=0;
  ipRender();
  ipAfterHand();
}
function ipAfterHand(){
  ngActions([]);
  ngLater(function(){
    var broke=ip.players[0].chips<10;
    var aiAlive=ip.players.slice(1).some(function(p){ return p.chips>=10; });
    if(broke||!aiAlive){ ipEndGame(); return; }
    ngActions([
      {label:'다음 판으로',cls:'primary',sub:'내 칩 '+ip.players[0].chips+'개',
        fn:function(){ ip.starter=(ip.starter+1)%ip.count; ipStartHand(); }},
      {label:'그만하고 결과 보기',fn:ipEndGame}
    ]);
  },800);
}
function ipEndGame(){
  ip.over=true;
  ngActions([]);
  var rows=ip.players.map(function(p,i){ return {name:p.name,score:p.chips,idx:i}; })
    .sort(function(a,b){ return b.score-a.score; });
  var winners=rows.filter(function(r){ return r.score===rows[0].score; });
  var title=winners.length>1?'공동 승리!':
    (rows[0].idx===0?'내 승리!':esc(rows[0].name)+' 승리!');
  var rankHtml='<div class="ip-rank">'+rows.map(function(r){
    var rank=1+rows.filter(function(x){ return x.score>r.score; }).length;
    return '<div class="rrow'+(rank===1?' first':'')+'"><span class="rk">'+rank+'위</span>'+
      '<span class="face">'+ipAnimal(r.idx,rank===1?'happy':'sad')+'</span>'+
      '<span>'+esc(r.name)+(r.idx>0?' (AI)':'')+'</span>'+
      '<span class="sc">'+r.score+'<small>칩</small></span></div>';
  }).join('')+'</div>';
  showOverlay('<div class="ip-pop"><div class="pop-cast">'+
    [0,1,2,3].slice(0,ip.count).map(function(i){
      return '<span class="face">'+ipAnimal(i,'happy')+'</span>';
    }).join('')+'</div>'+
    '<h3>'+title+'</h3>'+
    '<p style="text-align:center">'+ip.handNo+'판 진행한 최종 게임용 칩이야.</p>'+rankHtml+
    '<div class="row-btns"><button class="primary" id="ipFinalAgain">한 판 더</button>'+
    '<button id="ipFinalSetup">설정으로</button>'+
    '<button id="ipFinalHub">보드방앗간으로</button></div></div>');
  $('ipFinalAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  $('ipFinalSetup').addEventListener('click',ipToSetup);
  $('ipFinalHub').addEventListener('click',ipLeave);
  ipRender();
}
/* ---- indian poker graphics helpers ---- */
function ipAnimal(idx,mood){
  var eyes,mouth;
  if(mood==='happy'){
    eyes='<path d="M34 54q5-6 10 0" fill="none" stroke="#3d2b56" stroke-width="3.4" stroke-linecap="round"/>'+
         '<path d="M56 54q5-6 10 0" fill="none" stroke="#3d2b56" stroke-width="3.4" stroke-linecap="round"/>';
    mouth='<path d="M43 66q7 7 14 0" fill="none" stroke="#3d2b56" stroke-width="3.4" stroke-linecap="round"/>';
  }else if(mood==='sad'){
    eyes='<circle cx="39" cy="55" r="3.2" fill="#3d2b56"/><circle cx="61" cy="55" r="3.2" fill="#3d2b56"/>'+
         '<path d="M33 47l11 4M67 47l-11 4" stroke="#3d2b56" stroke-width="3" stroke-linecap="round"/>';
    mouth='<path d="M44 70q6-5 12 0" fill="none" stroke="#3d2b56" stroke-width="3.2" stroke-linecap="round"/>';
  }else if(mood==='smug'){
    eyes='<path d="M34 54q5 3 10 0" fill="none" stroke="#3d2b56" stroke-width="3.4" stroke-linecap="round"/>'+
         '<path d="M56 54q5 3 10 0" fill="none" stroke="#3d2b56" stroke-width="3.4" stroke-linecap="round"/>';
    mouth='<path d="M44 67q8 4 13-2" fill="none" stroke="#3d2b56" stroke-width="3.2" stroke-linecap="round"/>';
  }else if(mood==='think'){
    eyes='<circle cx="41" cy="53" r="3.2" fill="#3d2b56"/><circle cx="63" cy="53" r="3.2" fill="#3d2b56"/>';
    mouth='<circle cx="50" cy="68" r="3.4" fill="none" stroke="#3d2b56" stroke-width="3"/>';
  }else{
    eyes='<circle cx="39" cy="54" r="3.4" fill="#3d2b56"/><circle cx="61" cy="54" r="3.4" fill="#3d2b56"/>'+
         '<circle cx="40.2" cy="52.8" r="1.1" fill="#fff"/><circle cx="62.2" cy="52.8" r="1.1" fill="#fff"/>';
    mouth='<path d="M44 66q6 5 12 0" fill="none" stroke="#3d2b56" stroke-width="3.2" stroke-linecap="round"/>';
  }
  var blush='<ellipse cx="30" cy="63" rx="5.5" ry="3.4" fill="#f2a0a8" opacity=".75"/>'+
            '<ellipse cx="70" cy="63" rx="5.5" ry="3.4" fill="#f2a0a8" opacity=".75"/>';
  var head='';
  if(idx===0){ /* 토끼 */
    head='<path d="M28 36q-10-26-2-34q11 7 10 30z" fill="#fff3f6" stroke="#e8c9d4" stroke-width="2"/>'+
      '<path d="M72 36q10-26 2-34q-11 7-10 30z" fill="#fff3f6" stroke="#e8c9d4" stroke-width="2"/>'+
      '<path d="M29 31q-5-17-1-23q6 5 5 19z" fill="#ffb3c9"/>'+
      '<path d="M71 31q5-17 1-23q-6 5-5 19z" fill="#ffb3c9"/>'+
      '<circle cx="50" cy="58" r="31" fill="#fff3f6"/>'+
      '<path d="M47 62h6l-3 4z" fill="#e85d7a"/>';
  }else if(idx===1){ /* 고양이 */
    head='<path d="M26 40l-4-18 18 9z" fill="#8a7aa8"/><path d="M74 40l4-18-18 9z" fill="#8a7aa8"/>'+
      '<path d="M28 36l-2-10 10 5z" fill="#ffb3c9"/><path d="M72 36l2-10-10 5z" fill="#ffb3c9"/>'+
      '<circle cx="50" cy="58" r="31" fill="#a894c9"/>'+
      '<path d="M38 32v8M50 29v9M62 32v8" stroke="#7a659e" stroke-width="3.4" stroke-linecap="round"/>'+
      '<path d="M47 62h6l-3 4z" fill="#e85d7a"/>'+
      '<path d="M14 60h14M16 68l13-3M86 60H72M84 68l-13-3" stroke="#7a659e" stroke-width="2.4" stroke-linecap="round"/>';
  }else if(idx===2){ /* 곰 */
    head='<circle cx="27" cy="34" r="11" fill="#a9744f"/><circle cx="73" cy="34" r="11" fill="#a9744f"/>'+
      '<circle cx="27" cy="34" r="5.5" fill="#e8c9a8"/><circle cx="73" cy="34" r="5.5" fill="#e8c9a8"/>'+
      '<circle cx="50" cy="58" r="31" fill="#c08a5e"/>'+
      '<ellipse cx="50" cy="68" rx="13" ry="9.5" fill="#f3dfc2"/>'+
      '<ellipse cx="50" cy="63" rx="4.6" ry="3.4" fill="#5d3a22"/>';
  }else{ /* 여우 */
    head='<path d="M25 42l-6-22 20 11z" fill="#e8843c"/><path d="M75 42l6-22-20 11z" fill="#e8843c"/>'+
      '<path d="M27 37l-3-12 11 6z" fill="#5d3a22"/><path d="M73 37l3-12-11 6z" fill="#5d3a22"/>'+
      '<circle cx="50" cy="58" r="31" fill="#f2994a"/>'+
      '<path d="M24 62q6 24 26 24t26-24q-8 12-26 12t-26-12z" fill="#fff3e2"/>'+
      '<ellipse cx="50" cy="66" rx="4.6" ry="3.4" fill="#5d3a22"/>';
  }
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+head+blush+eyes+mouth+'</svg>';
}
function ipCardHtml(card,isBack,opts){
  opts=opts||{};
  var cls='ip-card'+(isBack?' back':'')+(card>=9?' hot':'')+(opts.cls?' '+opts.cls:'');
  var style=opts.style?' style="'+opts.style+'"':'';
  if(isBack){
    return '<span class="'+cls+'"'+style+' role="img" aria-label="비공개 카드">'+
      '<span class="num" style="font-size:1.5em">?</span></span>';
  }
  return '<span class="'+cls+'"'+style+' role="img" aria-label="숫자 '+card+' 카드">'+
    '<span class="corner tl" style="font-size:.62em">'+card+'</span>'+
    '<span class="num" style="font-size:1.9em">'+card+'</span>'+
    '<span class="corner br" style="font-size:.62em">'+card+'</span></span>';
}
/* ---- sound (WebAudio synth, mute toggle) ---- */
var ipAudioCtx=null;
function ipSound(kind){
  if(!ip||!ip.sound) return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    if(!ipAudioCtx) ipAudioCtx=new AC();
    var ctx=ipAudioCtx;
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
    else if(kind==='deal'){ noise(0.10,2000,0.14,'highpass'); }
    else if(kind==='win'){ [523,659,784,1046].forEach(function(f,i){ tone(f,0.26,0.15,i*0.11,'triangle'); }); }
    else if(kind==='lose'){ [392,330,262].forEach(function(f,i){ tone(f,0.28,0.13,i*0.13,'triangle'); }); }
  }catch(e){ /* 소리는 없어도 게임 진행에 영향 없음 */ }
}
function ipSeatHtml(p,i,pos){
  var isMe=i===0;
  var active=ip.turn===i&&!ip.showdown&&!ip.over&&!p.folded;
  var winner=!!(ip.settle&&ip.settle[i]&&ip.settle[i].win);
  var mood=winner?'happy':p.folded?'sad':
    (p.lastCls==='raise'||p.lastCls==='allin')?'smug':
    active&&p.isAI?'think':'';
  var cardHtml;
  if(!p.card){
    cardHtml=ipCardHtml(0,true,{cls:ip.dealAnim?'deal':'',style:'--d:'+(i*150)+'ms;font-size:20px'});
  }else if(isMe&&!ip.showdown){
    cardHtml=ipCardHtml(0,true,{cls:ip.dealAnim?'deal':'',style:'--d:0ms;font-size:24px'});
  }else if(p.folded&&!ip.showdown){
    cardHtml=ipCardHtml(0,true,{style:'font-size:20px'});
  }else{
    cardHtml=ipCardHtml(p.card,false,{
      cls:(ip.dealAnim&&!isMe?'deal':'')+(ip.revealAnim&&isMe?' flip':''),
      style:'--d:'+(i*150)+'ms;font-size:'+(isMe?'24px':'20px')});
  }
  var bubble='';
  if(active&&p.isAI) bubble='<span class="ip-bubble think">생각 중…</span>';
  else if(p.lastAct) bubble='<span class="ip-bubble '+p.lastCls+'">'+esc(p.lastAct)+'</span>';
  var betLine='';
  if(p.bet>0||active){
    betLine='<div class="ip-betline">'+
      (p.bet>0?'<span class="ip-bet">'+sdChipHtml(p.bet)+'베팅 '+p.bet+'칩</span>':'')+
      (active?'<span class="ip-turn">차례</span>':'')+'</div>';
  }
  return '<div class="ip-seat pos-'+pos+(isMe?' me':'')+(active?' active':'')+
    (p.folded?' folded':'')+(winner?' winner':'')+'">'+
    '<div class="ip-head">'+cardHtml+
    '<span class="face">'+ipAnimal(i,mood)+'</span>'+bubble+'</div>'+
    '<div class="ip-plaque"><span class="nm">'+esc(p.name)+
    (isMe?'<em>나 · 토끼</em>':'<em>'+['','고양이','곰','여우'][i]+'</em>')+'</span>'+
    '<span class="chips">'+sdChipHtml(p.chips)+'<b>'+p.chips+'</b>칩 보유</span></div>'+
    betLine+'</div>';
}
function ipRender(){
  if(!ip) return;
  var posMap={2:['top'],3:['left','right'],4:['left','top','right']}[ip.count];
  var seats='';
  for(var i=1;i<ip.count;i++) seats+=ipSeatHtml(ip.players[i],i,posMap[i-1]);
  var bump=ip.prevPot>=0&&ip.pot!==ip.prevPot;
  ip.prevPot=ip.pot;
  var center='<div class="ip-center pos-center">'+
    '<div class="ip-pot-pile">'+sdPotPileHtml(ip.pot)+'</div>'+
    '<div class="ip-pot-lab">판돈</div>'+
    '<div class="ip-pot-amt'+(bump?' bump':'')+'">'+ip.pot+'<small>칩</small></div>'+
    '<div class="ip-pot-sub"><b>'+ip.handNo+'판</b> · 현재 베팅 <b>'+ip.currentBet+'칩</b>'+
    (ip.showdown?' · 카드 공개':' · 내 카드는 나만 못 봐')+'</div>'+
    (ip.stamp?'<div class="ip-stamp '+ip.stamp.cls+'">'+esc(ip.stamp.text)+
      '<small>'+esc(ip.stamp.sub)+'</small></div>':'')+
    '</div>';
  var html='<div class="ip-tools">'+
    '<button type="button" class="ip-tool" id="ipHelpBtn">게임 방법</button>'+
    '<button type="button" class="ip-tool'+(ip.sound?' on':'')+'" id="ipSoundBtn" aria-pressed="'+ip.sound+'">소리 '+(ip.sound?'켜짐':'꺼짐')+'</button>'+
    '</div>'+
    '<div class="ip-table"><div class="ip-felt n'+ip.count+'">'+
    seats+center+ipSeatHtml(ip.players[0],0,'me')+
    '</div></div>';
  if(ip.settle){
    html+='<div class="ip-settle"><h4><span class="stamp">'+ip.handNo+'판</span>정산</h4>'+
      '<div class="cap">기본 판돈 10칩과 베팅, 벌칙을 뺀 이번 판 손익이야.</div>'+
      '<div class="ip-srows">'+ip.settle.map(function(r){
        return '<div class="ip-srow'+(r.win?' win':'')+'">'+
          ipCardHtml(r.card,false,{style:'font-size:17px'})+
          '<span class="who"><span class="nm">'+esc(r.name)+(r.win?' · 승리':'')+'</span>'+
          '<span class="hn">숫자 '+r.card+(r.note?' · '+esc(r.note):'')+'</span></span>'+
          '<span class="delta'+(r.delta>0?' plus':'')+'">'+(r.delta>0?'+':'')+r.delta+'칩</span>'+
          '<span class="left">남은 칩<b>'+r.chips+'</b></span></div>';
      }).join('')+'</div></div>';
  }
  html+='<div class="ip-foot" id="ipFoot">'+
    '<button type="button" id="ipRestartBtn">다시 시작</button>'+
    '<button type="button" id="ipSetupBtn">설정으로</button>'+
    '<button type="button" id="ipHubBtn">보드방앗간으로</button></div>';
  ngArea(html);
  document.querySelectorAll('#ipFoot').forEach(function(el){
    if(!$('ngArea').contains(el)) el.remove();
  });
  var foot=$('ipFoot');
  if(foot&&$('ngLog')) $('ngLog').before(foot);
  $('ipHelpBtn').addEventListener('click',ipHelpOverlay);
  $('ipSoundBtn').addEventListener('click',function(){
    ip.sound=!ip.sound; ipRender();
  });
  $('ipRestartBtn').addEventListener('click',function(){ ipConfirmDialog('restart'); });
  $('ipSetupBtn').addEventListener('click',function(){ ipConfirmDialog('setup'); });
  $('ipHubBtn').addEventListener('click',function(){ ipConfirmDialog('leave'); });
}
function ipToSetup(){
  ngGameId++; ngClearTimers(); hideOverlay();
  $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
}
function ipLeave(){
  ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
}
function ipConfirmDialog(kind){
  if(ip&&ip.over){
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') ipToSetup();
    else ipLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',leave:'보드방앗간으로 나갈까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기'};
  showOverlay('<div class="ip-pop"><div class="pop-cast">'+
    '<span class="face">'+ipAnimal(0,'think')+'</span>'+
    '<span class="face">'+ipAnimal(1,'smug')+'</span></div>'+
    '<h3>'+titles[kind]+'</h3>'+
    '<p style="text-align:center">진행 중인 게임이 끝나고 칩이 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="ipConfirmYes">'+labels[kind]+'</button>'+
    '<button id="ipConfirmNo">계속하기</button></div></div>');
  $('ipConfirmNo').addEventListener('click',hideOverlay);
  $('ipConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') ipToSetup();
    else ipLeave();
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('ip-mode')) return;
  if(!ip||ip.over||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  ipConfirmDialog('leave');
},true);
function ipHelpOverlay(){
  function row(cards,txt){
    return '<div class="ip-help-row"><span class="ric">'+cards+'</span><span>'+txt+'</span></div>';
  }
  showOverlay('<div class="ip-pop"><h3>인디언포커 게임 방법</h3>'+
    '<div class="ip-help-sec">진행</div>'+
    row(ipCardHtml(0,true,{style:'font-size:17px'})+ipCardHtml(9,false,{style:'font-size:17px'}),
      '각자 카드 1장을 이마에 붙여. <b>내 카드만 나만 못 보고</b>, 상대 카드는 다 보여. 카드 1~10이 각 4장씩 있어.')+
    row(ipCardHtml(5,false,{style:'font-size:17px'}),
      '기본 판돈 <b>10칩</b>을 내고 차례대로 체크·콜·레이즈(+20/+50)·다이를 골라.')+
    '<div class="ip-help-sec">승패와 벌칙</div>'+
    row(ipCardHtml(10,false,{style:'font-size:17px'}),
      '한 명만 남거나 모두 베팅을 맞추면 공개해. <b>가장 큰 숫자</b>가 판돈을 가져가고, 동점이면 나눠 가져.')+
    row(ipCardHtml(1,false,{style:'font-size:17px'}),
      '<b>10을 들고 다이하면</b> 벌칙으로 10칩을 판돈에 더 내. 상대가 세게 나오는지 보고 내 카드를 추측해 봐.')+
    '<div class="row-btns"><button class="primary" id="ipHelpClose">닫기</button></div></div>');
  $('ipHelpClose').addEventListener('click',hideOverlay);
}


ngOpenGame('indian');
