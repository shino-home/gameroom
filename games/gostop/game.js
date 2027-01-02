/* ---- sound (WebAudio synth, mute toggle) ---- */
var gsAudioCtx=null;
function gsSound(kind){
  if(!gs||!gs.sound) return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    if(!gsAudioCtx) gsAudioCtx=new AC();
    var ctx=gsAudioCtx;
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
    if(kind==='slap'){ noise(0.09,900,0.5); tone(150,0.10,0.35,0,'triangle'); }
    else if(kind==='flip'){ noise(0.16,2400,0.22,'highpass'); }
    else if(kind==='capture'){ tone(880,0.14,0.16); tone(1318,0.20,0.16,0.08); noise(0.07,1200,0.3); }
    else if(kind==='stamp'){ tone(98,0.28,0.5,0,'triangle'); noise(0.14,500,0.4,'lowpass'); }
    else if(kind==='select'){ tone(660,0.07,0.10); }
    else if(kind==='win'){ [523,659,784,1046].forEach(function(f,i){ tone(f,0.26,0.16,i*0.11,'triangle'); }); }
    else if(kind==='lose'){ [392,330,262].forEach(function(f,i){ tone(f,0.28,0.14,i*0.13,'triangle'); }); }
  }catch(e){ /* 소리는 없어도 게임 진행에 영향 없음 */ }
}

/* ================= 고스톱 (맞고) =================
   규칙은 기존 구현 그대로 유지:
   - 손패 10장·바닥 8장·더미 20장, 같은 달 맞춰 먹고 더미 뒤집기
   - 쪽·따닥·뻑·싹쓸이·네 장 먹기 시 상대 피 1장 뺏기 (뻑은 쌓기만)
   - 7점 이상 고·스톱, 1고 +1·2고 +2·3고부터 2배씩
   - 피박·광박·고박 2배, 흔들기·폭탄·총통 없음 (간소화)
   수정한 오류: 뻑과 따닥 판정이 뒤바뀌어 있던 것을 바로잡음.
   (바닥 1장+손패+뒤집은 패 같은 달 = 뻑 / 바닥 2장 중 하나 먹고
    뒤집은 패로 나머지까지 먹으면 따닥) */
var gs=null;
function gsScore(captured){
  function calc(gukjinAsPi){
    var gwang=captured.filter(function(c){ return c.type==='광'; });
    var yeol=captured.filter(function(c){ return c.type==='열'&&!(gukjinAsPi&&c.sub==='국진'); });
    var tti=captured.filter(function(c){ return c.type==='띠'; });
    var piVal=captured.reduce(function(s,c){
      if(c.type==='피') return s+c.piVal;
      if(gukjinAsPi&&c.sub==='국진') return s+2;
      return s;
    },0);
    var parts=[],score=0;
    if(gwang.length>=5){ score+=15; parts.push('오광 15'); }
    else if(gwang.length===4){ score+=4; parts.push('사광 4'); }
    else if(gwang.length===3){
      var rain=gwang.some(function(c){ return c.sub==='비광'; });
      score+=rain?2:3; parts.push(rain?'삼광(비광) 2':'삼광 3');
    }
    var godori=yeol.filter(function(c){ return c.sub==='고도리'; }).length;
    if(godori===3){ score+=5; parts.push('고도리 5'); }
    if(yeol.length>=5){ var ys=yeol.length-4; score+=ys; parts.push('열끗 '+yeol.length+'장 '+ys); }
    ['홍단','청단','초단'].forEach(function(set){
      if(tti.filter(function(c){ return c.sub===set; }).length===3){
        score+=3; parts.push(set+' 3');
      }
    });
    if(tti.length>=5){ var ts=tti.length-4; score+=ts; parts.push('띠 '+tti.length+'장 '+ts); }
    var piScore=0;
    if(piVal>=10){ piScore=piVal-9; score+=piScore; parts.push('피 '+piVal+'장 '+piScore); }
    return {score:score,parts:parts,gwang:gwang.length,yeol:yeol.length,
            tti:tti.length,piVal:piVal,piScore:piScore,
            gwangScore:gwang.length>=3?(gwang.length>=5?15:gwang.length===4?4:
              (gwang.some(function(c){ return c.sub==='비광'; })?2:3)):0};
  }
  var a=calc(false),b=calc(true);
  return b.score>a.score?b:a;
}
function gsCardValue(card,captured){
  var v={광:5,열:3.2,띠:2.4,피:1}[card.type];
  if(card.sub==='고도리') v+=2.2;
  if(card.sub==='국진') v+=1.6;
  if(card.piVal===2) v+=1.2;
  if(card.type==='띠'&&card.sub){
    var have=captured.filter(function(c){ return c.sub===card.sub; }).length;
    v+=have*1.4;
  }
  if(card.type==='광'){
    var g=captured.filter(function(c){ return c.type==='광'; }).length;
    v+=g*1.8;
  }
  return v;
}
NG.gostop={
  name:'고스톱',desc:'같은 달 패를 맞춰 먹고, 7점이 나면 고 할지 스톱 할지 골라.',
  players:'2명',min:2,max:2,time:'한 판 15분',genreLabel:'화투 · 맞고',genres:'화투 카드',art:'a-gostop',
  setupArt:function(){
    return '<div class="gs-setup-art"><div class="gs-setup-fan">'+
      gsCardHtml(gsFakeCard(3,'광'))+gsCardHtml(gsFakeCard(1,'광'))+gsCardHtml(gsFakeCard(8,'광'))+
      '</div><div class="gs-setup-cap">사랑방 화투 놀이판<small>녹색 놀이판에서 펼치는 2인 맞고</small></div></div>';
  },
  setup:[
    {key:'rounds',label:'판 수',def:'3',options:[
      ['1','1판','가볍게'],['3','3판','점수 합산'],['5','5판','길게']]},
    ngDiffField(),
    {key:'labels',label:'패 정보 표시',def:'1',options:[
      ['1','켜기','월·종류 표시'],['0','끄기','그림만 보기']],
     hint:'화투가 익숙하면 꺼도 돼. 게임 중에도 바꿀 수 있어.'}
  ],
  rules:[
    '2인 맞고 방식이야. 손패 10장, 바닥 8장, 남은 패는 더미에 둬.',
    '내 차례에 손패 1장을 내. 바닥에 <b>같은 달</b> 패가 있으면 맞춰 먹고, 없으면 바닥에 놓아. 이어서 더미에서 1장을 뒤집어 같은 방식으로 처리해.',
    '바닥에 같은 달이 2장 있으면 먹을 패를 골라. 쪽·따닥·뻑·싹쓸이가 되면 상대 피 1장을 뺏어 와.',
    '점수: 삼광 3점(비광 포함 2점), 사광 4점, 오광 15점, 고도리 5점, 홍단·청단·초단 각 3점, 열끗·띠 5장부터 1점씩, 피 10장부터 1점씩(쌍피는 2장). 국진은 열끗이나 쌍피 중 유리한 쪽으로 쳐.',
    '<b>7점 이상</b>이면 고(계속)나 스톱(종료)을 골라. 고를 외친 뒤 점수가 더 나야 다시 고·스톱을 고를 수 있어. 1고 +1점, 2고 +2점, 3고부터 2배씩 늘어나.',
    '피박·광박·고박이면 2배야. 흔들기·폭탄·총통은 없는 간소화 규칙이야.'
  ],
  rulesHtml:function(){
    var C=function(m,t,sub){ return gsCardHtml(gsFakeCard(m,t,sub)); };
    var rows=[
      [C(1,'광')+C(3,'광')+C(8,'광'),'손패 10장, 바닥 8장으로 시작해. 손패를 내서 바닥의 <b>같은 달</b> 패와 맞추면 먹고, 이어서 더미 1장을 뒤집어 같은 방식으로 처리해.'],
      [C(2,'열','고도리')+C(4,'열','고도리')+C(8,'열','고도리'),'<b>광</b> 삼광 3점(비광 포함 2점)·사광 4점·오광 15점. <b>고도리</b> 3장을 모으면 5점, 열끗은 5장부터 1장마다 1점이야.'],
      [C(1,'띠','홍단')+C(6,'띠','청단')+C(4,'띠','초단'),'<b>홍단·청단·초단</b>은 각 3장 세트로 3점. 띠는 5장부터 1장마다 1점이야.'],
      [C(11,'피','쌍피')+C(9,'열','국진'),'<b>피</b>는 10장부터 1장마다 1점, 쌍피는 2장으로 쳐. 국진(9월 열끗)은 열끗이나 쌍피 중 유리한 쪽으로 계산해.'],
      [C(12,'광','비광'),'<b>7점 이상</b>이면 고나 스톱을 골라. 1고 +1점, 2고 +2점, 3고부터 2배씩. 피박·광박·고박이면 2배야.'],
      [C(7,'열')+C(10,'열'),'<b>쪽·따닥·싹쓸이</b>가 되면 상대 피 1장을 뺏어 와. 뻑이 나면 세 장이 바닥에 쌓이고, 그걸 먹는 사람이 피를 뺏어. 흔들기·폭탄·총통은 없는 간소화 규칙이야.']
    ];
    return rows.map(function(r){
      return '<li class="gs-rule"><span class="ric">'+r[0]+'</span><span>'+r[1]+'</span></li>';
    }).join('');
  },
  start:function(opts){
    gs={diff:+opts.diff,totalRounds:+opts.rounds,round:0,leader:0,over:false,
        labels:opts.labels!=='0',sound:true,sel:-1,busy:false,stage:null,stamp:null,
        hlIds:[],settle:null,pending:null,pendingFlip:null,turnInfo:null,dealAnim:false,
        suppressClick:false,
        players:(function(){
          var ids=BangProfile.assign(2);
          return [{name:BangProfile.get().nickname,isAI:false,profileId:ids[0],total:0},
                  {name:AI_NAMES[0],isAI:true,profileId:ids[1],total:0}];
        })()};
    gsStartRound();
  }
};
function gsStartRound(){
  gs.round++;
  var deck=shuffle(hwDeck());
  gs.players.forEach(function(p){
    p.hand=[]; p.captured=[]; p.goCount=0; p.lastGoScore=0;
  });
  for(var i=0;i<10;i++){ gs.players[0].hand.push(deck.pop()); gs.players[1].hand.push(deck.pop()); }
  gs.floor=deck.splice(0,8);
  gs.deck=deck;
  gs.turn=gs.leader;
  gs.phase='play'; // play | choose | chooseFlip | goStop | done
  gs.pending=null; gs.pendingFlip=null; gs.turnInfo=null;
  gs.sel=-1; gs.busy=false; gs.stage=null; gs.stamp=null; gs.hlIds=[]; gs.settle=null;
  gs.dealAnim=true;
  gs.players.forEach(function(p){ p.hand.sort(function(a,b){ return a.m-b.m||a.id-b.id; }); });
  ngLog(gs.round+'판 시작 · '+(gs.leader===0?'내가':'AI가')+' 먼저');
  if(gs.turn===1){
    gs.busy=true;
    ngMsg('<b>'+esc(gs.players[1].name)+'</b>가 먼저 시작해.');
    gsRender();
    ngLater(gsAiTurn,1150);
  }else{
    ngMsg('<b>'+gs.round+'판</b> 시작! 낼 손패를 골라. 바닥과 같은 달 패를 맞추면 먹을 수 있어.');
    gsRender();
  }
}
function gsStealPi(playerIdx){
  var opp=gs.players[1-playerIdx];
  var pis=opp.captured.filter(function(c){ return c.type==='피'; })
    .sort(function(a,b){ return a.piVal-b.piVal; });
  if(!pis.length) return null;
  var card=pis[0];
  opp.captured.splice(opp.captured.indexOf(card),1);
  gs.players[playerIdx].captured.push(card);
  return card;
}
function gsTake(playerIdx,cards){
  cards.forEach(function(c){
    var fi=gs.floor.indexOf(c);
    if(fi>-1) gs.floor.splice(fi,1);
    gs.players[playerIdx].captured.push(c);
  });
  return cards.map(function(c){ return c.id; });
}
/* ---- turn sequence (staged animation, same rules) ---- */
function gsPlayTurn(playerIdx,card,chosenFloorId){
  gs.busy=true; gs.sel=-1; gs.stamp=null; gs.hlIds=[];
  gs.turnInfo={playerIdx:playerIdx,card:card,chosenFloorId:chosenFloorId,
               playedTaken:false,floorMatchCount:0,msgs:[],ppeok:false};
  gs.stage={card:card,kind:'play',who:playerIdx};
  ngMsg((playerIdx===0?'<b>내</b>가':'<b>'+esc(gs.players[1].name)+'</b>가')+' '+
        gsCardName(card)+'를 냈어…');
  gsSound('slap');
  gsRender();
  ngLater(gsResolveHand,600);
}
function gsResolveHand(){
  var info=gs.turnInfo,playerIdx=info.playerIdx,card=info.card;
  var p=gs.players[playerIdx];
  var matches=gs.floor.filter(function(c){ return c.m===card.m; });
  info.floorMatchCount=matches.length;
  gs.stage=null; gs.stamp=null; gs.hlIds=[];
  if(matches.length===0){
    gs.floor.push(card);
    info.msgs.push(card.m+'월을 바닥에 놓았어');
    gs.hlIds=[card.id];
  }else if(matches.length===3){
    gs.hlIds=gsTake(playerIdx,matches.concat([card]));
    info.playedTaken=true;
    var st=gsStealPi(playerIdx);
    if(st) gs.hlIds.push(st.id);
    info.msgs.push(card.m+'월 네 장을 전부 먹었어'+(st?' · 피 뺏음':''));
    gs.stamp={text:'네 장!',cls:'gold'};
    gsSound('stamp');
  }else if(matches.length===2&&info.chosenFloorId!=null){
    var chosen=matches.filter(function(c){ return c.id===info.chosenFloorId; })[0]||matches[0];
    gs.hlIds=gsTake(playerIdx,[card,chosen]);
    info.playedTaken=true;
    info.msgs.push(card.m+'월 '+gsTagOf(chosen)[0]+'를 맞춰 먹었어');
    gsSound('capture');
  }else{
    var m=matches[0];
    gs.hlIds=gsTake(playerIdx,[card,m]);
    info.playedTaken=true;
    info.msgs.push(card.m+'월 '+gsTagOf(m)[0]+'를 맞춰 먹었어');
    gsSound('capture');
  }
  ngMsg(info.msgs.join(' · ')+'. 더미를 뒤집어…');
  gsRender();
  ngLater(gsFlipStep,info.playedTaken?700:560);
}
function gsFlipStep(){
  var flip=gs.deck.pop();
  gs.stamp=null; gs.hlIds=[];
  if(!flip){ gsFinishTurn(); return; }
  gs.stage={card:flip,kind:'flip',who:gs.turnInfo.playerIdx};
  ngMsg('더미에서 <b>'+gsCardName(flip)+'</b>가 나왔어…');
  gsSound('flip');
  gsRender();
  ngLater(function(){ gsResolveFlip(flip,null); },620);
}
function gsResolveFlip(flip,chosenFloorId){
  var info=gs.turnInfo,playerIdx=info.playerIdx,card=info.card;
  var p=gs.players[playerIdx];
  var fm=gs.floor.filter(function(c){ return c.m===flip.m; });
  // human chooses which of two same-month floor cards the flip takes
  if(playerIdx===0&&chosenFloorId==null&&fm.length===2&&flip.m!==card.m){
    gs.phase='chooseFlip';
    gs.pendingFlip={flip:flip};
    ngMsg('뒤집은 '+flip.m+'월과 맞는 바닥패가 2장이야. <b>먹을 패</b>를 골라.');
    gsRender();
    return;
  }
  gs.phase='play'; gs.pendingFlip=null;
  gs.stage=null; gs.stamp=null; gs.hlIds=[];
  var special=null;
  if(!info.playedTaken&&flip.m===card.m&&fm.length===1){
    // 쪽: 낸 패를 뒤집은 패로 바로 먹음
    gs.hlIds=gsTake(playerIdx,[card,flip]);
    var st1=gsStealPi(playerIdx);
    if(st1) gs.hlIds.push(st1.id);
    info.msgs.push('쪽! 뒤집은 '+flip.m+'월로 먹었어'+(st1?' · 피 뺏음':''));
    special={text:'쪽!',cls:'gold'};
  }else if(info.playedTaken&&flip.m===card.m&&info.floorMatchCount===2&&fm.length===1){
    // 따닥: 하나 먹고 뒤집은 패로 나머지까지 먹음
    gs.hlIds=gsTake(playerIdx,[fm[0],flip]);
    var st2=gsStealPi(playerIdx);
    if(st2) gs.hlIds.push(st2.id);
    info.msgs.push('따닥! 뒤집은 '+flip.m+'월로 나머지까지 먹었어'+(st2?' · 피 뺏음':''));
    special={text:'따닥!',cls:'gold'};
  }else if(info.playedTaken&&flip.m===card.m&&info.floorMatchCount===1&&fm.length===0){
    // 뻑: 먹은 쌍과 뒤집은 패가 바닥에 쌓임
    var pair=p.captured.filter(function(c){ return c.m===card.m; }).slice(-2);
    pair.forEach(function(c){
      p.captured.splice(p.captured.indexOf(c),1);
      gs.floor.push(c);
    });
    gs.floor.push(flip);
    gs.hlIds=pair.map(function(c){ return c.id; }).concat([flip.id]);
    info.ppeok=true;
    info.msgs.push('뻑! '+flip.m+'월 세 장이 바닥에 쌓였어');
    special={text:'뻑!',cls:''};
  }else if(fm.length===0){
    gs.floor.push(flip);
    gs.hlIds=[flip.id];
    info.msgs.push('뒤집은 패는 '+flip.m+'월 '+gsTagOf(flip)[0]+', 바닥에 놓았어');
  }else if(fm.length===3){
    gs.hlIds=gsTake(playerIdx,fm.concat([flip]));
    var st3=gsStealPi(playerIdx);
    if(st3) gs.hlIds.push(st3.id);
    info.msgs.push('뒤집은 '+flip.m+'월로 네 장을 전부 먹었어'+(st3?' · 피 뺏음':''));
    special={text:'네 장!',cls:'gold'};
  }else if(fm.length===2){
    var best=chosenFloorId!=null
      ?(fm.filter(function(c){ return c.id===chosenFloorId; })[0]||fm[0])
      :fm.slice().sort(function(a,b){
          return gsCardValue(b,p.captured)-gsCardValue(a,p.captured);
        })[0];
    gs.hlIds=gsTake(playerIdx,[flip,best]);
    info.msgs.push('뒤집은 '+flip.m+'월 '+gsTagOf(best)[0]+'를 먹었어');
    gsSound('capture');
  }else{
    var one=fm[0];
    gs.hlIds=gsTake(playerIdx,[flip,one]);
    info.msgs.push('뒤집은 '+flip.m+'월 '+gsTagOf(one)[0]+'를 먹었어');
    gsSound('capture');
  }
  if(gs.floor.length===0&&!info.ppeok){
    var st4=gsStealPi(playerIdx);
    if(st4){
      gs.hlIds.push(st4.id);
      info.msgs.push('싹쓸이! 피 뺏음');
      if(!special) special={text:'싹쓸이!',cls:'green'};
    }
  }
  if(special){ gs.stamp=special; gsSound('stamp'); }
  ngMsg(info.msgs.join(' · ')+'.');
  gsRender();
  ngLater(gsFinishTurn,special?900:720);
}
function gsFinishTurn(){
  var info=gs.turnInfo;
  gs.busy=false; gs.stage=null; gs.stamp=null; gs.hlIds=[];
  var msg=info.msgs.join(' · ');
  gs.turnInfo=null;
  gsAfterTurn(info.playerIdx,msg);
}
function gsAfterTurn(playerIdx,msg){
  var p=gs.players[playerIdx];
  var sc=gsScore(p.captured);
  ngLog((playerIdx===0?'나':esc(gs.players[1].name))+': '+msg+' (현재 '+sc.score+'점)');
  var canGoStop=sc.score>=7&&sc.score>p.lastGoScore;
  var handsEmpty=gs.players[0].hand.length===0&&gs.players[1].hand.length===0;
  if(canGoStop&&!handsEmpty){
    gs.phase='goStop';
    if(playerIdx===0){
      ngMsg(msg+'. <b>'+sc.score+'점</b>이야! 고 할까, 스톱 할까?');
      gsRender();
      return;
    }
    var oppScore=gsScore(gs.players[0].captured).score;
    var goChance=sc.score>=11?0.08:sc.score>=9?0.3:0.62;
    if(oppScore>=5) goChance*=0.45;
    if(p.hand.length<=2) goChance*=0.4;
    if(gs.diff===0) goChance=Math.min(0.85,goChance+0.2);
    gs.busy=true;
    ngMsg(msg+'. '+esc(gs.players[1].name)+'가 <b>'+sc.score+'점</b>이야. 고·스톱을 고민 중이야…');
    gsRender();
    ngLater(function(){
      gs.busy=false;
      if(Math.random()<goChance) gsGo(1); else gsStop(1);
    },1250);
    return;
  }
  if(handsEmpty){
    if(sc.score>=7){ gsStop(playerIdx); return; }
    gsNagari();
    return;
  }
  gs.turn=1-playerIdx;
  gs.phase='play';
  if(gs.turn===1){
    gs.busy=true;
    ngMsg(msg+'. '+esc(gs.players[1].name)+' 차례야.');
    gsRender();
    ngLater(gsAiTurn,950);
  }else{
    ngMsg(msg+'. <b>네 차례</b>야. 낼 손패를 골라.');
    gsRender();
  }
}
function gsGo(playerIdx){
  var p=gs.players[playerIdx];
  p.goCount++;
  p.lastGoScore=gsScore(p.captured).score;
  ngLog((playerIdx===0?'나':esc(gs.players[1].name))+' '+p.goCount+'고 선언! ('+p.lastGoScore+'점)');
  gs.turn=1-playerIdx;
  gs.phase='play';
  gs.busy=true;
  gs.stamp={text:p.goCount+'고!',cls:'gold'};
  gsSound('stamp');
  ngMsg(playerIdx===0
    ?'<b>'+p.goCount+'고!</b> 점수를 더 노려 보자. '+esc(gs.players[1].name)+' 차례야.'
    :esc(gs.players[1].name)+'가 <b>'+p.goCount+'고</b>를 외쳤어. 네 차례야.');
  gsRender();
  ngLater(function(){
    gs.stamp=null;
    if(gs.turn===1){ gsAiTurn(); }
    else{ gs.busy=false; gsRender(); }
  },950);
}
function gsStop(winnerIdx){
  var w=gs.players[winnerIdx], l=gs.players[1-winnerIdx];
  var sc=gsScore(w.captured), lsc=gsScore(l.captured);
  var base=sc.score+Math.min(w.goCount,2);
  var mult=1, reasons=[];
  if(w.goCount>=3){ mult*=Math.pow(2,w.goCount-2); reasons.push(w.goCount+'고 ×'+Math.pow(2,w.goCount-2)); }
  if(sc.piScore>0&&lsc.piVal>=1&&lsc.piVal<=7){ mult*=2; reasons.push('피박 ×2'); }
  if(sc.gwangScore>0&&lsc.gwang===0){ mult*=2; reasons.push('광박 ×2'); }
  if(l.goCount>0){ mult*=2; reasons.push('고박 ×2'); }
  var finalScore=base*mult;
  w.total+=finalScore;
  gs.leader=winnerIdx;
  gs.phase='done'; gs.busy=false; gs.stage=null; gs.hlIds=[];
  gs.stamp={text:'스톱!',cls:winnerIdx===0?'green':''};
  gs.settle={nagari:false,winner:winnerIdx,score:sc.score,parts:sc.parts.slice(),
             goCount:w.goCount,goBonus:Math.min(w.goCount,2),base:base,
             mult:mult,reasons:reasons,final:finalScore};
  var msg='<b>'+(winnerIdx===0?'나':esc(gs.players[1].name))+' 스톱!</b> '+sc.score+'점'+
    (w.goCount?' + 고 '+Math.min(w.goCount,2)+'점':'')+
    (mult>1?' × '+mult+' ('+reasons.join(', ')+')':'')+
    ' = <b>'+finalScore+'점</b> 획득.';
  ngMsg(msg);
  ngLog(msg.replace(/<[^>]+>/g,''));
  gsSound(winnerIdx===0?'win':'lose');
  gsRender();
}
function gsNagari(){
  gs.phase='done'; gs.busy=false; gs.stage=null; gs.hlIds=[];
  gs.stamp={text:'나가리',cls:'gold'};
  gs.settle={nagari:true};
  ngMsg('<b>나가리!</b> 아무도 7점을 못 냈어. 점수 없이 다음 판으로 가.');
  ngLog('나가리');
  gsSound('stamp');
  gsRender();
}
function gsAiTurn(){
  if(!gs||gs.over||gs.turn!==1||gs.phase!=='play') return;
  gs.busy=true;
  var p=gs.players[1];
  var best=null;
  p.hand.forEach(function(card,i){
    var matches=gs.floor.filter(function(c){ return c.m===card.m; });
    var v=ngNoise(gs.diff,2.4);
    if(matches.length){
      var bestMatch=Math.max.apply(null,matches.map(function(c){ return gsCardValue(c,p.captured); }));
      v+=gsCardValue(card,p.captured)+bestMatch;
      if(matches.length===3) v+=6;
    }else{
      v-=gsCardValue(card,p.captured)*0.55;
      var oppHas=gs.players[0].captured.some(function(c){ return c.m===card.m; });
      if(oppHas) v-=0.8;
    }
    if(!best||v>best.v) best={i:i,v:v};
  });
  var card=p.hand.splice(best.i,1)[0];
  var matches=gs.floor.filter(function(c){ return c.m===card.m; });
  var chosenId=null;
  if(matches.length===2){
    chosenId=matches.slice().sort(function(a,b){
      return gsCardValue(b,p.captured)-gsCardValue(a,p.captured);
    })[0].id;
  }
  gsPlayTurn(1,card,chosenId);
}
function gsHumanPlay(){
  if(gs.turn!==0||gs.phase!=='play'||gs.busy||gs.sel<0) return;
  var p=gs.players[0];
  var card=p.hand[gs.sel];
  var matches=gs.floor.filter(function(c){ return c.m===card.m; });
  if(matches.length===2){
    gs.phase='choose';
    gs.pending={handIdx:gs.sel,card:card};
    ngMsg('바닥에 '+card.m+'월이 2장 있어. <b>먹을 패</b>를 골라.');
    gsRender();
    return;
  }
  p.hand.splice(gs.sel,1);
  gsPlayTurn(0,card,null);
}

/* ---- render ---- */
function gsPartsHtml(sc){
  if(!sc.parts.length) return '<span class="gs-part">아직 족보 없음</span>';
  return sc.parts.map(function(pt){
    var hot=/고도리|홍단|청단|초단|광/.test(pt);
    return '<span class="gs-part'+(hot?' hot':'')+'">'+esc(pt)+'</span>';
  }).join('');
}
function gsCapturedHtml(idx){
  var p=gs.players[idx];
  var sc=gsScore(p.captured);
  var groups=['광','열','띠','피'].map(function(t){
    var cards=p.captured.filter(function(c){ return c.type===t; })
      .sort(function(a,b){ return a.m-b.m||a.id-b.id; });
    var lab=t==='열'?'열끗':t;
    var cnt=t==='피'?sc.piVal+'장'+(cards.length!==sc.piVal?' ('+cards.length+'패)':'')
                    :cards.length+'장';
    if(!cards.length){
      return '<div class="gs-group empty-g"><div class="glab">'+lab+' <b>'+cnt+'</b></div></div>';
    }
    var inner=cards.map(function(c){
      return gsCardHtml(c,{cls:'mini',hl:gs.hlIds.indexOf(c.id)>-1});
    }).join('');
    return '<div class="gs-group"><div class="glab">'+lab+' <b>'+cnt+'</b></div>'+
      '<div class="gcards">'+inner+'</div></div>';
  }).join('');
  return '<button type="button" class="gs-cap" data-gs-cap="'+idx+'" aria-label="'+
    esc(p.name)+' 먹은 패 자세히 보기">'+
    '<span class="gs-cap-head"><span class="t">'+(idx===0?'내':'상대')+' 먹은 패</span>'+
    '<span class="sc">'+sc.score+'점</span>'+gsPartsHtml(sc)+
    (p.goCount?'<span class="gs-part hot">'+p.goCount+'고 진행 중</span>':'')+
    '<span class="zoom">눌러서 크게 보기 ›</span></span>'+
    (p.captured.length
      ?'<span class="gs-cap-groups">'+groups+'</span>'
      :'<span class="gs-cap-empty">아직 먹은 패가 없어</span>')+
    '</button>';
}
function gsSeatBarHtml(idx){
  var p=gs.players[idx];
  var sc=gsScore(p.captured);
  var active=gs.turn===idx&&gs.phase!=='done';
  var badges='';
  if(active) badges+='<span class="gs-badge turn">'+(idx===0?'내 차례':'차례')+'</span>';
  if(p.goCount) badges+='<span class="gs-badge go">'+p.goCount+'고</span>';
  var right='';
  if(idx===1){
    var backs='';
    for(var i=0;i<p.hand.length;i++){
      backs+=gsBackHtml(gs.dealAnim?'deal':'',gs.dealAnim?'--d:'+(i*45)+'ms':'');
    }
    right='<span class="gs-backs" aria-label="상대 손패 '+p.hand.length+'장">'+backs+'</span>';
  }else{
    right='<span class="gs-tools">'+
      '<button type="button" class="gs-tool'+(gs.labels?' on':'')+'" data-gs-labels aria-pressed="'+gs.labels+'">패 정보</button>'+
      '<button type="button" class="gs-tool'+(gs.sound?' on':'')+'" data-gs-sound aria-pressed="'+gs.sound+'">소리</button>'+
      '</span>';
  }
  return '<div class="gs-seatbar'+(active?' active':'')+'">'+
    '<span class="av">'+gsAvatar(idx,gs.phase==='done'&&gs.settle&&!gs.settle.nagari
      ?(gs.settle.winner===idx?'happy':'sad'):'normal')+'</span>'+
    '<span class="who"><span class="nm">'+esc(p.name)+(idx===1?' <span style="color:#9fc4ad;font-size:11px">AI</span>':'')+badges+'</span>'+
    '<span class="sub2">손패 '+p.hand.length+'장<span class="gs-tot-sub"> · 합계 <b>'+p.total+'점</b></span></span></span>'+
    right+
    '<span class="pts"><b>'+sc.score+'</b><small>이번 판 점수</small></span>'+
    '</div>';
}
function gsFloorHtml(){
  var chooseIds=[];
  if(gs.phase==='choose'&&gs.pending){
    chooseIds=gs.floor.filter(function(c){ return c.m===gs.pending.card.m; })
      .map(function(c){ return c.id; });
  }else if(gs.phase==='chooseFlip'&&gs.pendingFlip){
    chooseIds=gs.floor.filter(function(c){ return c.m===gs.pendingFlip.flip.m; })
      .map(function(c){ return c.id; });
  }
  var targetIds=[];
  if(gs.turn===0&&gs.phase==='play'&&!gs.busy&&gs.sel>=0&&gs.players[0].hand[gs.sel]){
    var selCard=gs.players[0].hand[gs.sel];
    targetIds=gs.floor.filter(function(c){ return c.m===selCard.m; })
      .map(function(c){ return c.id; });
  }
  var floorCards=gs.floor.slice().sort(function(a,b){ return a.m-b.m||a.id-b.id; });
  var cardsHtml=floorCards.length?floorCards.map(function(c,i){
    var pick=chooseIds.indexOf(c.id)>-1;
    var inner=gsCardHtml(c,{hl:gs.hlIds.indexOf(c.id)>-1,deal:gs.dealAnim,
      style:gs.dealAnim?'--d:'+(i*55)+'ms':''});
    if(pick){
      return '<button type="button" class="gs-fcard pickable" data-gs-floor="'+c.id+
        '" data-gs-long="'+c.id+'" aria-label="'+gsCardName(c)+' 먹기">'+inner+'</button>';
    }
    var cls='gs-fcard'+(targetIds.indexOf(c.id)>-1?' target':'');
    return '<span class="'+cls+'" data-gs-long="'+c.id+'" style="position:relative;line-height:0">'+inner+'</span>';
  }).join(''):'<span class="empty">바닥이 비었어</span>';
  var stageHtml='';
  if(gs.stage){
    stageHtml='<div class="gs-stage '+(gs.stage.kind==='flip'?'flip':(gs.stage.who===0?'from-me':'from-ai'))+'">'+
      gsCardHtml(gs.stage.card)+
      '<span class="slab">'+(gs.stage.kind==='flip'?'뒤집은 패':'낸 패')+' · <b>'+gsCardName(gs.stage.card)+'</b></span></div>';
  }
  var stampHtml=gs.stamp?'<div class="gs-stamp '+gs.stamp.cls+'">'+esc(gs.stamp.text)+'</div>':'';
  var gostopHtml='';
  if(gs.phase==='goStop'&&gs.turn===0&&!gs.busy){
    var me=gs.players[0], sc=gsScore(me.captured);
    var fan=me.captured.filter(function(c){ return c.type==='광'||c.sub==='고도리'; })
      .slice(0,5).map(function(c){ return gsCardHtml(c); }).join('');
    gostopHtml='<div class="gs-gostop"><div class="gs-gostop-box">'+
      (fan?'<div class="fan">'+fan+'</div>':'')+
      '<h4><b>'+sc.score+'점</b>이야! 고 할까, 스톱 할까?</h4>'+
      '<div class="parts">'+gsPartsHtml(sc)+'</div>'+
      '<p class="note">'+(me.goCount
        ?'지금은 '+me.goCount+'고 진행 중이야. 또 고를 외치면 '+(me.goCount+1)+'고가 돼.'
        :'고를 외치면 점수를 더 노릴 수 있지만, 상대가 먼저 스톱하면 고박으로 2배를 물어.')+
      '<br>남은 손패 '+me.hand.length+'장 · 상대 이번 판 '+gsScore(gs.players[1].captured).score+'점</p>'+
      '<div class="gs-gostop-btns">'+
      '<button type="button" class="go" data-gs-go>고!<small>계속해서 점수 더 노리기</small></button>'+
      '<button type="button" class="stop" data-gs-stop>스톱!<small>지금 점수로 판 끝내기</small></button>'+
      '</div></div></div>';
  }
  return '<div class="gs-floorzone">'+
    '<div class="gs-floor-head"><span class="t">바닥패</span>'+
    '<span class="gs-round-chip">'+gs.round+' / '+gs.totalRounds+'판</span>'+
    '<span class="gs-round-chip">더미 '+gs.deck.length+'장</span></div>'+
    '<div class="gs-floor-main">'+
    '<div class="gs-deck"><div class="pile">'+gsBackHtml()+
    '<span class="cnt">'+gs.deck.length+'</span></div><span class="dlab">더미</span></div>'+
    '<div class="gs-floor">'+cardsHtml+'</div>'+
    '</div>'+stageHtml+stampHtml+gostopHtml+'</div>';
}
function gsSettleHtml(){
  if(gs.phase!=='done'||!gs.settle) return '';
  var s=gs.settle, last=gs.round>=gs.totalRounds;
  var head,cap,rows='';
  if(s.nagari){
    head='<span class="stamp">나가리</span>'+gs.round+'판 무승부';
    cap='아무도 7점을 못 냈어. 이번 판은 점수 없이 넘어가.';
  }else{
    var wname=gs.players[s.winner].name;
    head='<span class="stamp">스톱</span>'+esc(wname)+' 승리!';
    cap=gs.round+'판 결과야. 점수가 어떻게 계산됐는지 확인해 봐.';
    rows='<div class="gs-break">'+
      '<div class="brow"><span>족보 점수'+(s.parts.length?' ('+esc(s.parts.join(', '))+')':'')+'</span><span class="v">'+s.score+'점</span></div>'+
      (s.goCount?'<div class="brow"><span>'+s.goCount+'고 보너스</span><span class="v">+'+s.goBonus+'점</span></div>':'')+
      (s.mult>1?'<div class="brow"><span>배수 ('+esc(s.reasons.join(', '))+')</span><span class="v">×'+s.mult+'</span></div>':'')+
      '<div class="brow total"><span>이번 판 획득</span><span class="v">'+s.final+'점</span></div></div>';
  }
  var totals=gs.players.map(function(p,i){
    var win=!s.nagari&&s.winner===i;
    return '<div class="tcell'+(win?' win':'')+'"><div class="nm">'+
      BangProfile.avatarHtml(p.profileId,'gs-ava-sm')+'<span>'+esc(p.name)+(i===1?' (AI)':'')+'</span></div>'+
      '<div class="sc">'+p.total+'<small>점 합계</small></div></div>';
  }).join('');
  return '<div class="gs-settle"><h4>'+head+'</h4><p class="cap">'+cap+'</p>'+rows+
    '<div class="gs-totals">'+totals+'</div>'+
    '<button type="button" class="gs-next-btn" data-gs-next>'+
    (last?'최종 결과 보기':'다음 판으로')+
    '<small>'+(last?'전 '+gs.totalRounds+'판 종료':(gs.round+1)+' / '+gs.totalRounds+'판 · '+
      (gs.leader===0?'내가':'상대가')+' 먼저 시작')+'</small></button></div>';
}
function gsDockHtml(){
  var me=gs.players[0];
  var myTurn=gs.turn===0&&gs.phase==='play'&&!gs.busy;
  var status;
  if(gs.phase==='done') status='<b>'+gs.round+'판</b> 종료';
  else if(gs.phase==='goStop') status=gs.turn===0?'<b>고·스톱</b> 선택 중':'상대가 <b>고·스톱</b> 고민 중';
  else if(gs.phase==='choose'||gs.phase==='chooseFlip') status='바닥에서 <b>먹을 패</b>를 골라';
  else if(gs.turn===1||gs.busy) status='<b>'+esc(gs.players[1].name)+'</b> 차례 진행 중';
  else status='<b>내 차례</b> · 낼 패를 골라';
  var handHtml=me.hand.length?me.hand.map(function(c,i){
    var match=gs.floor.some(function(f){ return f.m===c.m; });
    var cls='gs-hcard'+(myTurn?' pickable':'')+(gs.sel===i?' sel':'')+
      (match&&myTurn?' match':'')+(gs.dealAnim?' deal':'');
    return '<button type="button" class="'+cls+'" data-gs-hand="'+i+'" data-gs-long="'+c.id+'"'+
      (gs.dealAnim?' style="--d:'+(i*50)+'ms"':'')+
      ' aria-label="'+gsCardName(c)+(match?' (바닥과 같은 달)':'')+'" aria-pressed="'+(gs.sel===i)+'">'+
      gsCardHtml(c)+'</button>';
  }).join(''):'<div class="gs-hand-empty">손패를 다 냈어</div>';
  var selTxt,actBtn='';
  if(gs.phase==='choose'&&gs.pending){
    selTxt='<b>'+gsCardName(gs.pending.card)+'</b>를 낼게. 바닥에서 먹을 패를 눌러.';
    actBtn='<button type="button" class="gs-btn cancel" data-gs-cancel>취소</button>';
  }else if(gs.phase==='chooseFlip'&&gs.pendingFlip){
    selTxt='뒤집은 <b>'+gsCardName(gs.pendingFlip.flip)+'</b>로 먹을 바닥패를 눌러.';
    actBtn='';
  }else if(myTurn&&gs.sel>=0&&me.hand[gs.sel]){
    var c=me.hand[gs.sel];
    var matches=gs.floor.filter(function(f){ return f.m===c.m; });
    if(matches.length===0) selTxt='<b>'+gsCardName(c)+'</b> · 바닥에 같은 달이 없어서 놓게 돼.';
    else if(matches.length===1) selTxt='<b>'+gsCardName(c)+'</b> · 바닥 '+gsCardName(matches[0])+'를 먹을 수 있어.';
    else if(matches.length===2) selTxt='<b>'+gsCardName(c)+'</b> · 바닥에 '+c.m+'월이 2장이라 먹을 패를 골라야 해.';
    else selTxt='<b>'+gsCardName(c)+'</b> · 네 장을 전부 먹고 피까지 뺏어 와!';
    actBtn='<button type="button" class="gs-btn play" data-gs-play>내기<small>'+c.m+'월 '+gsTagOf(c)[0]+'</small></button>';
  }else if(myTurn){
    selTxt='패를 눌러 고르고, 한 번 더 누르거나 <b>내기</b>를 눌러. 길게 누르면 패 설명이 나와.';
    actBtn='<button type="button" class="gs-btn play" disabled>내기</button>';
  }else if(gs.phase==='done'){
    selTxt='판이 끝났어. 아래에서 결과를 확인해.';
    actBtn='';
  }else{
    selTxt='상대 차례야. 먹은 패를 눌러서 크게 볼 수 있어.';
    actBtn='';
  }
  var mySc=gsScore(me.captured);
  return '<div class="gs-dock"><div class="gs-dock-head"><span class="t">내 손패</span>'+
    '<span class="gs-status">'+status+'</span>'+
    '<span class="gs-status">이번 판 <b>'+mySc.score+'점</b> · 합계 <b>'+me.total+'점</b>'+
    (me.goCount?' · <b>'+me.goCount+'고</b>':'')+'</span>'+
    '<span class="gs-dock-tools">'+
    '<button type="button" class="gs-tool'+(gs.labels?' on':'')+'" data-gs-labels aria-pressed="'+gs.labels+'">패 정보</button>'+
    '<button type="button" class="gs-tool'+(gs.sound?' on':'')+'" data-gs-sound aria-pressed="'+gs.sound+'">소리</button>'+
    '<button type="button" class="gs-help-btn" data-gs-help>족보 보기</button></span></div>'+
    '<div class="gs-hand">'+handHtml+'</div>'+
    '<div class="gs-act"><span class="sel-txt">'+selTxt+'</span>'+actBtn+'</div></div>';
}
function gsRender(){
  var html='<div class="gs-wrap'+(gs.labels?'':' nolabels')+'">'+
    '<div class="gs-table"><div class="gs-felt">'+
    gsSeatBarHtml(1)+
    '<div class="gs-mid">'+gsCapturedHtml(1)+gsFloorHtml()+gsCapturedHtml(0)+'</div>'+
    '</div></div>'+
    gsSettleHtml()+
    gsDockHtml()+
    '<div class="gs-foot"><button type="button" data-gs-restart>다시 시작</button>'+
    '<button type="button" data-gs-setup>설정으로</button>'+
    '<button type="button" data-gs-leave>보드방앗간으로</button></div>'+
    '</div>';
  ngArea(html);
  ngActions([]);
  gs.dealAnim=false;
  var area=$('ngArea');
  area.querySelectorAll('[data-gs-hand]').forEach(function(b){
    b.addEventListener('click',function(){
      if(gs.suppressClick){ gs.suppressClick=false; return; }
      if(gs.turn!==0||gs.phase!=='play'||gs.busy) return;
      var idx=+b.dataset.gsHand;
      if(gs.sel===idx){ gsHumanPlay(); return; }
      gs.sel=idx;
      gsSound('select');
      gsRender();
    });
  });
  area.querySelectorAll('[data-gs-floor]').forEach(function(b){
    b.addEventListener('click',function(){
      if(gs.suppressClick){ gs.suppressClick=false; return; }
      var id=+b.dataset.gsFloor;
      if(gs.phase==='choose'&&gs.pending){
        var p=gs.players[0];
        var card=p.hand.splice(gs.pending.handIdx,1)[0];
        gs.phase='play'; gs.pending=null;
        gsPlayTurn(0,card,id);
      }else if(gs.phase==='chooseFlip'&&gs.pendingFlip){
        gsResolveFlip(gs.pendingFlip.flip,id);
      }
    });
  });
  var playBtn=area.querySelector('[data-gs-play]');
  if(playBtn) playBtn.addEventListener('click',gsHumanPlay);
  var cancelBtn=area.querySelector('[data-gs-cancel]');
  if(cancelBtn) cancelBtn.addEventListener('click',function(){
    if(gs.phase!=='choose'||!gs.pending) return;
    gs.sel=gs.pending.handIdx;
    gs.phase='play'; gs.pending=null;
    ngMsg('취소했어. 낼 손패를 다시 골라.');
    gsRender();
  });
  var goBtn=area.querySelector('[data-gs-go]');
  if(goBtn) goBtn.addEventListener('click',function(){
    if(gs.phase==='goStop'&&gs.turn===0&&!gs.busy) gsGo(0);
  });
  var stopBtn=area.querySelector('[data-gs-stop]');
  if(stopBtn) stopBtn.addEventListener('click',function(){
    if(gs.phase==='goStop'&&gs.turn===0&&!gs.busy) gsStop(0);
  });
  var nextBtn=area.querySelector('[data-gs-next]');
  if(nextBtn) nextBtn.addEventListener('click',function(){
    if(gs.phase!=='done') return;
    if(gs.round>=gs.totalRounds) gsFinalOverlay();
    else gsStartRound();
  });
  var helpBtn=area.querySelector('[data-gs-help]');
  if(helpBtn) helpBtn.addEventListener('click',gsHelpOverlay);
  area.querySelectorAll('[data-gs-cap]').forEach(function(b){
    b.addEventListener('click',function(){ gsCapturedDetail(+b.dataset.gsCap); });
  });
  var labelsBtn=area.querySelector('[data-gs-labels]');
  if(labelsBtn) labelsBtn.addEventListener('click',function(){
    gs.labels=!gs.labels; gsRender();
  });
  var soundBtn=area.querySelector('[data-gs-sound]');
  if(soundBtn) soundBtn.addEventListener('click',function(){
    gs.sound=!gs.sound;
    if(gs.sound) gsSound('select');
    gsRender();
  });
  area.querySelector('[data-gs-restart]').addEventListener('click',function(){
    if(gs.over) ngStartCurrent(); else gsConfirmDialog('restart');
  });
  area.querySelector('[data-gs-setup]').addEventListener('click',function(){
    if(gs.over) gsToSetup(); else gsConfirmDialog('setup');
  });
  area.querySelector('[data-gs-leave]').addEventListener('click',function(){
    if(gs.over) gsLeave(); else gsConfirmDialog('leave');
  });
  // long-press card detail
  area.querySelectorAll('[data-gs-long]').forEach(function(el){
    var timer=null;
    function start(){
      clearTimeout(timer);
      timer=setTimeout(function(){
        gs.suppressClick=true;
        var card=gsFindCard(+el.dataset.gsLong);
        if(card) gsCardDetail(card);
      },480);
    }
    function clear(){ clearTimeout(timer); }
    el.addEventListener('pointerdown',start);
    el.addEventListener('pointerup',clear);
    el.addEventListener('pointerleave',clear);
    el.addEventListener('pointercancel',clear);
    el.addEventListener('contextmenu',function(e){
      e.preventDefault();
      var card=gsFindCard(+el.dataset.gsLong);
      if(card) gsCardDetail(card);
    });
  });
}
function gsFindCard(id){
  var all=gs.floor.concat(gs.players[0].hand,gs.players[0].captured,gs.players[1].captured);
  if(gs.stage) all.push(gs.stage.card);
  for(var i=0;i<all.length;i++) if(all[i].id===id) return all[i];
  return null;
}
function gsToSetup(){
  ngGameId++; ngClearTimers(); hideOverlay();
  $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
}
function gsLeave(){
  ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
}
function gsConfirmDialog(kind){
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',leave:'보드방앗간으로 나갈까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기'};
  showOverlay('<div class="gs-pop"><div class="pop-art">'+
    gsCardHtml(gsFakeCard(1,'광'))+gsCardHtml(gsFakeCard(8,'광'))+'</div>'+
    '<h3>'+titles[kind]+'</h3>'+
    '<p style="text-align:center">진행 중인 게임이 끝나고 점수가 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="gsConfirmYes">'+labels[kind]+'</button>'+
    '<button id="gsConfirmNo">계속하기</button></div></div>');
  $('gsConfirmNo').addEventListener('click',hideOverlay);
  $('gsConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') gsToSetup();
    else gsLeave();
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('gs-mode')) return;
  if(!gs||gs.over||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  gsConfirmDialog('leave');
},true);
/* ---- overlays: help / captured detail / card detail / final ---- */
function gsHelpOverlay(){
  var C=function(m,t,sub){ return gsCardHtml(gsFakeCard(m,t,sub)); };
  function row(cards,txt,pts){
    return '<div class="gs-help-row"><span class="ric">'+cards+'</span><span>'+txt+'</span>'+
      (pts?'<span class="pts">'+pts+'</span>':'')+'</div>';
  }
  showOverlay('<div class="gs-pop"><h3>고스톱 족보와 규칙</h3>'+
    '<div class="gs-help-sec">점수 족보</div>'+
    row(C(1,'광')+C(3,'광')+C(8,'광'),'<b>광</b> 3장 삼광 (비광 포함 시 2점)','3점')+
    row(C(11,'광')+C(12,'광','비광'),'<b>사광</b> 4장 · <b>오광</b> 5장','4·15점')+
    row(C(2,'열','고도리')+C(4,'열','고도리')+C(8,'열','고도리'),'<b>고도리</b> 새 그림 열끗 3장','5점')+
    row(C(5,'열')+C(7,'열'),'<b>열끗</b> 5장부터 1장마다','1점씩')+
    row(C(1,'띠','홍단')+C(2,'띠','홍단')+C(3,'띠','홍단'),'<b>홍단</b> 빨간 띠에 글자','3점')+
    row(C(6,'띠','청단')+C(9,'띠','청단')+C(10,'띠','청단'),'<b>청단</b> 파란 띠','3점')+
    row(C(4,'띠','초단')+C(5,'띠','초단')+C(7,'띠','초단'),'<b>초단</b> 풀 그림 빨간 띠','3점')+
    row(C(9,'열','국진'),'<b>국진</b>은 열끗이나 쌍피 중 유리한 쪽으로 계산','선택')+
    row(C(11,'피','쌍피')+C(1,'피'),'<b>피</b> 10장부터 1장마다, 쌍피는 2장','1점씩')+
    '<div class="gs-help-sec">진행과 특수 상황</div>'+
    row(C(6,'열'),'<b>쪽</b> 낸 패를 뒤집은 패로 바로 먹으면 상대 피 1장 뺏기','피 뺏기')+
    row(C(7,'열'),'<b>따닥</b> 바닥 2장 중 하나 먹고 뒤집은 패로 나머지까지 먹기','피 뺏기')+
    row(C(10,'열'),'<b>뻑</b> 먹은 쌍에 뒤집은 패까지 같은 달이면 세 장이 바닥에 쌓여','쌓기')+
    row(C(8,'열','고도리'),'<b>싹쓸이</b> 바닥을 비우면 상대 피 1장 뺏기','피 뺏기')+
    '<div class="gs-help-sec">고·스톱과 배수</div>'+
    row(C(12,'광','비광'),'<b>7점 이상</b>이면 고나 스톱. 1고 +1점, 2고 +2점, 3고부터 2배씩 늘어나. 고를 외친 뒤 점수가 더 나야 다시 고를 수 있어.','')+
    row(C(3,'띠','홍단'),'<b>피박</b>(진 쪽 피 1~7장) · <b>광박</b>(진 쪽 광 없음) · <b>고박</b>(고 외친 쪽이 짐)은 각각 2배야. 흔들기·폭탄·총통은 없는 간소화 규칙이야.','×2')+
    '<div class="row-btns"><button class="primary" id="gsHelpClose">닫기</button></div></div>');
  $('gsHelpClose').addEventListener('click',hideOverlay);
}
function gsCapturedDetail(idx){
  var p=gs.players[idx];
  var sc=gsScore(p.captured);
  var groups=['광','열','띠','피'].map(function(t){
    var cards=p.captured.filter(function(c){ return c.type===t; })
      .sort(function(a,b){ return a.m-b.m||a.id-b.id; });
    var lab=t==='열'?'열끗':t;
    var cnt=t==='피'?sc.piVal+'장'+(cards.length!==sc.piVal?' (쌍피 포함 '+cards.length+'패)':'')
                    :cards.length+'장';
    return '<div class="gs-zoom-group"><div class="glab">'+lab+' <b>'+cnt+'</b></div>'+
      '<div class="gcards">'+(cards.length
        ?cards.map(function(c){ return gsCardHtml(c); }).join('')
        :'<span class="none">아직 없어</span>')+'</div></div>';
  }).join('');
  showOverlay('<div class="gs-pop"><h3>'+esc(p.name)+' 먹은 패 · '+sc.score+'점</h3>'+
    '<p style="text-align:center;margin:0 0 6px">'+
    (sc.parts.length?esc(sc.parts.join(' · ')):'아직 완성된 족보가 없어')+
    (p.goCount?' · '+p.goCount+'고 진행 중':'')+' · 합계 '+p.total+'점</p>'+
    '<div class="gs-zoom-groups">'+groups+'</div>'+
    '<div class="row-btns"><button class="primary" id="gsCapClose">닫기</button></div></div>');
  $('gsCapClose').addEventListener('click',hideOverlay);
}
function gsCardDetail(card){
  var tag=gsTagOf(card)[0];
  var desc='';
  if(card.type==='광'){
    desc=card.sub==='비광'
      ?'비 오는 날 우산 쓴 사람이 그려진 비광이야. 삼광에 비광이 섞이면 3점이 아니라 2점이야.'
      :'광 패야. 3장을 모으면 삼광 3점, 4장은 사광 4점, 5장 전부 모으면 오광 15점이야.';
  }else if(card.type==='열'){
    if(card.sub==='고도리') desc='새 그림이 있는 고도리 열끗이야. 2·4·8월 고도리 3장을 다 모으면 5점이야.';
    else if(card.sub==='국진') desc='국화 술잔이 그려진 국진이야. 열끗으로 셀 수도, 쌍피(피 2장)로 셀 수도 있어서 유리한 쪽으로 자동 계산해.';
    else desc='열끗 패야. 열끗은 5장부터 1장마다 1점이야.';
  }else if(card.type==='띠'){
    if(card.sub==='홍단') desc='홍단 띠야. 1·2·3월 홍단 3장을 모으면 3점이야.';
    else if(card.sub==='청단') desc='청단 띠야. 6·9·10월 청단 3장을 모으면 3점이야.';
    else if(card.sub==='초단') desc='초단 띠야. 4·5·7월 초단 3장을 모으면 3점이야.';
    else desc='비띠야. 단 세트에는 안 들어가지만 띠 장수에는 포함돼. 띠는 5장부터 1장마다 1점이야.';
  }else{
    desc=card.sub==='쌍피'
      ?'쌍피야. 피 2장으로 쳐서 피 점수를 빨리 올려 줘.'
      :'피 패야. 피는 10장부터 1장마다 1점이야.';
  }
  showOverlay('<div class="gs-pop"><div class="gs-detail-card">'+gsCardHtml(card)+
    '<div class="dt"><h4>'+card.m+'월 '+GS_MONTHS[card.m]+' · '+tag+'</h4>'+
    '<p>'+desc+'</p></div></div>'+
    '<div class="row-btns"><button class="primary" id="gsDetailClose">닫기</button></div></div>');
  $('gsDetailClose').addEventListener('click',hideOverlay);
}
function gsFinalOverlay(){
  gs.over=true;
  if(window.BangSnd&&gs.players[0].total!==gs.players[1].total) BangSnd.play('win');
  var rows=gs.players.map(function(p,i){ return {name:p.name,score:p.total,idx:i}; })
    .sort(function(a,b){ return b.score-a.score; });
  var tie=rows[0].score===rows[1].score;
  var title=tie?'무승부!':(rows[0].idx===0?'내 승리!':esc(gs.players[1].name)+' 승리!');
  var rankHtml='<div class="gs-rank">'+rows.map(function(r){
    var rank=1+rows.filter(function(x){ return x.score>r.score; }).length;
    return '<div class="rrow'+(rank===1?' first':'')+'"><span class="rk">'+rank+'위</span>'+
      '<span class="av">'+gsAvatar(r.idx,rank===1?'happy':'sad')+'</span>'+
      '<span>'+esc(r.name)+(r.idx===1?' (AI)':'')+'</span>'+
      '<span class="sc">'+r.score+'<small>점</small></span></div>';
  }).join('')+'</div>';
  showOverlay('<div class="gs-pop"><div class="pop-art">'+
    gsCardHtml(gsFakeCard(1,'광'))+gsCardHtml(gsFakeCard(8,'광'))+gsCardHtml(gsFakeCard(3,'광'))+'</div>'+
    '<h3>'+title+'</h3>'+
    '<p style="text-align:center">전 '+gs.totalRounds+'판 합계야.</p>'+rankHtml+
    '<div class="row-btns"><button class="primary" id="gsFinalAgain">한 판 더</button>'+
    '<button id="gsFinalSetup">설정으로</button>'+
    '<button id="gsFinalHub">보드방앗간으로</button></div></div>');
  gsSound(tie?'stamp':(rows[0].idx===0?'win':'lose'));
  $('gsFinalAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  $('gsFinalSetup').addEventListener('click',gsToSetup);
  $('gsFinalHub').addEventListener('click',gsLeave);
  gsRender();
}


ngOpenGame('gostop');
