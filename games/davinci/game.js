/* ================= davinci ================= */
var dvGameId=0, dv=null;
wireSeg('dvModeSeg',function(v){
  $('dvDiffField').hidden=v!=='solo';
  $('dvCountLabel').textContent=v==='solo'?'인원 (나 포함)':v==='online'?'최대 인원':'인원';
  $('dvStartBtn').hidden=v==='online';
  $('dvRoom').hidden=v!=='online';
});
wireSeg('dvCountSeg',function(){ if(window.dvSession) dvSession.syncSettings(); });
wireSeg('dvDiffSeg',function(){});
wireSeg('dvJokerSeg',function(){ if(window.dvSession) dvSession.syncSettings(); });
/* 설정 화면 주인공: 내 캐릭터와 상대 캐릭터가 타일 뒤에 서 있다 */
(function dvSetupHero(){
  var ids=BangProfile.assign(3);
  $('dvSetupChars').innerHTML=[ids[1],ids[0],ids[2]].map(function(id,i){
    return '<span class="dv-hero-fig'+(i===1?' main':'')+'">'+BangProfile.figureHtml(id)+'</span>';
  }).join('');
})();

function dvTileKey(t){ return t.color+':'+t.num; }
function dvCmp(a,b){ /* a<b ? -1 : a>b ? 1 : 0 ; joker handled by caller */
  if(a.num!==b.num) return a.num<b.num?-1:1;
  if(a.color===b.color) return 0;
  return a.color==='b'?-1:1;
}
function dvSortHand(hand){
  var normal=hand.filter(function(t){ return t.num>=0; }).sort(dvCmp);
  var jokers=hand.filter(function(t){ return t.num<0; });
  return normal.concat(jokers);
}
function dvInsertSorted(hand,tile){
  for(var i=0;i<hand.length;i++){
    if(hand[i].num>=0&&dvCmp(tile,hand[i])<0){ hand.splice(i,0,tile); return; }
  }
  hand.push(tile);
}
function dvTileLabel(t){ return t.num<0?'★':String(t.num); }
function dvTileName(t){ return (t.color==='b'?'검은 ':'흰 ')+(t.num<0?'조커':t.num); }
function dvTilePos(pIdx,tileIdx){
  var p=dv.players[pIdx], t=p.tiles[tileIdx];
  return p.name+'의 왼쪽에서 '+(tileIdx+1)+'번째 '+(t.color==='b'?'검은':'흰')+' 타일';
}
/* 확인 창이 떠 있는 동안 AI 타이머를 멈춰 둬 */
function dvLater(fn,ms){
  var gid=dvGameId;
  var run=function(){
    if(gid!==dvGameId) return;
    if(dv&&dv.hold){ setTimeout(run,250); return; }
    fn();
  };
  setTimeout(run,ms);
}

function dvStart(){
  if(segVal('dvModeSeg')==='online'){
    if(window.dvSession&&dvSession.isActive()) dvSession.rematch();
    return;
  }
  dvGameId++;
  var mode=segVal('dvModeSeg'), count=+segVal('dvCountSeg'),
      diff=+segVal('dvDiffSeg'), joker=segVal('dvJokerSeg')==='1';
  var pool=[];
  ['b','w'].forEach(function(c){
    for(var n=0;n<=11;n++) pool.push({color:c,num:n,revealed:false});
    if(joker) pool.push({color:c,num:-1,revealed:false});
  });
  shuffle(pool);
  var deal=(count===2||count===3)?4:3, players=[];
  var ids=BangProfile.assign(count), mine=BangProfile.get();
  for(var i=0;i<count;i++){
    var hand=pool.splice(0,deal);
    players.push({
      name:i===0?mine.nickname:(mode==='solo'?['민트','코코','두부'][i-1]:'플레이어 '+(i+1)),
      isAI:mode==='solo'&&i>0, profileId:ids[i],
      tiles:dvSortHand(hand), alive:true
    });
  }
  dv={mode:mode,count:count,diff:diff,joker:joker,players:players,pool:pool,
      turn:0,viewer:0,drawn:null,phase:'setup',sel:null,selNum:null,log:[],over:false,
      wrong:[],anim:null,drawnFresh:false,turnFresh:false,msgKind:'',hold:false};
  $('dvSetup').hidden=true; $('dvGame').hidden=false;
  dvLog('게임 시작! '+(joker?'조커 포함, ':'')+count+'명이서 해.');
  dvRender();
  /* initial joker placement queue */
  var queue=[];
  players.forEach(function(p,pi){
    p.tiles.forEach(function(t){ if(t.num<0) queue.push({p:pi,tile:t}); });
  });
  dvPlaceInitialJokers(queue,function(){ dvBeginTurn(0); });
}
function dvPlaceInitialJokers(queue,done){
  if(!queue.length){ done(); return; }
  var item=queue.shift(), p=dv.players[item.p];
  p.tiles=p.tiles.filter(function(t){ return t!==item.tile; });
  if(p.isAI){
    p.tiles.splice(Math.floor(Math.random()*(p.tiles.length+1)),0,item.tile);
    dvPlaceInitialJokers(queue,done); return;
  }
  if(dv.mode==='local'){ dv.viewer=item.p; dv.phase='pass'; dvRender(); }
  var showPicker=function(){
    dvJokerPicker(item.p,item.tile,function(){
      dvPlaceInitialJokers(queue,done);
    });
  };
  if(dv.mode==='local'){
    showOverlay('<div class="dv-overlay-card"><h3>'+esc(p.name)+'</h3><p>조커 타일을 받았어.<br>자리를 정할 차례야. 기기를 넘겨줘.</p>'+
      '<div class="row-btns"><button class="primary" id="dvPassOk">내 차례 시작</button></div></div>');
    $('dvPassOk').addEventListener('click',showPicker);
  }else showPicker();
}
function dvJokerPicker(pIdx,tile,done){
  var p=dv.players[pIdx];
  var html='<div class="dv-overlay-card"><h3>조커 자리 정하기</h3><p>'+esc(p.name)+', '+dvTileName(tile)+'를 어디에 끼울래?<br>★ 자리를 눌러줘.</p><div class="dv-slotrow">';
  for(var i=0;i<=p.tiles.length;i++){
    html+='<button class="dv-slot" data-slot="'+i+'">★</button>';
    if(i<p.tiles.length){
      var t=p.tiles[i];
      html+='<span class="dv-tile '+(t.color==='b'?'black':'white')+(t.revealed?' revealed':'')+'"><span class="dv-num">'+dvTileLabel(t)+'</span></span>';
    }
  }
  html+='</div></div>';
  showOverlay(html);
  $('overlayBox').querySelectorAll('.dv-slot').forEach(function(b){
    b.addEventListener('click',function(){
      var slot=+b.dataset.slot;
      p.tiles.splice(slot,0,tile);
      hideOverlay(); dvRender(); done(slot);
    });
  });
}
function dvLog(s){
  dv.log.unshift(s);
  if(dv.log.length>14) dv.log.pop();
}
function dvMsg(html){ var m=$('dvMsg'); if(m) m.innerHTML=html; }

function dvBeginTurn(i){
  if(!dv||dv.over) return;
  dv.turn=i; dv.sel=null; dv.selNum=null; dv.drawn=null;
  var p=dv.players[i];
  if(dv.mode==='local'&&!p.isAI){
    dv.phase='pass'; dv.viewer=i; dv.msgKind=''; dvRender();
    showOverlay('<div class="dv-overlay-card"><h3>'+esc(p.name)+' 차례</h3><p>기기를 넘기고 눌러줘.<br>내 타일은 나만 봐야 해.</p>'+
      '<div class="row-btns"><button class="primary" id="dvPassOk">내 차례 시작</button></div></div>');
    $('dvPassOk').addEventListener('click',function(){ hideOverlay(); dvStartTurn(); });
  }else dvStartTurn();
}
function dvStartTurn(){
  var p=dv.players[dv.turn];
  dv.viewer=dv.mode==='solo'?0:dv.turn;
  dv.drawn=dv.pool.length?dv.pool.pop():null;
  dv.drawnFresh=!!dv.drawn; dv.turnFresh=true; dv.msgKind='';
  dv.phase=p.isAI?'ai':'guess';
  dvMsg('<b>'+esc(p.name)+'</b> 차례.'+
    (dv.drawn?' 타일을 뽑았어.':' 남은 타일이 없어 바로 맞혀야 해.')+
    (p.isAI?'': ' 숨은 타일을 골라줘.'));
  dvRender();
  if(p.isAI) dvLater(dvAiGuess,950);
}
function dvNextTurn(){
  if(dv.over) return;
  var n=dv.turn;
  do{ n=(n+1)%dv.count; }while(!dv.players[n].alive);
  dvBeginTurn(n);
}
function dvCheckEnd(){
  var alive=dv.players.filter(function(p){ return p.alive; });
  if(alive.length===1){
    dv.over=true; dv.phase='over';
    var w=alive[0];
    dv.msgKind='good';
    dvMsg('<b>'+esc(w.name)+'</b> 승리! 마지막까지 남았어.');
    dvLog(w.name+' 승리!');
    dvRender();
    if(window.BangSnd) BangSnd.play('win');
    showOverlay('<div class="dv-overlay-card"><div class="dv-win-ava">'+
      BangProfile.avatarHtml(w.profileId)+'</div><h3>'+esc(w.name)+' 승리!</h3>'+
      '<p>마지막까지 타일을 숨긴 사람이 이겼어.</p>'+
      '<div class="dv-win-tiles" aria-hidden="true">'+
      '<span class="dv-tile black"><span class="dv-num">0</span></span>'+
      '<span class="dv-tile white"><span class="dv-num">5</span></span>'+
      '<span class="dv-tile black"><span class="dv-num">11</span></span></div>'+
      '<div class="row-btns"><button class="primary" id="dvWinAgain">한 판 더</button>'+
      '<button id="dvWinHub">보드방앗간으로</button></div></div>');
    $('dvWinAgain').addEventListener('click',function(){ hideOverlay(); dvStart(); });
    $('dvWinHub').addEventListener('click',function(){ if(window.dvSession&&dvSession.isActive()) dvSession.leave(); dvGameId++; showView('hub'); });
    return true;
  }
  return false;
}
function dvReveal(pIdx,tileIdx){
  var p=dv.players[pIdx], t=p.tiles[tileIdx];
  t.revealed=true;
  if(p.alive&&p.tiles.every(function(x){ return x.revealed; })){
    p.alive=false;
    dvLog(p.name+' 탈락! 타일이 전부 공개됐어.');
  }
}
/* returns true if guess correct */
function dvResolveGuess(pIdx,tileIdx,guess){
  var guesser=dv.players[dv.turn], target=dv.players[pIdx], t=target.tiles[tileIdx];
  var guessName=guess<0?'조커':String(guess);
  var pos=dvTilePos(pIdx,tileIdx);
  dv.sel=null; dv.selNum=null;
  if(t.num===guess){
    if(window.BangSnd) BangSnd.play('jingle');
    dvReveal(pIdx,tileIdx);
    dv.anim={tile:t,kind:'reveal',shown:false}; dv.msgKind='good';
    dvLog(guesser.name+' → '+pos+'을 '+guessName+'라고 해서 정답! ('+dvTileName(t)+' 공개)');
    dvMsg('<b>정답!</b> '+esc(pos)+'은 '+dvTileName(t)+'였어.');
    dvRender();
    return true;
  }
  /* 틀린 추측은 공개 정보라 기록하고, AI도 이 정보만 활용해 */
  if(window.BangSnd) BangSnd.play('thud');
  dv.wrong.push({tile:t,guess:guess});
  dv.anim={tile:t,kind:'wrong',shown:false}; dv.msgKind='bad';
  dvLog(guesser.name+' → '+pos+'을 '+guessName+'라고 했지만 틀렸어.');
  dvMsg('<b>틀렸어.</b> '+esc(pos)+'은 '+guessName+(guess<0?'가':'이')+' 아니야.');
  dvRender();
  return false;
}
function dvInsertDrawn(revealed,done){
  var p=dv.players[dv.turn], tile=dv.drawn;
  dv.drawn=null; dv.drawnFresh=false;
  if(!tile){ done(); return; }
  tile.revealed=revealed;
  dv.anim={tile:tile,kind:'insert',shown:false};
  if(tile.num<0&&!p.isAI){
    dvJokerPicker(dv.turn,tile,function(){ dvRender(); done(); });
  }else if(tile.num<0){
    p.tiles.splice(Math.floor(Math.random()*(p.tiles.length+1)),0,tile);
    dvRender(); done();
  }else{
    dvInsertSorted(p.tiles,tile);
    dvRender(); done();
  }
}
function dvAfterCorrect(){
  if(dvCheckEnd()) return;
  var p=dv.players[dv.turn];
  if(p.isAI){
    dvLater(function(){
      if(dv.over) return;
      if(dvAiShouldContinue()){
        dv.msgKind='';
        dvMsg('<b>'+esc(p.name)+'</b>가 계속 맞히기로 했어.');
        dvLater(dvAiGuess,750);
      }else{
        dv.msgKind='';
        dvMsg('<b>'+esc(p.name)+'</b>가 여기서 멈췄어.'+(dv.drawn?' 뽑은 타일을 숨겨서 끼워.':''));
        dvLog(p.name+' 멈춤.');
        dvInsertDrawn(false,function(){ dvNextTurn(); });
      }
    },780);
  }else{
    dv.phase='choice';
    dvMsg(dvMsgHtmlWrong()+' 계속 맞힐지, 여기서 멈출지 골라줘.');
    dvRender();
  }
}
function dvAfterWrong(){
  var p=dv.players[dv.turn];
  if(dv.drawn){
    dvMsg(dvMsgHtmlWrong()+' 뽑은 타일을 공개해서 끼워.');
    dvLater(function(){
      dvInsertDrawn(true,function(){
        dvRevealCheckSelf();
        if(!dvCheckEnd()) dvNextTurn();
      });
    },950);
  }else{
    /* no drawn tile: reveal one of own */
    if(p.isAI){
      var hidden=p.tiles.map(function(t,i){ return t.revealed?-1:i; }).filter(function(i){ return i>=0; });
      var pick=hidden[Math.floor(Math.random()*hidden.length)];
      dvReveal(dv.turn,pick);
      dv.anim={tile:p.tiles[pick],kind:'reveal',shown:false};
      dvLog(p.name+'의 '+dvTileName(p.tiles[pick])+' 공개.');
      dvMsg('<b>'+esc(p.name)+'</b>가 틀려서 자기 타일 '+dvTileName(p.tiles[pick])+'를 공개했어.');
      dvRender();
      dvLater(function(){ if(!dvCheckEnd()) dvNextTurn(); },1000);
    }else{
      dv.phase='revealOwn';
      dvMsg('<b>틀렸어.</b> 뽑은 타일이 없으니, 내 타일 중 하나를 골라 공개해줘.');
      dvRender();
    }
  }
}
function dvMsgHtmlWrong(){ var m=$('dvMsg'); return m?m.innerHTML:''; }
function dvRevealCheckSelf(){
  var p=dv.players[dv.turn];
  if(p.alive&&p.tiles.every(function(x){ return x.revealed; })){
    p.alive=false;
    dvLog(p.name+' 탈락! 타일이 전부 공개됐어.');
  }
}

/* ----- AI ----- */
function dvCandidates(aiIdx,pIdx,tileIdx){
  var known={};
  dv.players[aiIdx].tiles.forEach(function(t){ known[dvTileKey(t)]=1; });
  if(dv.drawn&&dv.turn===aiIdx) known[dvTileKey(dv.drawn)]=1;
  dv.players.forEach(function(p){
    p.tiles.forEach(function(t){ if(t.revealed) known[dvTileKey(t)]=1; });
  });
  var target=dv.players[pIdx], tile=target.tiles[tileIdx], out=[];
  var nums=[];
  for(var n=0;n<=11;n++) nums.push(n);
  if(dv.joker) nums.push(-1);
  var wrongNums={};
  dv.wrong.forEach(function(w){ if(w.tile===tile) wrongNums[w.guess]=1; });
  nums.forEach(function(num){
    if(known[tile.color+':'+num]) return;
    if(wrongNums[num]) return;
    if(num>=0){
      var cand={color:tile.color,num:num}, ok=true;
      target.tiles.forEach(function(t,i){
        if(!t.revealed||t.num<0) return;
        if(i<tileIdx&&dvCmp(cand,t)<=0) ok=false;
        if(i>tileIdx&&dvCmp(cand,t)>=0) ok=false;
      });
      if(!ok) return;
    }
    out.push(num);
  });
  return out;
}
function dvAiOptions(){
  var opts=[];
  dv.players.forEach(function(p,pi){
    if(pi===dv.turn||!p.alive) return;
    p.tiles.forEach(function(t,ti){
      if(t.revealed) return;
      var cands=dvCandidates(dv.turn,pi,ti);
      if(cands.length) opts.push({p:pi,t:ti,cands:cands,prob:1/cands.length});
    });
  });
  return opts;
}
function dvAiPick(){
  var opts=dvAiOptions();
  if(!opts.length) return null;
  var randomPick=function(){
    var o=opts[Math.floor(Math.random()*opts.length)];
    return {p:o.p,t:o.t,guess:o.cands[Math.floor(Math.random()*o.cands.length)]};
  };
  if(dv.diff===0) return randomPick();
  if(dv.diff===1&&Math.random()<0.3) return randomPick();
  var best=Math.max.apply(null,opts.map(function(o){ return o.prob; }));
  var tops=opts.filter(function(o){ return o.prob===best; });
  var o=tops[Math.floor(Math.random()*tops.length)];
  return {p:o.p,t:o.t,guess:o.cands[Math.floor(Math.random()*o.cands.length)]};
}
function dvAiShouldContinue(){
  var opts=dvAiOptions();
  if(!opts.length) return false;
  var best=Math.max.apply(null,opts.map(function(o){ return o.prob; }));
  if(dv.diff===0) return Math.random()<(dv.drawn?0.5:0.3);
  if(dv.diff===1) return best>=(dv.drawn?0.34:0.5);
  return best>=(dv.drawn?0.4:0.55);
}
function dvAiGuess(){
  if(!dv||dv.over||!dv.players[dv.turn].isAI) return;
  var pick=dvAiPick();
  if(!pick){ dvCheckEnd(); return; }
  var ai=dv.players[dv.turn];
  dv.sel={p:pick.p,t:pick.t}; dv.msgKind='';
  dvMsg('<b>'+esc(ai.name)+'</b>가 '+esc(dvTilePos(pick.p,pick.t))+'을 노려보고 있어…');
  dvRender();
  dvLater(function(){
    if(dv.over) return;
    dvMsg('<b>'+esc(ai.name)+'</b>의 추측: '+esc(dvTilePos(pick.p,pick.t))+'은 '+
      (pick.guess<0?'조커':pick.guess)+'!');
    dvLater(function(){
      if(dv.over) return;
      var correct=dvResolveGuess(pick.p,pick.t,pick.guess);
      if(correct) dvAfterCorrect(); else dvAfterWrong();
    },620);
  },720);
}

/* ----- human input ----- */
/* 내가 이미 아는 숫자(내 타일·뽑은 타일·공개된 타일)는 추측 후보에서 제외 */
function dvKnownNums(color){
  var known={};
  dv.players[dv.viewer].tiles.forEach(function(t){ if(t.color===color) known[t.num]=1; });
  if(dv.drawn&&dv.viewer===dv.turn&&dv.drawn.color===color) known[dv.drawn.num]=1;
  dv.players.forEach(function(pl){
    pl.tiles.forEach(function(t){ if(t.revealed&&t.color===color) known[t.num]=1; });
  });
  return known;
}
$('dvOpponents').addEventListener('click',function(e){
  if(!dv||dv.phase!=='guess'||dv.players[dv.turn].isAI) return;
  var el=e.target.closest('[data-p]'); if(!el) return;
  if(window.BangSnd) BangSnd.play('tile');
  dv.sel={p:+el.dataset.p,t:+el.dataset.t};
  var tile=dv.players[dv.sel.p].tiles[dv.sel.t];
  if(dv.selNum!==null&&dv.selNum!==undefined&&dvKnownNums(tile.color)[dv.selNum]) dv.selNum=null;
  dvRender();
});
$('dvPad').addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b||b.disabled) return;
  dv.selNum=+b.dataset.num;
  dvRender();
});
$('dvGuessBtn').addEventListener('click',function(){
  if(!dv||dv.phase!=='guess'||!dv.sel||dv.selNum===null||dv.selNum===undefined) return;
  if(dv.mode==='online'){
    dvSession.act({t:'guess',p:dv.sel.p,tile:dv.sel.t,num:dv.selNum});
    dv.sel=null; dv.selNum=null; dv.phase='busy'; dvRender();
    return;
  }
  var sel=dv.sel, guess=dv.selNum;
  dv.phase='busy';
  var correct=dvResolveGuess(sel.p,sel.t,guess);
  if(correct) dvAfterCorrect(); else dvAfterWrong();
});
$('dvContinueBtn').addEventListener('click',function(){
  if(dv&&dv.mode==='online'){ dvSession.act({t:'continue'}); return; }
  dv.phase='guess'; dv.sel=null; dv.selNum=null; dv.msgKind='';
  dvMsg('좋아, 한 번 더 맞혀봐. 틀리면 '+(dv.drawn?'뽑은 타일이':'내 타일 하나가')+' 공개돼.');
  dvRender();
});
$('dvStopBtn').addEventListener('click',function(){
  if(dv&&dv.mode==='online'){ dvSession.act({t:'stop'}); dv.phase='busy'; dvRender(); return; }
  dv.phase='busy'; dv.msgKind='';
  dvLog(dv.players[dv.turn].name+' 멈춤.');
  dvMsg('<b>'+esc(dv.players[dv.turn].name)+'</b>가 여기서 멈췄어.'+(dv.drawn?' 뽑은 타일을 숨겨서 끼워.':''));
  dvRender();
  dvInsertDrawn(false,function(){ dvLater(dvNextTurn,420); });
});
$('dvMine').addEventListener('click',function(e){
  if(!dv||dv.phase!=='revealOwn') return;
  var el=e.target.closest('[data-mine]'); if(!el) return;
  var idx=+el.dataset.mine, p=dv.players[dv.turn];
  if(p.tiles[idx].revealed) return;
  if(dv.mode==='online'){ dvSession.act({t:'reveal',tile:idx}); dv.phase='busy'; dvRender(); return; }
  dvReveal(dv.turn,idx);
  dv.anim={tile:p.tiles[idx],kind:'reveal',shown:false};
  dvLog(p.name+'의 '+dvTileName(p.tiles[idx])+' 공개.');
  dv.phase='busy'; dvRender();
  dvLater(function(){ if(!dvCheckEnd()) dvNextTurn(); },900);
});
/* 키보드로도 타일 선택 */
['dvOpponents','dvMine'].forEach(function(id){
  $(id).addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ') return;
    var el=e.target.closest('[data-p],[data-mine]'); if(!el) return;
    e.preventDefault(); el.click();
  });
});
function dvConfirm(title,body,okLabel,onOk){
  if(!dv||dv.over){ onOk(); return; }
  dv.hold=true;
  showOverlay('<div class="dv-overlay-card"><h3>'+title+'</h3><p>'+sentenceBreaks(body)+'</p>'+
    '<div class="row-btns"><button id="dvConfirmNo">계속 플레이</button>'+
    '<button class="primary" id="dvConfirmYes">'+okLabel+'</button></div></div>');
  $('dvConfirmNo').addEventListener('click',function(){ dv.hold=false; hideOverlay(); });
  $('dvConfirmYes').addEventListener('click',function(){ dv.hold=false; hideOverlay(); onOk(); });
}
$('dvStartBtn').addEventListener('click',dvStart);
$('dvRestartBtn').addEventListener('click',function(){
  dvConfirm('다시 시작할까?','지금 판은 사라지고 새 판이 시작돼.','다시 시작',function(){ dvStart(); });
});
$('dvToSetupBtn').addEventListener('click',function(){
  dvConfirm('설정으로 갈까?','지금 판은 사라져.','설정으로',function(){
    if(window.dvSession&&dvSession.isActive()) dvSession.leave();
    dvGameId++; $('dvGame').hidden=true; $('dvSetup').hidden=false; window.scrollTo(0,0);
  });
});
$('dvHubBtn').addEventListener('click',function(){
  dvConfirm('보드방앗간으로 갈까?','지금 판은 사라져.','나가기',function(){
    if(window.dvSession&&dvSession.isActive()) dvSession.leave();
    dvGameId++; showView('hub');
  });
});

/* ----- render ----- */
function dvTileHtml(t,opts){
  opts=opts||{};
  var cls='dv-tile '+(t.color==='b'?'black':'white');
  var label;
  if(opts.hidden){ cls+=' hidden-tile'; label='◆'; }
  else label=dvTileLabel(t);
  if(t.revealed&&!opts.hidden) cls+=' revealed';
  if(opts.pickable) cls+=' pickable';
  if(opts.selected) cls+=' selected';
  if(opts.drawn) cls+=' drawn';
  if(opts.drawn&&dv.drawnFresh) cls+=' anim-draw';
  if(dv.anim&&dv.anim.tile===t&&!dv.anim.shown) cls+=' anim-'+dv.anim.kind;
  var attrs='';
  if(opts.aria) attrs+=' aria-label="'+esc(opts.aria)+'"';
  if(opts.dataP!==undefined) attrs+=' data-p="'+opts.dataP+'" data-t="'+opts.dataT+'" role="button" tabindex="0"';
  if(opts.dataMine!==undefined) attrs+=' data-mine="'+opts.dataMine+'" role="button" tabindex="0"';
  return '<span class="'+cls+'"'+attrs+'><span class="dv-num">'+label+'</span></span>';
}
function dvRender(){
  if(!dv) return;
  var humanTurn=!dv.players[dv.turn].isAI&&!dv.over;
  $('dvMsg').className='msgbar'+(dv.msgKind?' '+dv.msgKind:'');
  /* opponents */
  var html='';
  dv.players.forEach(function(p,pi){
    if(pi===dv.viewer) return;
    var hiddenCount=p.tiles.filter(function(t){ return !t.revealed; }).length;
    /* 처음부터 4명 기준으로 작게: 상대 줄 높이가 타일 높이를 넘지 않게 */
    var otw=p.tiles.length<=3?62:p.tiles.length===4?52:p.tiles.length===5?44:p.tiles.length===6?37:p.tiles.length===7?32:28;
    html+='<div class="dv-opp'+(pi===dv.turn&&!dv.over?' active':'')+(p.alive?'':' out')+
      (pi===dv.turn&&dv.turnFresh?' turn-fresh':'')+'">'+
      '<div class="head"><span class="dv-frame">'+BangProfile.avatarHtml(p.profileId,'dv-ava')+
      '<span class="plate">'+esc(p.name)+'</span></span><span class="meta">'+
      (!p.alive?'<span class="tag">탈락</span> · ':'')+
      (pi===dv.turn&&!dv.over?'<span class="tag">차례</span> · ':'')+
      '숨은 '+hiddenCount+'장</span></div><div class="dv-row" style="--tw:'+otw+'px">';
    p.tiles.forEach(function(t,ti){
      var pickable=humanTurn&&dv.phase==='guess'&&p.alive&&!t.revealed;
      html+=dvTileHtml(t,{
        hidden:!t.revealed,
        pickable:pickable,
        selected:!!(dv.sel&&dv.sel.p===pi&&dv.sel.t===ti),
        dataP:pickable?pi:undefined, dataT:ti,
        aria:dvTilePos(pi,ti)+(t.revealed?', '+dvTileName(t)+' 공개됨':', 숨겨짐')
      });
    });
    html+='</div></div>';
  });
  $('dvOpponents').innerHTML=html;
  /* pad : 타일을 고른 뒤에만 작게 뜬다 */
  var showPad=humanTurn&&dv.phase==='guess'&&!!dv.sel;
  $('dvPadWrap').hidden=!showPad;
  if(showPad){
    var selTile=dv.players[dv.sel.p].tiles[dv.sel.t];
    var known=dvKnownNums(selTile.color);
    $('dvPadHead').innerHTML='<b>'+esc(dvTilePos(dv.sel.p,dv.sel.t))+'</b> — 몇 번일까?';
    var pad='';
    for(var n=0;n<=11;n++){
      pad+='<button data-num="'+n+'" aria-pressed="'+(dv.selNum===n)+'"'+
        (known[n]?' disabled title="이미 아는 숫자야" aria-label="'+n+', 이미 아는 숫자라 제외"':'')+'>'+n+'</button>';
    }
    if(dv.joker){
      pad+='<button class="joker" data-num="-1" aria-pressed="'+(dv.selNum===-1)+'"'+
        (known[-1]?' disabled title="이미 아는 타일이야"':'')+'>★ 조커</button>';
    }
    $('dvPad').innerHTML=pad;
    var btn=$('dvGuessBtn');
    var ready=dv.selNum!==null&&dv.selNum!==undefined;
    btn.disabled=!ready;
    btn.textContent=!ready?'숫자를 골라줘'
      :(dv.selNum<0?'조커':dv.selNum)+'이라고 맞히기';
  }
  $('dvChoiceBtns').hidden=!(humanTurn&&dv.phase==='choice');
  $('dvPadHint').hidden=showPad||(humanTurn&&dv.phase==='choice');
  /* mine */
  var me=dv.players[dv.viewer];
  var myHidden=me.tiles.filter(function(t){ return !t.revealed; }).length;
  var mineCount=me.tiles.length+((dv.drawn&&dv.viewer===dv.turn)?1:0);
  var mtw=mineCount<=4?58:mineCount===5?50:mineCount===6?43:mineCount===7?37:mineCount===8?32:28;
  var mineHtml='<div class="dv-mine-main"><div class="head"><span class="dv-frame">'+
    BangProfile.avatarHtml(me.profileId,'dv-ava')+
    '<span class="plate">'+esc(me.name)+'</span></span>'+
    '<span class="meta">'+
    (dv.viewer===dv.turn&&!dv.over?'<span class="tag">차례</span><br>':'')+
    (!me.alive?'<span class="tag">탈락</span><br>':'')+
    '숨은 '+myHidden+'장<br>남은 타일 '+dv.pool.length+'장</span></div>'+
    '<div class="dv-row" style="--tw:'+mtw+'px">';
  if(dv.phase==='pass'){
    mineHtml+='<span class="dv-pass-note">차례인 사람만 볼 수 있어.</span>';
  }else{
    me.tiles.forEach(function(t,ti){
      var pickable=dv.phase==='revealOwn'&&dv.viewer===dv.turn&&!t.revealed;
      mineHtml+=dvTileHtml(t,{
        pickable:pickable,dataMine:pickable?ti:undefined,
        aria:'내 왼쪽에서 '+(ti+1)+'번째 타일, '+dvTileName(t)+(t.revealed?', 공개됨':'')
      });
    });
    if(dv.drawn&&dv.viewer===dv.turn){
      mineHtml+='<span class="dv-drawn-wrap"><span class="cap">뽑은 타일</span>'+
        dvTileHtml(dv.drawn,{drawn:true,aria:'뽑은 타일, '+dvTileName(dv.drawn)})+'</span>';
    }
  }
  mineHtml+='</div></div><div class="dv-shelf"><span>나 타일</span></div>';
  var mineEl=$('dvMine');
  mineEl.className='dv-mine'+(dv.viewer===dv.turn&&!dv.over?' active':'');
  mineEl.innerHTML=mineHtml;
  $('dvLog').innerHTML=dv.log.length
    ? dv.log.map(function(s){ return '<div>'+esc(s)+'</div>'; }).join('')
    : '<div class="empty">아직 기록이 없어.</div>';
  if(dv.anim) dv.anim.shown=true;
  dv.drawnFresh=false;
  dv.turnFresh=false;
}
showView('davinci');

/* ================= 온라인 멀티 ================= */
var dvOnlineJokerKey='', dvOnlineOverShown=false;
function dvOnlineView(view){
  var st=view.state; if(!st) return;
  $('dvSetup').hidden=true; $('dvGame').hidden=false;
  var prevSel=(dv&&dv.mode==='online'&&st.phase==='guess'&&st.turn===view.you)?dv.sel:null;
  var prevSelNum=(dv&&dv.mode==='online'&&st.phase==='guess'&&st.turn===view.you)?dv.selNum:null;
  var myPhase=(st.turn===view.you&&(st.phase==='guess'||st.phase==='choice'||st.phase==='revealOwn'))
    ?st.phase:(st.over?'over':'wait');
  dv={mode:'online',count:st.players.length,diff:1,joker:st.joker,
      players:st.players.map(function(p,i){
        return {name:p.name,isAI:i!==view.you,profileId:p.profileId,tiles:p.tiles,alive:p.alive};
      }),
      pool:new Array(st.poolCount),turn:st.turn,viewer:view.you,drawn:st.drawn,
      phase:myPhase,sel:prevSel,selNum:prevSelNum,log:view.log||[],over:st.over,
      wrong:[],anim:null,drawnFresh:false,turnFresh:false,
      msgKind:/^정답/.test(view.msg)?'good':/^틀렸어/.test(view.msg)?'bad':'',hold:false};
  dvMsg(esc(view.msg));
  dvRender();
  if(st.pendingTile){
    var key=st.phase+':'+dv.players[view.you].tiles.length+':'+st.pendingTile.color;
    if(key!==dvOnlineJokerKey){
      dvOnlineJokerKey=key;
      dvJokerPicker(view.you,st.pendingTile,function(slot){
        dvSession.act({t:'joker',slot:slot});
      });
    }
  }else dvOnlineJokerKey='';
  if(st.over&&!dvOnlineOverShown){
    dvOnlineOverShown=true;
    dvCheckEnd();
  }
  if(!st.over) dvOnlineOverShown=false;
}
var dvSession=BangMulti.createSession({
  game:'davinci',title:'다빈치코드',min:2,max:4,mount:'dvRoom',
  getOptions:function(){
    return {totalPlayers:+segVal('dvCountSeg'),
            options:{joker:segVal('dvJokerSeg')==='1'}};
  },
  onView:dvOnlineView,
  onLeave:function(){
    dvGameId++; hideOverlay();
    $('dvGame').hidden=true; $('dvSetup').hidden=false; window.scrollTo(0,0);
  }
});
window.dvSession=dvSession;
/* 상단 뒤로가기도 온라인 중에는 확인 후 방을 나간다 */
document.addEventListener('click',function(e){
  if(!e.target.closest||!e.target.closest('#viewDavinci .back-btn')) return;
  if(!dvSession.isActive()) return;
  if($('dvGame').hidden){ dvSession.leave(); return; }
  e.preventDefault(); e.stopPropagation();
  dvConfirm('보드방앗간으로 갈까?','지금 판은 사라져.','나가기',function(){
    dvSession.leave(); dvGameId++; showView('hub');
  });
},true);
