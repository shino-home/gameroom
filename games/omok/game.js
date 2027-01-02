/* ================= 오목 ================= */
var om=null;
var OM_DIRS=[[1,0],[0,1],[1,1],[1,-1]];
function omIn(x,y){ return x>=0&&x<15&&y>=0&&y<15; }
function omWinLine(board,x,y,color){
  for(var d=0;d<4;d++){
    var dx=OM_DIRS[d][0],dy=OM_DIRS[d][1],line=[[x,y]];
    var nx=x+dx,ny=y+dy;
    while(omIn(nx,ny)&&board[ny][nx]===color){ line.push([nx,ny]); nx+=dx; ny+=dy; }
    nx=x-dx; ny=y-dy;
    while(omIn(nx,ny)&&board[ny][nx]===color){ line.push([nx,ny]); nx-=dx; ny-=dy; }
    if(line.length>=5) return line;
  }
  return null;
}
function omLineScore(board,x,y,color){
  // score of placing `color` at empty (x,y)
  var total=0;
  OM_DIRS.forEach(function(dir){
    var dx=dir[0],dy=dir[1],count=1,open=0,gap=0;
    [1,-1].forEach(function(s){
      var nx=x+dx*s,ny=y+dy*s,skipped=false;
      while(omIn(nx,ny)){
        var v=board[ny][nx];
        if(v===color){ count++; }
        else if(v===0){
          if(!skipped&&omIn(nx+dx*s,ny+dy*s)&&board[ny+dy*s][nx+dx*s]===color){
            skipped=true; gap++;
          }else{ open++; break; }
        }else break;
        nx+=dx*s; ny+=dy*s;
      }
    });
    var eff=count-(gap?0.4:0);
    if(eff>=5) total+=1000000; /* gap five (X_XXX) is not a win */
    else if(eff>=4) total+=open===2?120000:open===1?14000:0;
    else if(eff>=3) total+=open===2?6000:open===1?650:0;
    else if(eff>=2) total+=open===2?320:open===1?45:0;
    else total+=open===2?14:3;
  });
  // center preference
  total+=Math.max(0,7-Math.abs(x-7)-Math.abs(y-7))*0.6;
  return total;
}
function omAiMove(){
  var board=om.board, ai=om.aiColor, human=3-ai;
  var candidates=[];
  for(var y=0;y<15;y++)for(var x=0;x<15;x++){
    if(board[y][x]!==0) continue;
    var near=false;
    for(var dy=-2;dy<=2&&!near;dy++)for(var dx=-2;dx<=2;dx++){
      if(omIn(x+dx,y+dy)&&board[y+dy][x+dx]!==0){ near=true; break; }
    }
    if(!near&&om.moves>0) continue;
    var atk=omLineScore(board,x,y,ai);
    var def=omLineScore(board,x,y,human);
    var v=atk+(om.diff===2?def*0.92:def*0.82)+ngNoise(om.diff,900);
    if(om.diff===0&&Math.random()<0.18) v+=Math.random()*8000;
    candidates.push({x:x,y:y,v:v});
  }
  if(!candidates.length) return {x:7,y:7};
  candidates.sort(function(a,b){ return b.v-a.v; });
  if(om.diff===0&&candidates.length>6&&Math.random()<0.35){
    return candidates[Math.floor(Math.random()*Math.min(8,candidates.length))];
  }
  return candidates[0];
}
var OM_DIFF_NAMES=['쉬움','보통','어려움'];
function omCoord(x,y){ return 'ABCDEFGHJKLMNOP'[x]+(15-y); }
function omMiniStones(n,color,cls,profileId){
  var s='';
  for(var i=0;i<n;i++){
    s+='<span class="om-mini-stone '+color+(cls?' '+cls:'')+'">'+
      (profileId?BangProfile.avatarHtml(profileId):'')+'</span>';
  }
  return s;
}
/* 돌 얼굴: 내 돌은 내 프로필, 상대 돌은 다른 프로필. 흑백은 테두리 색으로 구분 */
function omProfileFor(color){
  if(om&&om.profiles) return om.profiles[color];
  var ids=BangProfile.assign(2);
  return color===1?ids[0]:ids[1];
}
function omSetupArt(){
  var lines='',stones='';
  for(var i=0;i<9;i++){
    var v=34+i*31.5;
    lines+='<path d="M'+v+' 22v252M34 '+(22+i*31.5)+'h252" stroke="rgba(74,45,16,.65)" stroke-width="1.6"/>';
  }
  var ids=BangProfile.assign(2);
  [[4,4,1],[5,4,2],[5,5,1],[6,5,2],[6,6,1],
   [3,5,2],[7,6,1],[4,6,2]].forEach(function(st,si){
    var cx=34+st[0]*31.5,cy=22+st[1]*31.5;
    var black=st[2]===1;
    /* 실제 돌과 같은 얼굴 파일: 원 지름 26에 그대로 맞춘다 */
    stones+='<circle cx="'+cx+'" cy="'+(cy+2)+'" r="14" fill="rgba(40,24,8,.30)"/>'+
      '<clipPath id="omClip'+si+'"><circle cx="'+cx+'" cy="'+cy+'" r="13"/></clipPath>'+
      '<circle cx="'+cx+'" cy="'+cy+'" r="14" fill="'+(black?'#2b2b2b':'#fffdf6')+'"/>'+
      '<image href="'+BangProfile.faceImgUrl(ids[st[2]-1])+'" x="'+(cx-13)+'" y="'+(cy-13)+
        '" width="26" height="26" clip-path="url(#omClip'+si+')"/>'+
      '<circle cx="'+cx+'" cy="'+cy+'" r="13.4" fill="none" stroke="'+
        (black?'#0a0a0a':'#ffffff')+'" stroke-width="2.6"/>';
  });
  return '<div class="om-setup-art"><svg viewBox="0 0 320 296" role="img" aria-label="원목 바둑판과 캐릭터 얼굴 돌">'+
    '<rect x="8" y="4" width="304" height="288" rx="16" fill="#e9c07c" stroke="#8a5a2b" stroke-width="2"/>'+
    '<rect x="18" y="13" width="284" height="270" rx="11" fill="none" stroke="rgba(122,78,36,.35)" stroke-width="2"/>'+
    lines+stones+
    '<circle cx="34" cy="22" r="3.4" fill="rgba(74,45,16,.85)"/><circle cx="286" cy="22" r="3.4" fill="rgba(74,45,16,.85)"/>'+
    '<circle cx="34" cy="274" r="3.4" fill="rgba(74,45,16,.85)"/><circle cx="286" cy="274" r="3.4" fill="rgba(74,45,16,.85)"/>'+
    '</svg><div class="om-setup-cap">五目 · 오목<small>고급 원목 바둑판에서 다섯 돌을 먼저 이어라</small></div></div>';
}
function omRulesHtml(){
  function row(ric,txt){
    return '<li class="om-rule"><span class="ric">'+ric+'</span><span>'+txt+'</span></li>';
  }
  return row(omMiniStones(1,'black')+omMiniStones(1,'white'),
      '<b>흑이 먼저</b> 두고 번갈아 돌을 놓아. 가로·세로·대각선으로 <b>다섯 개</b>를 먼저 이으면 승리.')+
    row(omMiniStones(5,'black','win'),
      '금수(쌍삼 등) 없는 <b>자유룰</b>이야. 여섯 개 이상 이어도 승리로 쳐.')+
    row(omMiniStones(4,'white')+'<span style="font-weight:900;color:var(--om-red)">!</span>',
      '상대가 <b>네 개</b>를 이으면 막아야 해. 양쪽이 열린 삼을 만들면 다음 수에 이길 수 있어.')+
    row(omMiniStones(1,'black','last'),
      '붉은 고리가 <b>마지막 착수</b>야. 판 위 좌표(A~P, 15~1)로 위치를 확인할 수 있어.')+
    row('<span style="font-family:\'Noto Serif KR\',serif;font-weight:800;font-size:17px">무르기</span>',
      'AI 대결에서는 <b>내 수와 AI 수</b>를 함께 취소해. 승부가 난 뒤에도 되돌릴 수 있어.');
}
var omAudio=null;
function omSound(kind){
  if(!om||(window.BangSnd&&!BangSnd.on)) return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    omAudio=omAudio||new AC();
    if(omAudio.state==='suspended') omAudio.resume();
    var t=omAudio.currentTime;
    function tok(at,f0,f1,vol,dur){
      var o=omAudio.createOscillator(),g=omAudio.createGain();
      o.type='sine';
      o.frequency.setValueAtTime(f0,at);
      o.frequency.exponentialRampToValueAtTime(f1,at+dur);
      g.gain.setValueAtTime(vol,at);
      g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
      o.connect(g); g.connect(omAudio.destination);
      o.start(at); o.stop(at+dur+0.02);
    }
    if(kind==='win'){ tok(t,420,210,0.16,0.14); tok(t+0.13,560,280,0.16,0.18);
      if(window.BangSnd) setTimeout(function(){ BangSnd.play('jingle'); },180); }
    else if(kind==='undo'){ tok(t,240,420,0.10,0.10); }
    else tok(t,380,150,0.20,0.09);
  }catch(e){}
}
NG.omok={
  name:'오목',desc:'15×15 바둑판에 돌 다섯 개를 먼저 이으면 승리.',
  players:'2명',min:2,max:2,time:'한 판 10분',genreLabel:'전략',genres:'전략',art:'a-omok',
  setup:[
    {key:'mode',label:'플레이 방식',def:'solo',options:[
      ['solo','싱글']]},
    {key:'first',label:'선공 (싱글)',def:'me',options:[
      ['me','내가 흑','먼저 둬'],['ai','AI가 흑','나중에 둬']]},
    ngDiffField()
  ],
  rules:[
    '흑이 먼저 두고 번갈아 돌을 놓아. 가로·세로·대각선으로 <b>다섯 개</b>를 먼저 이으면 승리.',
    '금수(쌍삼 등) 없는 자유룰이야. 여섯 개 이상 이어도 승리로 쳐.',
    '상대가 네 개를 이으면 막아야 하고, 양쪽이 열린 삼을 만들면 다음 수에 이길 수 있어.'
  ],
  setupArt:omSetupArt,
  rulesHtml:omRulesHtml,
  start:function(opts){
    var board=[];
    for(var y=0;y<15;y++){ board.push(new Array(15).fill(0)); }
    var keepSound=om?om.sound:true;
    var aiColor=opts.mode==='solo'?(opts.first==='me'?2:1):0;
    var myColor=opts.mode==='local'?1:3-aiColor;
    var ids=BangProfile.assign(2);
    var profiles={}; profiles[myColor]=ids[0]; profiles[3-myColor]=ids[1];
    om={mode:opts.mode,diff:+opts.diff,board:board,turn:1,moves:0,over:false,
        history:[],winLine:null,winner:0,justPlaced:null,sound:keepSound,
        profiles:profiles,aiColor:aiColor};
    ngMsg(om.mode==='local'
      ?'<b>흑</b>부터 시작해. 칸을 눌러 돌을 놓아.'
      :(om.aiColor===2?'네가 <b>흑</b>이야. 먼저 둬.':'AI가 <b>흑</b>이야. AI가 먼저 둬.'));
    omRender();
    if(om.mode==='solo'&&om.aiColor===1) ngLater(omAiTurn,650);
  }
};
function omWinnerName(color){
  if(om.mode==='online') return om.names[color-1];
  return om.mode==='local'?(color===1?'흑':'백')
    :(color===om.aiColor?'AI':BangProfile.get().nickname);
}
function omPlace(x,y){
  if(om.over||om.board[y][x]!==0) return false;
  om.board[y][x]=om.turn;
  om.history.push({x:x,y:y,color:om.turn});
  om.moves++;
  om.justPlaced={x:x,y:y};
  var line=omWinLine(om.board,x,y,om.turn);
  if(line){
    om.over=true; om.winLine=line; om.winner=om.turn;
    omRender();
    omSound('win');
    var winnerName=omWinnerName(om.turn);
    ngMsg('<b>'+esc(winnerName)+'</b> 승리! '+omCoord(x,y)+'에 두어 다섯 개를 이었어.');
    ngLog(winnerName+' 승리 ('+om.moves+'수)');
    ngLater(function(){ omResultOverlay(winnerName); },950);
    return true;
  }
  if(om.moves>=225){
    om.over=true; om.winner=0; omRender();
    omSound('stone');
    ngMsg('판이 다 찼어. 무승부야.');
    ngLater(function(){ omResultOverlay(null); },700);
    return true;
  }
  om.turn=3-om.turn;
  omRender();
  omSound('stone');
  return true;
}
function omResultOverlay(winnerName){
  var stones=winnerName?omMiniStones(5,om.winner===1?'black':'white','win',omProfileFor(om.winner))
                       :omMiniStones(2,'black','',omProfileFor(1))+omMiniStones(2,'white','',omProfileFor(2));
  showOverlay('<div class="om-pop om-result"><div class="pop-stones">'+stones+'</div>'+
    '<h3>'+(winnerName?esc(winnerName)+' 승리!':'무승부')+'</h3>'+
    '<p>'+(winnerName?om.moves+'수 만에 다섯 개를 이었어.':'판이 다 찼는데 승부가 안 났어.')+'</p>'+
    '<div class="row-btns"><button class="primary" id="omWinAgain">한 판 더</button>'+
    '<button id="omWinView">판 보기</button>'+
    '<button id="omWinHub">보드방앗간으로</button></div></div>');
  $('omWinAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  $('omWinView').addEventListener('click',hideOverlay);
  $('omWinHub').addEventListener('click',function(){ omLeave(); });
}
function omAiTurn(){
  if(!om||om.over||om.turn!==om.aiColor) return;
  var m=omAiMove();
  omPlace(m.x,m.y);
  if(!om.over) ngMsg('AI가 <b>'+omCoord(m.x,m.y)+'</b>에 뒀어. 네 차례야.');
}
function omPlayerCard(color,cls){
  var name=omWinnerName(color);
  var count=om.history.filter(function(h){ return h.color===color; }).length;
  var last=null;
  for(var i=om.history.length-1;i>=0;i--){
    if(om.history[i].color===color){ last=om.history[i]; break; }
  }
  var active=om.turn===color&&!om.over;
  var pill='';
  if(om.over&&om.winner===color) pill='<span class="om-turn-pill">승리</span>';
  else if(active&&om.mode==='solo'&&color===om.aiColor)
    pill='<span class="om-turn-pill think">생각 중<i>.</i><i>.</i><i>.</i></span>';
  else if(active) pill='<span class="om-turn-pill">'+
    ((om.mode==='solo'||(om.mode==='online'&&color===om.myColor))?'내 차례':'지금 차례')+'</span>';
  return '<div class="om-pcard '+cls+(active?' active':'')+(om.over&&om.winner===color?' winner':'')+'">'+
    '<span class="om-pstone '+(color===1?'black':'white')+'" aria-hidden="true">'+
      BangProfile.avatarHtml(omProfileFor(color))+'</span>'+
    '<span class="who"><span class="nm">'+esc(name)+'</span>'+
    '<span class="sub2"><span class="subtxt">'+(color===1?'흑·선공':'백·후공')+
      (last?' · '+omCoord(last.x,last.y):'')+'</span>'+pill+'</span></span>'+
    '<span class="cnt">'+count+'<small>수</small></span></div>';
}
function omRender(){
  var last=om.history[om.history.length-1];
  var winSet={};
  (om.winLine||[]).forEach(function(p){ winSet[p[0]+','+p[1]]=true; });
  var aiTurn=(om.mode==='solo'&&om.turn===om.aiColor&&!om.over)||
    (om.mode==='online'&&om.turn!==om.myColor&&!om.over);
  var playable=!om.over&&!aiTurn;
  var modeText=om.mode==='online'?'멀티 · '+(om.myColor===1?'내가 흑':'내가 백')
    :om.mode==='local'?'멀티 · 한 기기 번갈아'
    :'싱글 · AI '+OM_DIFF_NAMES[om.diff]+' · '+(om.aiColor===2?'내가 흑':'AI가 흑');
  /* opponent card first in DOM so portrait shows it above the board;
     in local play black is shown first. */
  var topColor=om.mode==='local'?1:om.mode==='online'?3-om.myColor:om.aiColor;
  var bottomColor=3-topColor;
  var html='<div class="om-layout"><div class="om-board-wrap"><div class="om-frame">';
  for(var cx=0;cx<15;cx++){
    var left=(5.4+(89.2/15)*(cx+0.5)).toFixed(2);
    html+='<span class="om-coord" style="left:'+left+'%;top:2.7%">'+'ABCDEFGHJKLMNOP'[cx]+'</span>';
  }
  for(var cy=0;cy<15;cy++){
    var top=(5.4+(89.2/15)*(cy+0.5)).toFixed(2);
    html+='<span class="om-coord" style="left:2.7%;top:'+top+'%">'+(15-cy)+'</span>';
  }
  html+='<div class="om-board '+(om.turn===1?'turn-black':'turn-white')+'" role="grid" aria-label="오목판">';
  for(var y=0;y<15;y++)for(var x=0;x<15;x++){
    var v=om.board[y][x];
    var cls='om-cell'+(x===0?' edge-l':'')+(x===14?' edge-r':'')+(y===0?' edge-t':'')+(y===14?' edge-b':'');
    var inner='';
    if((x===3||x===7||x===11)&&(y===3||y===7||y===11)&&v===0) inner='<span class="om-dot"></span>';
    if(v!==0){
      inner='<span class="om-stone '+(v===1?'black':'white')+
        (last&&last.x===x&&last.y===y?' last':'')+(winSet[x+','+y]?' win':'')+
        (om.justPlaced&&om.justPlaced.x===x&&om.justPlaced.y===y?' new':'')+'">'+
        BangProfile.avatarHtml(omProfileFor(v))+'</span>';
    }else if(playable){
      /* 미리보기 돌도 실제 돌과 같은 얼굴 파일로 */
      var gid=omProfileFor(om.turn);
      inner+='<span class="om-ghost '+(om.turn===1?'black':'white')+
        '" style="background-image:url(\''+BangProfile.faceImgUrl(gid)+'\')"></span>';
    }
    html+='<button type="button" class="'+cls+'" data-om="'+x+','+y+'"'+
      (v!==0||!playable?' disabled':'')+' aria-label="'+
      omCoord(x,y)+(v?(v===1?' 흑돌':' 백돌'):' 빈 칸')+'">'+inner+'</button>';
  }
  html+='</div>';
  if(om.winLine&&om.winLine.length>1){
    var pts=om.winLine.slice().sort(function(a,b){ return (a[0]-b[0])||(a[1]-b[1]); });
    var a=pts[0],b=pts[pts.length-1];
    html+='<svg class="om-winline" viewBox="0 0 15 15" preserveAspectRatio="none" aria-hidden="true">'+
      '<line x1="'+(a[0]+0.5)+'" y1="'+(a[1]+0.5)+'" x2="'+(b[0]+0.5)+'" y2="'+(b[1]+0.5)+'"/></svg>';
  }
  html+='</div></div>';
  html+='<aside class="om-side">'+
    '<div class="om-head"><div class="t">五目 <span>· 오목</span></div>'+
    '<div class="m">'+modeText+'</div></div>'+
    omPlayerCard(topColor,'opp')+
    '<div class="om-msg-slot" id="omMsgSlot"></div>'+
    omPlayerCard(bottomColor,'me')+
    '<div class="om-action-slot" id="omActionSlot"></div>'+
    '<div class="om-foot" id="omFoot">'+
      '<button type="button" data-om-act="restart" aria-label="다시 시작">다시 시작</button>'+
      '<button type="button" data-om-act="setup" aria-label="설정으로">설정으로</button>'+
      '<button type="button" data-om-act="help" aria-label="게임 방법">방법</button>'+

      '<button type="button" data-om-act="leave" aria-label="보드방앗간으로">보드방앗간으로</button>'+
    '</div>'+
    '<div class="om-note">금수 없는 자유룰 · 여섯 개 이상 이어도 승리<br>붉은 고리는 마지막 착수 위치야.</div>'+
    '</aside></div>';
  /* rescue msg/actions before replacing area, then slot them into the side */
  var msgBox=$('ngMsg'),actBox=$('ngActions');
  if(msgBox&&$('ngArea').contains(msgBox)) $('ngGame').insertBefore(msgBox,$('ngArea'));
  if(actBox&&$('ngArea').contains(actBox)&&$('ngLog')) $('ngLog').before(actBox);
  ngArea(html);
  var msgSlot=$('omMsgSlot'),actSlot=$('omActionSlot');
  if(msgSlot&&msgBox) msgSlot.appendChild(msgBox);
  if(actSlot&&actBox) actSlot.appendChild(actBox);
  om.justPlaced=null;
  $('ngArea').querySelectorAll('[data-om]').forEach(function(b){
    b.addEventListener('click',function(){
      if(om.over) return;
      if(om.mode==='solo'&&om.turn===om.aiColor) return;
      var p=b.dataset.om.split(',');
      if(om.mode==='online'){
        if(om.turn!==om.myColor) return;
        ngSession.act({t:'place',x:+p[0],y:+p[1]});
        return;
      }
      if(omPlace(+p[0],+p[1])&&!om.over){
        if(om.mode==='solo'){
          ngMsg('AI가 생각 중이야…');
          ngLater(omAiTurn,480);
        }else{
          ngMsg('<b>'+(om.turn===1?'흑':'백')+'</b> 차례야.');
        }
      }
    });
  });
  $('omFoot').querySelectorAll('[data-om-act]').forEach(function(b){
    b.addEventListener('click',function(){
      var kind=b.getAttribute('data-om-act');
      if(kind==='help') omHelpOverlay();
      else omConfirmDialog(kind);
    });
  });
  var acts=[];
  if(om.over){
    acts.push({label:'한 판 더',cls:'primary',sub:'같은 설정',fn:function(){ ngStartCurrent(); }});
  }
  if(om.mode==='online'&&!om.over){
    var undo=om.undo||{reqBy:0,rejects:0};
    var myTurn=om.turn===om.myColor;
    var myStones=om.history.filter(function(h){ return h.color===om.myColor; }).length;
    var pendingMine=undo.reqBy===om.myColor;
    var pendingOpp=undo.reqBy&&undo.reqBy!==om.myColor;
    var canReq=myTurn&&myStones>0&&!undo.reqBy&&undo.rejects<2;
    acts.push({label:'물러주세요',
      sub:pendingMine?'요청 중…':(undo.rejects>=2&&myTurn?'이 수에선 요청 불가':'내 차례에 요청'),
      disabled:!canReq,
      fn:function(){ ngSession.act({t:'undo-req'}); }});
    acts.push({label:'물러주기',
      sub:pendingOpp?'상대 요청 수락':'요청 오면 눌러',
      disabled:!pendingOpp,
      fn:function(){ ngSession.act({t:'undo-yes'}); }});
    if(pendingOpp){
      acts.push({label:'거절',sub:'요청 거절',
        fn:function(){ ngSession.act({t:'undo-no'}); }});
    }
  }
  if(om.mode!=='online'){
    /* 무르기 버튼은 처음부터 같은 자리에 둔다. 둘 수 없을 땐 눌리지 않게만 한다.
       (버튼이 생겼다 사라지면 아래 화면이 밀린다) */
    acts.push({label:'무르기',
      sub:om.over?'되돌리기':(om.mode==='solo'?'두 수 취소':'한 수 취소'),
      disabled:om.history.length===0,
      fn:function(){
        var n=om.mode==='solo'?Math.min(2,om.history.length):1;
        /* AI has not moved yet: only take back my stone.
           (When the game is over the AI stone is already on the board.) */
        if(om.mode==='solo'&&!om.over&&om.turn===om.aiColor) n=1;
        for(var i=0;i<n;i++){
          var h=om.history.pop();
          om.board[h.y][h.x]=0; om.moves--;
        }
        om.over=false; om.winLine=null; om.winner=0;
        om.turn=om.history.length%2===0?1:2;
        omSound('undo');
        ngMsg('물렀어. '+(om.mode==='local'
          ?'<b>'+(om.turn===1?'흑':'백')+'</b> 차례야.'
          :(om.turn===om.aiColor?'AI 차례야.':'<b>네 차례</b>야.')));
        omRender();
        if(om.mode==='solo'&&om.turn===om.aiColor) ngLater(omAiTurn,650);
      }});
  }
  ngActions(acts);
}
function omToSetup(){
  if(window.ngSession&&ngSession.isActive()) ngSession.leave();
  ngGameId++; ngClearTimers(); hideOverlay();
  $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
}
function omLeave(){
  if(window.ngSession&&ngSession.isActive()) ngSession.leave();
  ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
}
function omConfirmDialog(kind){
  if(!om||om.moves===0||om.over){
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') omToSetup();
    else omLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',leave:'보드방앗간으로 나갈까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기'};
  showOverlay('<div class="om-pop"><div class="pop-stones">'+
    omMiniStones(1,'black','last')+omMiniStones(1,'white')+'</div>'+
    '<h3 class="om-confirm-title">'+titles[kind]+'</h3>'+
    '<p style="text-align:center">진행 중인 대국이 끝나고 지금 판이 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="omConfirmYes">'+labels[kind]+'</button>'+
    '<button id="omConfirmNo">계속하기</button></div></div>');
  $('omConfirmNo').addEventListener('click',hideOverlay);
  $('omConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') omToSetup();
    else omLeave();
  });
}
function omHelpOverlay(){
  showOverlay('<div class="om-pop"><h3>오목 게임 방법</h3>'+
    '<ul style="list-style:none;padding-left:0;text-align:left;margin:8px 0 4px">'+omRulesHtml()+'</ul>'+
    '<div class="row-btns"><button class="primary" id="omHelpClose">닫기</button></div></div>');
  $('omHelpClose').addEventListener('click',hideOverlay);
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('om-mode')) return;
  if(!om||om.over||om.moves===0||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  omConfirmDialog('leave');
},true);


/* ================= 온라인 멀티 ================= */
var omOnlineOverShown=false, omOnlineMoves=-1;
NG.omok.online={
  min:2,max:2,
  getOptions:function(){ return {totalPlayers:2,options:{}}; },
  onView:function(view){
    var st=view.state; if(!st) return;
    var myColor=view.you+1;
    var profiles={};
    profiles[1]=st.players[0].profileId;
    profiles[2]=st.players[1].profileId;
    var last=st.history[st.history.length-1];
    om={mode:'online',diff:1,board:st.board,turn:st.turn,moves:st.history.length,
        over:st.over,history:st.history,winLine:st.winLine,winner:st.winner,
        justPlaced:(last&&st.history.length!==omOnlineMoves)?{x:last.x,y:last.y}:null,
        sound:true,profiles:profiles,aiColor:3-myColor,myColor:myColor,
        undo:st.undo||{reqBy:0,rejects:0},
        names:st.players.map(function(p){ return p.name; })};
    if(last&&st.history.length!==omOnlineMoves&&!st.over) omSound('stone');
    omOnlineMoves=st.history.length;
    ngMsg(esc(view.msg));
    var logBox=$('ngLog');
    if(logBox) logBox.innerHTML=(view.log||[]).map(function(line){
      return '<div>'+esc(line)+'</div>';
    }).join('');
    omRender();
    if(st.over&&!omOnlineOverShown){
      omOnlineOverShown=true;
      if(st.winner) omSound('win');
      setTimeout(function(){
        omResultOverlay(st.winner?omWinnerName(st.winner):null);
      },700);
    }
    if(!st.over) omOnlineOverShown=false;
  }
};

ngOpenGame('omok');
