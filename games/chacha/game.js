/* ================= 동숲 차차 : storybook garden =================
   말은 공통 프로필 캐릭터 전신. 내 말은 내가 고른 프로필,
   상대는 나머지 중에서 겹치지 않게 골라 나온다. */
var CC_OUT='#6b4a36';
var CC_AI_NAMES=['민트','코코','두부'];
function ccFigure(profileId){
  return BangProfile.figureHtml(profileId);
}
function ccBow(cls){
  return '<svg '+(cls?'class="'+cls+'" ':'')+'viewBox="0 0 40 34" aria-hidden="true">'+
    '<path d="M19 17L5 7q-3.5-2.5-3.5 3v12q0 5.5 3.5 3z" fill="#ff8fab" stroke="'+CC_OUT+'" stroke-width="2.6" stroke-linejoin="round"/>'+
    '<path d="M21 17l14-10q3.5-2.5 3.5 3v12q0 5.5-3.5 3z" fill="#ff8fab" stroke="'+CC_OUT+'" stroke-width="2.6" stroke-linejoin="round"/>'+
    '<path d="M16 22l-3 9 6-3M24 22l3 9-6-3" fill="#f279a9" stroke="'+CC_OUT+'" stroke-width="2.4" stroke-linejoin="round"/>'+
    '<circle cx="20" cy="17" r="5" fill="#ffd9e8" stroke="'+CC_OUT+'" stroke-width="2.6"/></svg>';
}
function ccPaw(){
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#ffffff" opacity=".95">'+
    '<ellipse cx="32" cy="42" rx="13" ry="10.5"/>'+
    '<ellipse cx="14" cy="30" rx="5.5" ry="7.5" transform="rotate(-18 14 30)"/>'+
    '<ellipse cx="25" cy="21" rx="5.8" ry="8" transform="rotate(-6 25 21)"/>'+
    '<ellipse cx="39" cy="21" rx="5.8" ry="8" transform="rotate(6 39 21)"/>'+
    '<ellipse cx="50" cy="30" rx="5.5" ry="7.5" transform="rotate(18 50 30)"/></g></svg>';
}
/* 동숲 인벤토리 아이콘 느낌의 이미지 파일 (투명 배경 webp) */
var CC_ITEMS=['사과','오렌지','배','복숭아','체리','나뭇잎','별조각','화석','물고기','나비','벌집','조개'];
var CC_ICON_FILES=['apple','orange','pear','peach','cherry','leaf','star','fossil','fish','butterfly','hive','shell'];
function ccIcon(i){
  return '<img class="cc-icon-img" src="icons/'+CC_ICON_FILES[i]+'.webp" alt="" draggable="false" loading="lazy" decoding="async">';
}
function ccDeco(kind){
  if(kind===0) return '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#ffb3c1" stroke="'+CC_OUT+'" stroke-width="2"><circle cx="20" cy="10" r="6.5"/><circle cx="29" cy="17" r="6.5"/><circle cx="25.5" cy="27" r="6.5"/><circle cx="14.5" cy="27" r="6.5"/><circle cx="11" cy="17" r="6.5"/></g><circle cx="20" cy="19" r="5" fill="#ffd93d" stroke="'+CC_OUT+'" stroke-width="2"/></svg>';
  if(kind===1) return '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#5d9c59" stroke-width="3" stroke-linecap="round"><path d="M20 36C20 26 18 16 12 8"/><path d="M20 36c0-11 1-20 2-28"/><path d="M20 36c1-10 4-19 10-26"/></g></svg>';
  if(kind===2) return '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#8fce82" stroke="'+CC_OUT+'" stroke-width="2"><circle cx="14" cy="15" r="7"/><circle cx="26" cy="15" r="7"/><circle cx="20" cy="25" r="7"/></g><path d="M20 30q1 5-3 8" fill="none" stroke="#5d9c59" stroke-width="3" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 32C8 16 20 7 34 7c0 15-9 26-24 26z" fill="#a9dc9f" stroke="'+CC_OUT+'" stroke-width="2" stroke-linejoin="round"/><path d="M11 30C17 21 24 14 32 9" fill="none" stroke="#5d9c59" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
var ccGameId=0, cc=null;
var CC_RIMS=[['#ffb3c1','#e56b9c'],['#a9dc9f','#6fae5f'],['#ffd93d','#d9a91f'],['#a8d8f0','#6aa8cc']];
function ccReduced(){ return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

(function buildCcSetup(){
  CC_ICON_FILES.forEach(function(f){ var im=new Image(); im.src='icons/'+f+'.webp'; });
  var mine=BangProfile.get();
  var preview=BangProfile.assign(3);
  var art=$('ccSetupArt');
  art.innerHTML=
    '<span class="deco" style="right:5%;top:6%;width:52px">'+ccIcon(6)+'</span>'+
    '<span class="deco" style="left:4%;top:10%;width:30px">'+ccDeco(0)+'</span>'+
    '<span class="deco" style="left:47%;top:4%;width:24px">'+ccDeco(0)+'</span>'+
    '<span class="deco" style="right:22%;bottom:6%;width:26px">'+ccDeco(1)+'</span>'+
    '<span class="deco" style="left:30%;bottom:4%;width:24px">'+ccDeco(2)+'</span>'+
    '<span class="fig" style="left:9%">'+ccFigure(preview[1])+'</span>'+
    '<span class="fig" style="left:40%;width:84px;z-index:2">'+ccFigure(preview[0])+'</span>'+
    '<span class="fig" style="right:9%">'+ccFigure(preview[2])+'</span>';
  /* 내 말은 로비에서 고른 프로필을 그대로 쓴다 */
  $('ccCharPick').innerHTML=
    '<span class="cc-myfig">'+ccFigure(mine.id)+'</span>'+
    '<span class="cc-myname"><b>'+esc(mine.nickname)+'</b>'+
    '<small>로비에서 고른 프로필이 내 말이야</small></span>';
})();
wireSeg('ccModeSeg',function(v){
  $('ccDiffField').hidden=v!=='solo';
  $('ccCharField').hidden=v!=='solo';
  $('ccCountLabel').textContent=v==='solo'?'인원 (나 포함)':v==='online'?'최대 인원':'인원';
  $('ccStartBtn').hidden=v==='online';
  $('ccRoom').hidden=v!=='online';
});
wireSeg('ccCountSeg',function(){ if(window.ccSession) ccSession.syncSettings(); });
wireSeg('ccDiffSeg',function(){});

function ccLanding(pIdx){
  var me=cc.players[pIdx], step=1, jumped=[];
  while(step<24){
    var pos=(me.pos+step)%24;
    var occ=-1;
    cc.players.forEach(function(p,i){ if(i!==pIdx&&p.pos===pos) occ=i; });
    if(occ===-1) return {pos:pos,jumped:jumped};
    jumped.push(occ); step++;
  }
  return {pos:me.pos,jumped:jumped};
}
function ccStart(){
  if(segVal('ccModeSeg')==='online'){
    if(window.ccSession&&ccSession.isActive()) ccSession.rematch();
    return;
  }
  ccGameId++;
  var mode=segVal('ccModeSeg'), count=+segVal('ccCountSeg'), diff=+segVal('ccDiffSeg');
  var mine=BangProfile.get();
  var ids=BangProfile.assign(count);
  var spacing=Math.floor(24/count);
  var players=[];
  for(var i=0;i<count;i++){
    players.push({
      profileId:ids[i],
      name:i===0?mine.nickname:(mode==='solo'?CC_AI_NAMES[i-1]:'플레이어 '+(i+1)),
      isAI:mode==='solo'&&i>0, pos:i*spacing, ribbons:1, mem:{}
    });
  }
  var path=[];
  for(var k=0;k<12;k++){ path.push(k); path.push(k); }
  shuffle(path);
  var center=shuffle([0,1,2,3,4,5,6,7,8,9,10,11]);
  cc={mode:mode,count:count,diff:diff,players:players,path:path,center:center,
      turn:0,busy:false,over:false,upIdx:-1,lastTurn:-1};
  $('ccSetup').hidden=true; $('ccGame').hidden=false;
  window.scrollTo(0,0);
  ccRenderBoard();
  ccMsg('<b>'+esc(players[0].name)+'</b>부터 시작해. 가운데 타일을 뒤집어서 앞 칸 그림을 맞혀봐.');
  ccRender();
}
function ccPosXY(pos,radius){
  var ang=(pos/24)*Math.PI*2-Math.PI/2;
  return [50+radius*Math.cos(ang),50+radius*Math.sin(ang)];
}
function ccRenderBoard(){
  var board=$('ccBoard');
  board.querySelectorAll('.cc-path,.cc-pawn,.cc-deco,.cc-fly,.cc-spark').forEach(function(el){ el.remove(); });
  var i, d, ang;
  for(i=0;i<12;i++){
    ang=((i+0.5)/12)*Math.PI*2-Math.PI/2;
    d=document.createElement('div');
    d.className='cc-deco'; d.setAttribute('aria-hidden','true');
    d.innerHTML=ccDeco(i%3);
    d.style.width='4.6%';
    d.style.left=(50+35.4*Math.cos(ang))+'%';
    d.style.top=(50+35.4*Math.sin(ang))+'%';
    board.appendChild(d);
  }
  for(i=0;i<8;i++){
    ang=((i+0.5)/8)*Math.PI*2-Math.PI/2;
    d=document.createElement('div');
    d.className='cc-deco'; d.setAttribute('aria-hidden','true');
    d.innerHTML=ccDeco(i%2?3:0);
    d.style.width='4%';
    d.style.left=(50+47.8*Math.cos(ang))+'%';
    d.style.top=(50+47.8*Math.sin(ang))+'%';
    board.appendChild(d);
  }
  cc.path.forEach(function(item,idx){
    var xy=ccPosXY(idx,43);
    var t=document.createElement('div');
    t.className='cc-path'; t.id='ccPath'+idx;
    t.innerHTML=ccIcon(item);
    t.setAttribute('aria-label',CC_ITEMS[item]+' 칸');
    t.style.setProperty('--rim',CC_RIMS[idx%4][0]);
    t.style.setProperty('--rim-d',CC_RIMS[idx%4][1]);
    t.style.left=xy[0]+'%'; t.style.top=xy[1]+'%';
    board.appendChild(t);
  });
  cc.players.forEach(function(p,idx){
    var pawn=document.createElement('div');
    pawn.className='cc-pawn'; pawn.id='ccPawn'+idx;
    pawn.innerHTML='<div class="fig-wrap">'+ccFigure(p.profileId)+'</div>'+
      '<span class="rib-badge" id="ccRib'+idx+'"></span>';
    board.appendChild(pawn);
  });
  var center=$('ccCenter'); center.innerHTML='';
  /* 가운데 타일은 매 판 조금씩 흩어져 놓인다 (격자 칸 안에서 위치·기울기 무작위) */
  var spots=[];
  for(var r=0;r<3;r++) for(var c=0;c<4;c++) spots.push([c,r]);
  shuffle(spots);
  cc.center.forEach(function(item,idx){
    var b=document.createElement('button');
    b.type='button'; b.className='cc-oct'; b.id='ccOct'+idx;
    var col=spots[idx][0],row=spots[idx][1];
    var jx=(Math.random()*2-1)*3.4, jy=(Math.random()*2-1)*4.2;
    var rot=Math.round((Math.random()*2-1)*14);
    b.style.left=(15.5+col*23+jx)+'%';
    b.style.top=(17+row*33+jy)+'%';
    b.style.setProperty('--rot',rot+'deg');
    b.innerHTML='<span class="inner"><span class="face front">'+ccPaw()+'</span>'+
      '<span class="face back"></span></span>';
    b.setAttribute('aria-label','기억력 타일 '+(idx+1));
    b.addEventListener('click',function(){ ccFlip(idx); });
    center.appendChild(b);
  });
}
function ccMsg(html){ $('ccMsg').innerHTML=html; }
function ccRibbonsHtml(n){
  if(n<=0) return '<span class="rib"><span class="none">'+ccBow()+'</span>×0</span>';
  var s='<span class="rib">';
  for(var i=0;i<n;i++) s+=ccBow();
  return s+'</span>';
}
function ccRender(){
  var box=$('ccPlayers'); box.innerHTML='';
  var turnChanged=cc.lastTurn!==cc.turn;
  cc.players.forEach(function(p,i){
    var d=document.createElement('div');
    d.className='cc-pcard'+(i===cc.turn&&!cc.over?' active':'')+
      (i===cc.turn&&turnChanged&&!cc.over?' turn-pop':'');
    d.innerHTML='<span class="fig">'+ccFigure(p.profileId)+'</span>'+
      '<span class="who"><span class="nm">'+esc(p.name)+'</span>'+
      '<span class="sub2">'+(cc.mode==='online'?(i===cc.you?'나':'온라인'):(p.isAI?'AI':(cc.mode==='solo'?'나':'플레이어')))+' · '+ccRibbonsHtml(p.ribbons)+'</span></span>';
    box.appendChild(d);
    var xy=ccPosXY(p.pos,43);
    var pawn=$('ccPawn'+i);
    if(pawn){
      pawn.style.left=xy[0]+'%';
      pawn.style.top=xy[1]+'%';
      pawn.style.zIndex=i===cc.turn?7:6;
    }
    var badge=$('ccRib'+i);
    if(badge) badge.innerHTML=ccBow()+'×'+p.ribbons;
  });
  cc.lastTurn=cc.turn;
  document.querySelectorAll('.cc-path').forEach(function(el){ el.classList.remove('landing','here'); });
  var cur=cc.players[cc.turn];
  var hereEl=$('ccPath'+cur.pos);
  if(hereEl) hereEl.classList.add('here');
  if(!cc.over){
    var land=ccLanding(cc.turn);
    var el=$('ccPath'+land.pos);
    if(el) el.classList.add('landing');
    var item=cc.path[land.pos];
    var jumpTxt=land.jumped.length
      ? '<span class="jump">'+land.jumped.map(function(j){ return esc(cc.players[j].name); }).join(', ')+'을(를) 뛰어넘으면 리본을 뺏어!</span>'
      : '';
    $('ccTarget').innerHTML='<span class="fig">'+ccFigure(cur.profileId)+'</span>'+
      '<div class="txt"><b>'+esc(cur.name)+'</b>'+(cur.isAI&&cc.mode!=='online'?' (AI)':'')+' 차례'+jumpTxt+'</div>'+
      '<div class="find"><span class="pic">'+ccIcon(item)+'</span>'+
      '<span><span class="fl">찾을 그림</span><br><span class="fn">'+CC_ITEMS[item]+'</span></span></div>';
  }
  cc.center.forEach(function(item,i){
    var b=$('ccOct'+i); if(!b) return;
    b.disabled=cc.busy||cc.over||cur.isAI;
  });
}
function ccSparkle(pos){
  if(ccReduced()) return;
  var board=$('ccBoard'), size=board.clientWidth;
  var xy=ccPosXY(pos,43);
  var colors=['#ff9ec4','#ffd93d','#7fb069','#7ec8e3','#ffb84d'];
  for(var i=0;i<9;i++){
    var s=document.createElement('span');
    s.className='cc-spark';
    s.style.background=colors[i%colors.length];
    s.style.left=xy[0]+'%'; s.style.top=xy[1]+'%';
    board.appendChild(s);
    var a=(i/9)*Math.PI*2, dist=size*0.075*(0.7+Math.random()*0.6);
    var dx=Math.cos(a)*dist, dy=Math.sin(a)*dist-size*0.02;
    var anim=s.animate([
      {transform:'translate(-50%,-50%) scale(1)',opacity:1},
      {transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.3)',opacity:0}
    ],{duration:560,easing:'cubic-bezier(.2,.8,.4,1)'});
    (function(el,an){ an.onfinish=function(){ el.remove(); }; })(s,anim);
  }
}
function ccFlyRibbons(fromPos,toPos,n){
  if(ccReduced()||n<=0) return;
  var board=$('ccBoard'), size=board.clientWidth;
  var a=ccPosXY(fromPos,43), b=ccPosXY(toPos,43);
  var x1=a[0]/100*size, y1=a[1]/100*size-size*0.07;
  var x2=b[0]/100*size, y2=b[1]/100*size-size*0.07;
  for(var i=0;i<Math.min(n,3);i++){
    var f=document.createElement('span');
    f.className='cc-fly';
    f.innerHTML=ccBow();
    f.style.width='30px'; f.style.left='0'; f.style.top='0';
    board.appendChild(f);
    var mx=(x1+x2)/2, my=Math.min(y1,y2)-size*0.13;
    var anim=f.animate([
      {transform:'translate('+(x1-15)+'px,'+(y1-13)+'px) scale(.6) rotate(-14deg)',opacity:0},
      {transform:'translate('+(mx-15)+'px,'+(my-13)+'px) scale(1.1) rotate(10deg)',opacity:1,offset:.55},
      {transform:'translate('+(x2-15)+'px,'+(y2-13)+'px) scale(.85) rotate(0deg)',opacity:1}
    ],{duration:640,delay:i*130,easing:'cubic-bezier(.3,.7,.4,1)',fill:'backwards'});
    (function(el,an){ an.onfinish=function(){ el.remove(); }; })(f,anim);
  }
}
function ccRecord(item,idx){
  var probs=[0.4,0.75,1];
  cc.players.forEach(function(p){
    if(p.isAI&&Math.random()<probs[cc.diff]) p.mem[idx]=item;
  });
}
function ccFlip(idx){
  if(!cc||cc.busy||cc.over) return;
  if(cc.mode==='online'){
    if(cc.turn!==cc.you) return;
    cc.busy=true; ccRender();
    ccSession.act({t:'flip',idx:idx});
    return;
  }
  var cur=cc.players[cc.turn];
  cc.busy=true;
  var item=cc.center[idx];
  ccRecord(item,idx);
  var land=ccLanding(cc.turn);
  var target=cc.path[land.pos];
  var btn=$('ccOct'+idx);
  btn.querySelector('.back').innerHTML=ccIcon(item);
  btn.classList.add('up');
  if(window.BangSnd) BangSnd.play('flip');
  btn.setAttribute('aria-label',CC_ITEMS[item]+' 타일');
  var gid=ccGameId;
  ccRender();
  if(item===target){
    setTimeout(function(){
      if(gid!==ccGameId) return;
      btn.classList.add('good');
      if(window.BangSnd) BangSnd.play('jingle');
    },400);
    setTimeout(function(){
      if(gid!==ccGameId) return;
      btn.classList.remove('up','good');
      btn.setAttribute('aria-label','기억력 타일 '+(idx+1));
      var fromPos=cur.pos;
      cur.pos=land.pos;
      var stole=0, stoleNames=[], victims=[];
      land.jumped.forEach(function(j){
        if(cc.players[j].ribbons>0){
          stole+=cc.players[j].ribbons;
          stoleNames.push(cc.players[j].name);
          victims.push({idx:j,pos:cc.players[j].pos,n:cc.players[j].ribbons});
          cc.players[j].ribbons=0;
        }
      });
      cur.ribbons+=stole;
      var pawn=$('ccPawn'+cc.turn);
      if(pawn&&fromPos!==land.pos){
        pawn.classList.remove('hopping');
        void pawn.offsetWidth;
        pawn.classList.add('hopping');
        setTimeout(function(){ pawn.classList.remove('hopping'); },600);
      }
      ccRender();
      ccSparkle(land.pos);
      victims.forEach(function(v){
        var vp=$('ccPawn'+v.idx);
        if(vp){
          vp.classList.remove('wiggle'); void vp.offsetWidth; vp.classList.add('wiggle');
          setTimeout(function(){ vp.classList.remove('wiggle'); },550);
        }
        ccFlyRibbons(v.pos,land.pos,v.n);
      });
      ccMsg('<b>'+esc(cur.name)+'</b> 정답! '+CC_ITEMS[item]+' 칸으로 폴짝 전진했어.'+
        (stole>0?' '+esc(stoleNames.join(', '))+'의 리본 '+stole+'개를 뺏었어! '+ccBow('bow-inline'):'')+
        ' 한 번 더 뒤집어.');
    },760);
    setTimeout(function(){
      if(gid!==ccGameId) return;
      cc.busy=false;
      if(cur.ribbons>=cc.count){
        cc.over=true; ccRender();
        ccMsg('<b>'+esc(cur.name)+'</b> 승리! 리본을 전부 모았어 '+ccBow('bow-inline'));
        ccShowWin(cur);
        return;
      }
      ccRender();
      if(cur.isAI) ccAiTurn();
    },1220);
  }else{
    setTimeout(function(){
      if(gid!==ccGameId) return;
      btn.classList.add('bad');
      if(window.BangSnd) BangSnd.play('thud');
      ccMsg('<b>'+esc(cur.name)+'</b>는 '+CC_ITEMS[item]+' 타일을 뒤집었어. 앞 칸은 '+
        CC_ITEMS[target]+'이라서 차례가 넘어가.');
    },400);
    setTimeout(function(){
      if(gid!==ccGameId) return;
      btn.classList.remove('up','bad');
      btn.setAttribute('aria-label','기억력 타일 '+(idx+1));
    },1080);
    setTimeout(function(){
      if(gid!==ccGameId) return;
      cc.turn=(cc.turn+1)%cc.count;
      cc.busy=false;
      ccRender();
      if(cc.players[cc.turn].isAI) ccAiTurn();
    },1420);
  }
}
function ccShowWin(cur){
  if(window.BangSnd) BangSnd.play('win');
  var colors=['#ff9ec4','#ffd93d','#7fb069','#7ec8e3','#ffb84d','#c3a6e8'];
  var confetti='';
  if(!ccReduced()){
    for(var i=0;i<26;i++){
      var sz=6+Math.round(Math.random()*6);
      confetti+='<span class="cc-confetti" style="left:'+(Math.random()*96)+'%;width:'+sz+'px;height:'+(sz+3)+'px;'+
        'background:'+colors[i%colors.length]+';border-radius:'+(i%3===0?'50%':'2px')+';'+
        'animation-duration:'+(1.7+Math.random()*1.1)+'s;animation-delay:'+(Math.random()*0.6)+'s"></span>';
    }
  }
  showOverlay('<div class="cc-win">'+confetti+
    '<div class="win-fig">'+ccFigure(cur.profileId)+'</div>'+
    '<h3>'+esc(cur.name)+' 승리!</h3><p>리본 '+cur.ribbons+'개를 전부 모았어.</p>'+
    '<div class="row-btns"><button class="primary" id="ccWinAgain">한 판 더</button>'+
    '<button id="ccWinHub">보드방앗간으로</button></div></div>');
  $('ccWinAgain').addEventListener('click',function(){ hideOverlay(); ccStart(); });
  $('ccWinHub').addEventListener('click',function(){ ccGoHub(); });
}
function ccAiTurn(){
  if(!cc||cc.over) return;
  var gid=ccGameId, cur=cc.players[cc.turn];
  if(!cur.isAI) return;
  var forget=[0.25,0.1,0][cc.diff];
  Object.keys(cur.mem).forEach(function(k){ if(Math.random()<forget) delete cur.mem[k]; });
  setTimeout(function(){
    if(gid!==ccGameId||!cc||cc.over||cc.players[cc.turn]!==cur) return;
    var land=ccLanding(cc.turn), target=cc.path[land.pos];
    var known=-1;
    Object.keys(cur.mem).forEach(function(k){ if(cur.mem[k]===target) known=+k; });
    var recall=[0.35,0.7,0.95][cc.diff];
    var pick;
    if(known>=0&&Math.random()<recall) pick=known;
    else{
      var cands=[];
      for(var i=0;i<12;i++){
        if(cc.diff===0||cur.mem[i]===undefined||cur.mem[i]===target) cands.push(i);
      }
      if(!cands.length) cands=[0,1,2,3,4,5,6,7,8,9,10,11];
      pick=cands[Math.floor(Math.random()*cands.length)];
    }
    ccFlip(pick);
  },850);
}
function ccInGame(){ return !!(cc&&!$('ccGame').hidden&&!cc.over); }
function ccGoHub(){ if(window.ccSession&&ccSession.isActive()) ccSession.leave(); ccGameId++; hideOverlay(); showView('hub'); }
function ccConfirm(title,body,okLabel,onOk){
  var fig=cc&&cc.players[cc.turn]?ccFigure(cc.players[cc.turn].profileId):ccFigure(BangProfile.get().id);
  showOverlay('<div class="cc-confirm"><div class="cc-confirm-fig">'+fig+'</div>'+
    '<h3>'+title+'</h3><p>'+sentenceBreaks(body)+'</p>'+
    '<div class="row-btns"><button id="ccConfirmCancel">계속 하기</button>'+
    '<button class="primary" id="ccConfirmOk">'+okLabel+'</button></div></div>');
  $('ccConfirmCancel').addEventListener('click',hideOverlay);
  $('ccConfirmOk').addEventListener('click',function(){ hideOverlay(); onOk(); });
}
$('ccStartBtn').addEventListener('click',ccStart);
$('ccRestartBtn').addEventListener('click',function(){
  if(ccInGame()) ccConfirm('다시 시작할까?','지금 판은 사라지고 처음부터 다시 시작해.','다시 시작',function(){ ccStart(); });
  else ccStart();
});
$('ccToSetupBtn').addEventListener('click',function(){
  var go=function(){ if(window.ccSession&&ccSession.isActive()) ccSession.leave(); ccGameId++; $('ccGame').hidden=true; $('ccSetup').hidden=false; window.scrollTo(0,0); };
  if(ccInGame()) ccConfirm('설정으로 갈까?','지금 판은 사라져. 인원과 난이도를 다시 고를 수 있어.','설정으로',go);
  else go();
});
$('ccHubBtn').addEventListener('click',function(){
  if(ccInGame()) ccConfirm('보드방앗간으로 갈까?','지금 판은 사라져. 다른 게임을 골라서 할 수 있어.','나가기',ccGoHub);
  else ccGoHub();
});
$('ccBackBtn').addEventListener('click',function(){
  if(ccInGame()) ccConfirm('보드방앗간으로 갈까?','지금 판은 사라져. 다른 게임을 골라서 할 수 있어.','나가기',ccGoHub);
  else ccGoHub();
});
showView('chacha');

/* ================= 온라인 멀티 ================= */
var ccOnlineBoardKey='', ccOnlineOverShown=false;
function ccOnlineView(view){
  var st=view.state; if(!st) return;
  $('ccSetup').hidden=true; $('ccGame').hidden=false;
  cc={mode:'online',count:st.players.length,diff:1,you:view.you,
      players:st.players.map(function(p,i){
        return {profileId:p.profileId,name:p.name,isAI:i!==view.you,
                pos:p.pos,ribbons:p.ribbons,mem:{}};
      }),
      path:st.path,
      center:[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){
        return st.up&&st.up.idx===i?st.up.item:-1;
      }),
      turn:st.turn,busy:st.phase==='flip',over:st.over,upIdx:st.up?st.up.idx:-1,
      lastTurn:-1};
  var boardKey=st.path.join(',')+':'+st.players.map(function(p){ return p.profileId; }).join(',');
  if(boardKey!==ccOnlineBoardKey){
    ccOnlineBoardKey=boardKey;
    ccRenderBoard();
  }
  /* 뒤집힌 타일 표시 / 원복 */
  for(var i=0;i<12;i++){
    var btn=$('ccOct'+i); if(!btn) continue;
    if(st.up&&st.up.idx===i){
      btn.querySelector('.back').innerHTML=ccIcon(st.up.item);
      btn.classList.add('up',st.up.ok?'good':'bad');
      btn.setAttribute('aria-label',CC_ITEMS[st.up.item]+' 타일');
    }else{
      btn.classList.remove('up','good','bad');
      btn.setAttribute('aria-label','기억력 타일 '+(i+1));
    }
  }
  ccMsg(esc(view.msg));
  ccRender();
  if(st.up&&window.BangSnd) BangSnd.play(st.up.ok?'jingle':'thud');
  if(st.over&&!ccOnlineOverShown){
    ccOnlineOverShown=true;
    ccShowWin(cc.players[st.winner]);
  }
  if(!st.over) ccOnlineOverShown=false;
}
var ccSession=BangMulti.createSession({
  game:'chacha',title:'동숲 차차',min:2,max:4,mount:'ccRoom',
  getOptions:function(){
    return {totalPlayers:+segVal('ccCountSeg'),options:{}};
  },
  onView:ccOnlineView,
  onLeave:function(){
    ccGameId++; hideOverlay();
    $('ccGame').hidden=true; $('ccSetup').hidden=false; window.scrollTo(0,0);
  }
});
window.ccSession=ccSession;
