/* ================= 체스 UI ================= */
var ch=null;
var CH_SVG={
  p:'<circle class="bd" cx="50" cy="29" r="13.5"/>'+
    '<path class="bd" d="M37 43 Q50 52 63 43 L67 65 H33 Z"/>'+
    '<rect class="bd" x="29" y="65" width="42" height="8" rx="3.5"/>'+
    '<path class="bd" d="M25 89 L30 73 H70 L75 89 Z"/>'+
    '<path class="sh" d="M50 16 a13.5 13.5 0 0 1 0 27 Q58 36 58 29 Q58 21 50 16Z"/>'+
    '<ellipse class="hl" cx="44" cy="23" rx="4.5" ry="3"/>',
  r:'<path class="bd" d="M29 16 h11 v9 h6.5 v-9 h7 v9 H60 v-9 h11 v24 H29 Z"/>'+
    '<path class="bd" d="M34 40 h32 l3.5 25 h-39 Z"/>'+
    '<rect class="bd" x="27" y="65" width="46" height="8" rx="3.5"/>'+
    '<path class="bd" d="M23 89 L28 73 h44 l5 16 Z"/>'+
    '<path class="sh" d="M57 40 h9 l3.5 25 H57 Z M60 16 h11 v24 H60 Z"/>'+
    '<path class="ln" d="M34 49 h32"/>',
  n:'<path class="bd" d="M71 74 L71 50 Q71 31 57 22 L51 10 L44 19 L33 23 L22 34 Q18 39 23 43 L34 47 Q40 49 40 57 L40 74 Z"/>'+
    '<rect class="bd" x="27" y="72" width="46" height="7" rx="3.5"/>'+
    '<path class="bd" d="M23 89 L28 79 h44 l5 10 Z"/>'+
    '<path class="sh" d="M57 22 Q71 31 71 50 L71 74 L60 74 Q64 44 57 22Z"/>'+
    '<path class="ln" d="M52 26 Q61 38 60 58 M40 57 Q46 52 52 54"/>'+
    '<circle class="eye" cx="41" cy="31" r="2.6"/><circle class="eye" cx="27" cy="38" r="2"/>',
  b:'<circle class="bd" cx="50" cy="13" r="5.5"/>'+
    '<path class="bd" d="M50 19 C65 29 69 42 64.5 54 Q50 63 35.5 54 C31 42 35 29 50 19 Z"/>'+
    '<path class="bd" d="M37 58 h26 l3 7 H34 Z"/>'+
    '<rect class="bd" x="29" y="65" width="42" height="8" rx="3.5"/>'+
    '<path class="bd" d="M25 89 L30 73 h40 l5 16 Z"/>'+
    '<path class="sh" d="M50 19 C65 29 69 42 64.5 54 Q57 58.5 50 59 Q60 40 50 19Z"/>'+
    '<path class="ln" d="M41 46 L59 33"/>',
  q:'<circle class="bd" cx="31" cy="15" r="4"/><circle class="bd" cx="50" cy="10" r="4.4"/><circle class="bd" cx="69" cy="15" r="4"/>'+
    '<path class="bd" d="M27 36 L31 19 L41 31 L50 15 L59 31 L69 19 L73 36 Q73 48 64 52 H36 Q27 48 27 36 Z"/>'+
    '<path class="bd" d="M36 52 h28 l4 13 H32 Z"/>'+
    '<rect class="bd" x="29" y="65" width="42" height="8" rx="3.5"/>'+
    '<path class="bd" d="M25 89 L30 73 h40 l5 16 Z"/>'+
    '<path class="sh" d="M59 31 L69 19 L73 36 Q73 48 64 52 H56 Q62 41 59 31Z M56 52 h8 l4 13 H56 Z"/>'+
    '<path class="ln" d="M37 44 Q50 50 63 44"/>',
  k:'<path class="bd" d="M46.5 6 h7 v6.5 H60 v7 h-6.5 V26 h-7 v-6.5 H40 v-7 h6.5 Z"/>'+
    '<path class="bd" d="M31 54 Q28 31 50 27 Q72 31 69 54 Q60 60 50 60 Q40 60 31 54 Z"/>'+
    '<path class="bd" d="M36 60 h28 l3.5 5 h-35 Z"/>'+
    '<rect class="bd" x="29" y="65" width="42" height="8" rx="3.5"/>'+
    '<path class="bd" d="M25 89 L30 73 h40 l5 16 Z"/>'+
    '<path class="sh" d="M50 27 Q72 31 69 54 Q60 60 54 60 Q63 42 50 27Z"/>'+
    '<path class="ln" d="M38 48 Q50 55 62 48"/>'
};
function chPieceHtml(p,cls){
  var t=p.toLowerCase();
  return '<span class="ch-pc '+(chCol(p)==='w'?'white':'black')+(cls?' '+cls:'')+'" aria-hidden="true">'+
    '<svg viewBox="0 0 100 100">'+CH_SVG[t]+'</svg></span>';
}
function chSqName(sq){ return 'abcdefgh'[sq%8]+(8-((sq/8)|0)); }
function chCapturedList(st,color){
  var start={p:8,n:2,b:2,r:2,q:1},cur={p:0,n:0,b:0,r:0,q:0};
  st.b.forEach(function(p){
    if(p&&chCol(p)!==color&&cur[p.toLowerCase()]!==undefined)cur[p.toLowerCase()]++;
  });
  var out=[];
  ['q','r','b','n','p'].forEach(function(t){
    for(var i=0;i<start[t]-cur[t];i++)out.push(color==='w'?t:t.toUpperCase());
  });
  return out;
}
function chMaterialDiff(st){
  var s=0;
  st.b.forEach(function(p){
    if(!p||p.toLowerCase()==='k')return;
    s+=chCol(p)==='w'?CH_VAL[p.toLowerCase()]:-CH_VAL[p.toLowerCase()];
  });
  return s;
}
function chSan(st,m){
  if(m.castle)return m.castle==='K'?'O-O':'O-O-O';
  var p=st.b[m.from],t=p.toLowerCase(),cap=!!st.b[m.to]||!!m.ep;
  var s='';
  if(t==='p'){
    if(cap)s+='abcdefgh'[m.from%8]+'x';
    s+=chSqName(m.to);
    if(m.promo)s+='='+m.promo.toUpperCase();
  }else{
    s+=t.toUpperCase().replace('N','N');
    var others=chLegal(st,st.turn).filter(function(x){
      return x.to===m.to&&x.from!==m.from&&st.b[x.from]&&st.b[x.from].toLowerCase()===t;
    });
    if(others.length){
      var sameFile=others.some(function(x){ return x.from%8===m.from%8; });
      var sameRank=others.some(function(x){ return ((x.from/8)|0)===((m.from/8)|0); });
      if(!sameFile)s+='abcdefgh'[m.from%8];
      else if(!sameRank)s+=(8-((m.from/8)|0));
      else s+=chSqName(m.from);
    }
    if(cap)s+='x';
    s+=chSqName(m.to);
  }
  var ns=chApply(st,m);
  if(chInCheck(ns,ns.turn))s+=chLegal(ns,ns.turn).length?'+':'#';
  return s;
}
var chAudio=null;
function chSound(kind){
  if(!ch||!ch.sound)return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    chAudio=chAudio||new AC();
    if(chAudio.state==='suspended')chAudio.resume();
    var t=chAudio.currentTime;
    function tok(at,f0,f1,vol,dur){
      var o=chAudio.createOscillator(),g=chAudio.createGain();
      o.type='sine';
      o.frequency.setValueAtTime(f0,at);
      o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),at+dur);
      g.gain.setValueAtTime(vol,at);
      g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
      o.connect(g);g.connect(chAudio.destination);
      o.start(at);o.stop(at+dur+0.02);
    }
    function noise(at,vol,dur){
      var len=Math.floor(chAudio.sampleRate*dur);
      var buf=chAudio.createBuffer(1,len,chAudio.sampleRate);
      var d=buf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
      var src=chAudio.createBufferSource();src.buffer=buf;
      var f=chAudio.createBiquadFilter();f.type='lowpass';f.frequency.value=900;
      var g=chAudio.createGain();g.gain.setValueAtTime(vol,at);
      g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
      src.connect(f);f.connect(g);g.connect(chAudio.destination);src.start(at);
    }
    if(kind==='capture'){ tok(t,300,110,0.22,0.11); noise(t,0.16,0.07); tok(t+0.07,210,90,0.14,0.09); }
    else if(kind==='check'){ tok(t,330,140,0.2,0.1); noise(t,0.1,0.05); tok(t+0.14,660,520,0.1,0.14); }
    else if(kind==='win'){ tok(t,392,392,0.13,0.16); tok(t+0.15,523,523,0.13,0.16); tok(t+0.3,659,659,0.15,0.26); }
    else if(kind==='lose'){ tok(t,330,300,0.12,0.18); tok(t+0.18,262,220,0.12,0.28); }
    else if(kind==='undo'){ tok(t,240,420,0.09,0.1); }
    else if(kind==='promo'){ tok(t,440,440,0.12,0.12); tok(t+0.11,659,659,0.12,0.18); }
    else { tok(t,340,130,0.2,0.1); noise(t,0.11,0.05); }
  }catch(e){}
}
function chSetupArt(){
  var row=['R','N','Q','K','B','P'].map(function(p,i){
    return chPieceHtml(p,(p==='K'||p==='Q')?'big':'');
  }).join('');
  return '<div class="ch-setup-art"><div class="ch-setup-pieces">'+row+'</div>'+
    '<div class="ch-setup-board"></div>'+
    '<div class="ch-setup-cap">CHESS · 체스<small>월넛 체스판과 스타운턴 기물로 두는 클래식 대국</small></div></div>';
}
function chRulesHtml(){
  function row(ric,txt){ return '<li class="ch-rule"><span class="ric">'+ric+'</span><span>'+txt+'</span></li>'; }
  return row(chPieceHtml('K')+chPieceHtml('q'),
      '<b>백이 먼저</b> 두고 번갈아 움직여. 상대 킹을 <b>체크메이트</b>하면 승리.')+
    row(chPieceHtml('P')+chPieceHtml('p'),
      '폰은 처음에 두 칸, 잡을 때는 대각선으로. <b>앙파상</b>과 끝줄 <b>승격</b>(퀸·룩·비숍·나이트)까지 정식 규칙이야.')+
    row(chPieceHtml('R')+chPieceHtml('K'),
      '<b>캐슬링</b>은 킹과 룩이 움직인 적 없고, 지나가는 칸이 공격받지 않을 때만 가능해.')+
    row(chPieceHtml('N')+chPieceHtml('b'),
      '기물을 누르면 갈 수 있는 칸이 점으로, 잡을 수 있는 칸은 붉은 고리로 표시돼. 좌표는 a~h, 1~8이야.')+
    row(chPieceHtml('Q'),
      '스테일메이트, 기물 부족, 50수 규칙, 같은 국면 3회 반복이면 무승부야. 무르기와 기권도 가능해.');
}
NG.chess={
  name:'체스',desc:'캐슬링·앙파상·프로모션까지 정식 규칙. AI 3단계 난이도.',
  players:'2명',min:2,max:2,time:'한 판 20분',genreLabel:'전략',genres:'전략',art:'a-chess',
  svg:'<path d="M34 78 L38 62 H66 L70 78 Z" fill="#f6ecd4" stroke="#4a3820" stroke-width="3"/><path d="M40 62 Q36 40 52 36 Q68 40 64 62 Z" fill="#f6ecd4" stroke="#4a3820" stroke-width="3"/><path d="M49 18 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6z" fill="#f6ecd4" stroke="#4a3820" stroke-width="2.6"/><path d="M78 78 L81 66 h14 l3 12z" fill="#2b2119"/><circle cx="88" cy="54" r="9" fill="#2b2119"/>',
  setup:[
    {key:'mode',label:'플레이 방식',def:'solo',options:[
      ['solo','혼자 AI랑','AI와 대결'],['local','같이 하기','한 기기로 번갈아']]},
    {key:'side',label:'내 진영 (혼자 할 때)',def:'w',options:[
      ['w','<span class="ch-side-opt">'+chPieceHtml('K')+'백</span>','먼저 둬 · 아래쪽'],
      ['b','<span class="ch-side-opt">'+chPieceHtml('k')+'흑</span>','나중에 둬 · 아래쪽']]},
    ngDiffField()
  ],
  rules:[
    '백이 먼저 두고 번갈아 기물을 움직여. 상대 킹을 <b>체크메이트</b>하면 승리.',
    '캐슬링, 앙파상, 폰 프로모션까지 정식 규칙을 다 넣었어.',
    '기물을 누르면 갈 수 있는 칸이 표시돼. 무르기와 기권도 가능해.',
    '스테일메이트, 기물 부족, 50수 규칙, 같은 국면 3회 반복이면 무승부야.'
  ],
  setupArt:chSetupArt,
  rulesHtml:chRulesHtml,
  start:function(opts){
    var st=chInitState();
    var keepSound=ch?ch.sound:true;
    ch={mode:opts.mode,diff:+opts.diff,st:st,
        human:opts.mode==='solo'?opts.side:null,
        sel:-1,targets:[],last:null,over:false,winner:null,pendingPromo:null,
        history:[],reps:{},moveNo:1,kibo:[],anim:null,sound:keepSound,
        autoFlip:true,viewFlip:null,justPromo:-1};
    ch.reps[chPosKey(st)]=1;
    ngMsg(ch.mode==='local'?'<b>백</b>부터 시작해. 기물을 눌러 움직여.'
      :(ch.human==='w'?'네가 <b>백</b>이야. 먼저 둬.':'네가 <b>흑</b>이야. AI(백)가 먼저 둬.'));
    chRender();
    if(ch.mode==='solo'&&ch.st.turn!==ch.human)ngLater(chAiTurn,650);
  }
};
function chPosKey(st){ return st.b.join(',')+st.turn+st.castle+st.ep; }
function chIsHumanTurn(){
  return !ch.over&&(ch.mode==='local'||ch.st.turn===ch.human);
}
function chFlip(){
  if(ch.viewFlip!==null)return ch.viewFlip;
  if(ch.mode==='solo')return ch.human==='b';
  return ch.autoFlip&&ch.st.turn==='b';
}
function chPlayerCard(color,cls){
  var st=ch.st;
  var name=ch.mode==='local'?(color==='w'?'백':'흑')
    :(color===ch.human?'나 ('+(color==='w'?'백':'흑')+')':'AI ('+(color==='w'?'백':'흑')+')');
  var caps=chCapturedList(st,color);
  var capHtml=caps.length?'<span class="ch-cap-row">'+caps.map(function(p){ return chPieceHtml(p); }).join('')+'</span>'
    :'<span>잡은 기물 없음</span>';
  var diff=chMaterialDiff(st);
  var mine=color==='w'?diff:-diff;
  var scoreTxt=mine>0?'+'+(mine/100).toFixed(1).replace(/\.0$/,''):'0';
  var active=st.turn===color&&!ch.over;
  var inCheck=active&&chInCheck(st,color);
  var pill='';
  if(ch.over&&ch.winner===color)pill='<span class="ch-turn-pill">승리</span>';
  else if(inCheck)pill='<span class="ch-turn-pill" style="background:var(--ch-red)">체크!</span>';
  else if(active&&ch.mode==='solo'&&color!==ch.human)
    pill='<span class="ch-turn-pill think">생각 중<i>.</i><i>.</i><i>.</i></span>';
  else if(active)pill='<span class="ch-turn-pill">'+(ch.mode==='solo'?'내 차례':'지금 차례')+'</span>';
  return '<div class="ch-pcard '+cls+(active?' active':'')+(ch.over&&ch.winner===color?' winner':'')+'">'+
    chPieceHtml(color==='w'?'K':'k','king')+
    '<span class="who"><span class="nm">'+esc(name)+'</span>'+
    '<span class="sub2">'+capHtml+pill+'</span></span>'+
    '<span class="score">'+scoreTxt+'<small>기물 우세</small></span></div>';
}
function chKiboHtml(limit){
  if(!ch.kibo.length)return '<div class="rows">아직 둔 수가 없어.</div>';
  var rows=[];
  for(var i=0;i<ch.kibo.length;i+=2){
    rows.push({no:(i/2)+1,w:ch.kibo[i],b:ch.kibo[i+1]||''});
  }
  var show=limit?rows.slice(-limit):rows;
  return '<div class="rows">'+show.map(function(r,idx){
    var cur=idx===show.length-1;
    return '<div'+(cur?' class="cur"':'')+'><span class="no">'+r.no+'.</span>'+
      esc(r.w)+(r.b?'&nbsp;&nbsp;'+esc(r.b):'')+'</div>';
  }).join('')+'</div>';
}
function chRender(){
  var st=ch.st,flip=chFlip();
  var topColor=flip?'w':'b',bottomColor=flip?'b':'w';
  if(ch.mode==='solo'){ topColor=chOpp(ch.human); bottomColor=ch.human; }
  var modeText=ch.mode==='local'?'같이 하기 · 한 기기 번갈아'
    :'AI 대결 · '+['쉬움','보통','어려움'][ch.diff]+' · '+(ch.human==='w'?'내가 백':'내가 흑');
  var checkSq=-1;
  if(chInCheck(st,st.turn))checkSq=st.b.indexOf(st.turn==='w'?'K':'k');
  var html='<div class="ch-layout"><div class="ch-board-wrap"><div class="ch-frame"><div class="ch-gridwrap">'+
    '<div class="ch-board" role="grid" aria-label="체스판">';
  for(var dr=0;dr<8;dr++)for(var df=0;df<8;df++){
    var r=flip?7-dr:dr,f=flip?7-df:df,sq=r*8+f,p=st.b[sq];
    var cls='ch-sq '+(((r+f)%2===0)?'light':'dark');
    if(sq===ch.sel)cls+=' sel';
    else if(ch.last&&(sq===ch.last.from||sq===ch.last.to))cls+=' last';
    if(sq===checkSq)cls+=' check';
    if(ch.anim&&ch.anim.capSq===sq)cls+=' cap-flash';
    var inner='';
    if(p)inner+=chPieceHtml(p,sq===ch.justPromo?'promoted':'');
    if(ch.targets.indexOf(sq)>-1)inner+=p?'<span class="ch-ring"></span>':'<span class="ch-dot"></span>';
    if(df===0)inner+='<span class="ch-coord ch-coord-r">'+(8-r)+'</span>';
    if(dr===7)inner+='<span class="ch-coord ch-coord-f">'+'abcdefgh'[f]+'</span>';
    html+='<button type="button" class="'+cls+'" data-ch="'+sq+'" aria-label="'+
      chSqName(sq)+(p?' '+(chCol(p)==='w'?'백 ':'흑 ')+CH_NAME[p.toLowerCase()]:' 빈 칸')+'">'+inner+'</button>';
  }
  html+='</div></div></div></div>';
  html+='<aside class="ch-side">'+
    '<div class="ch-head"><div class="t">CHESS <span>· 체스</span></div>'+
    '<div class="m">'+modeText+'</div></div>'+
    chPlayerCard(topColor,'opp')+
    '<div class="ch-msg-slot" id="chMsgSlot"></div>'+
    chPlayerCard(bottomColor,'me')+
    '<div class="ch-action-slot" id="chActionSlot"></div>'+
    '<div class="ch-foot" id="chFoot">'+
      '<button type="button" data-ch-act="restart">다시</button>'+
      '<button type="button" data-ch-act="setup">설정</button>'+
      '<button type="button" data-ch-act="help">방법</button>'+
      '<button type="button" data-ch-act="kibo">기보</button>'+
      '<button type="button" data-ch-act="flip" class="'+((ch.mode==='local'?ch.autoFlip:ch.viewFlip!==null)?'on':'')+'">방향</button>'+
      '<button type="button" data-ch-act="sound" class="'+(ch.sound?'on':'')+'" aria-pressed="'+ch.sound+'">소리 '+(ch.sound?'켬':'끔')+'</button>'+
      '<button type="button" data-ch-act="leave">나가기</button>'+
    '</div>'+
    '<div class="ch-kibo"><h4>기보</h4>'+chKiboHtml(5)+'</div>'+
    '</aside></div>';
  var msgBox=$('ngMsg'),actBox=$('ngActions');
  if(msgBox&&$('ngArea').contains(msgBox))$('ngGame').insertBefore(msgBox,$('ngArea'));
  if(actBox&&$('ngArea').contains(actBox)&&$('ngLog'))$('ngLog').before(actBox);
  ngArea(html);
  var msgSlot=$('chMsgSlot'),actSlot=$('chActionSlot');
  if(msgSlot&&msgBox)msgSlot.appendChild(msgBox);
  if(actSlot&&actBox)actSlot.appendChild(actBox);
  $('ngArea').querySelectorAll('[data-ch]').forEach(function(b){
    b.addEventListener('click',function(){ chTap(+b.dataset.ch); });
  });
  $('chFoot').querySelectorAll('[data-ch-act]').forEach(function(b){
    b.addEventListener('click',function(){
      var kind=b.getAttribute('data-ch-act');
      if(kind==='help')chHelpOverlay();
      else if(kind==='kibo')chKiboOverlay();
      else if(kind==='sound'){ ch.sound=!ch.sound; if(ch.sound)chSound('move'); chRender(); }
      else if(kind==='flip'){
        if(ch.mode==='local'){ ch.autoFlip=!ch.autoFlip; ch.viewFlip=null;
          ngMsg(ch.autoFlip?'차례마다 판 방향이 자동으로 바뀌어.':'판 방향을 고정했어.'); }
        else{ ch.viewFlip=!chFlip(); ngMsg('판 방향을 돌렸어.'); }
        chRender();
      }
      else chConfirmDialog(kind);
    });
  });
  var aiTurn=ch.mode==='solo'&&st.turn!==ch.human&&!ch.over;
  var acts=[];
  if(ch.over){
    acts.push({label:'한 판 더',cls:'primary',sub:'같은 설정',fn:function(){ ngStartCurrent(); }});
    if(ch.history.length)acts.push({label:'무르기',sub:'되돌리기',fn:chUndo});
  }else{
    acts.push({label:'무르기',sub:ch.mode==='solo'?'두 수 취소':'한 수 취소',
      disabled:!ch.history.length||aiTurn,fn:chUndo});
    acts.push({label:'기권',cls:'danger',disabled:aiTurn,fn:function(){ chConfirmDialog('resign'); }});
  }
  ngActions(acts);
  chPlayAnim(flip);
  ch.justPromo=-1;
}
function chPlayAnim(flip){
  if(!ch.anim)return;
  var anim=ch.anim;ch.anim=null;
  var board=$('ngArea').querySelector('.ch-board');
  if(!board)return;
  var cell=board.clientWidth/8;
  function slide(from,to){
    var el=$('ngArea').querySelector('[data-ch="'+to+'"] .ch-pc');
    if(!el)return;
    var ff=from%8,fr=(from/8)|0,tf=to%8,tr=(to/8)|0;
    var dx=((flip?7-ff:ff)-(flip?7-tf:tf))*cell;
    var dy=((flip?7-fr:fr)-(flip?7-tr:tr))*cell;
    el.classList.add('moving');
    el.style.transform='translate('+dx+'px,'+dy+'px) scale(1.08)';
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      el.style.transform='';
      setTimeout(function(){ el.classList.remove('moving'); },300);
    }); });
  }
  slide(anim.from,anim.to);
  if(anim.rookFrom!==undefined)slide(anim.rookFrom,anim.rookTo);
}
function chTap(sq){
  if(!chIsHumanTurn()||ch.pendingPromo)return;
  var st=ch.st,p=st.b[sq];
  if(ch.sel>-1&&ch.targets.indexOf(sq)>-1){
    var cands=chLegal(st,st.turn).filter(function(m){
      return m.from===ch.sel&&m.to===sq;
    });
    if(cands.length>1){
      ch.pendingPromo={from:ch.sel,to:sq};
      chPromoOverlay();
      return;
    }
    if(cands.length)chDoMove(cands[0]);
    return;
  }
  if(p&&chCol(p)===st.turn){
    ch.sel=sq;
    ch.targets=chLegal(st,st.turn)
      .filter(function(m){ return m.from===sq; })
      .map(function(m){ return m.to; });
    chSound('select');
  }else{ ch.sel=-1; ch.targets=[]; }
  chRender();
}
function chPromoOverlay(){
  var color=ch.st.turn;
  var btns=['q','r','b','n'].map(function(t){
    return '<button type="button" data-promo="'+t+'">'+
      chPieceHtml(color==='w'?t.toUpperCase():t)+CH_NAME[t]+'</button>';
  }).join('');
  showOverlay('<div class="ch-pop"><h3>승격할 기물을 골라</h3>'+
    '<p style="text-align:center">폰이 끝줄에 닿았어. 어떤 기물로 바꿀래?</p>'+
    '<div class="ch-promo-row">'+btns+'</div>'+
    '<div class="row-btns"><button id="chPromoCancel">취소</button></div></div>');
  $('overlayBox').querySelectorAll('[data-promo]').forEach(function(b){
    b.addEventListener('click',function(){
      var pp=ch.pendingPromo;ch.pendingPromo=null;hideOverlay();
      if(pp)chDoMove({from:pp.from,to:pp.to,promo:b.getAttribute('data-promo')});
    });
  });
  $('chPromoCancel').addEventListener('click',function(){
    ch.pendingPromo=null;hideOverlay();chRender();
  });
}
function chSnapshot(){
  ch.history.push(JSON.stringify({st:ch.st,last:ch.last,reps:ch.reps,moveNo:ch.moveNo,kibo:ch.kibo}));
}
function chDoMove(m){
  var st=ch.st,p=st.b[m.from],color=chCol(p);
  var cap=m.ep?'p':(st.b[m.to]?st.b[m.to].toLowerCase():'');
  var san=chSan(st,m);
  chSnapshot();
  ch.st=chApply(st,m);
  ch.last={from:m.from,to:m.to};
  ch.sel=-1;ch.targets=[];
  ch.kibo.push(san);
  ch.anim={from:m.from,to:m.to,capSq:cap?(m.ep?m.to+(color==='w'?8:-8):m.to):-1};
  if(m.castle){
    var home=color==='w'?60:4;
    ch.anim.rookFrom=m.castle==='K'?home+3:home-4;
    ch.anim.rookTo=m.castle==='K'?home+1:home-1;
  }
  if(m.promo)ch.justPromo=m.to;
  var who=ch.mode==='local'?(color==='w'?'백':'흑')
    :(color===ch.human?'나':'AI');
  ngLog(who+' '+san);
  if(color==='b')ch.moveNo++;
  var key=chPosKey(ch.st);
  ch.reps[key]=(ch.reps[key]||0)+1;
  var ended=chCheckEnd();
  if(m.promo)chSound('promo');
  else if(ended&&ch.winner)chSound(ch.mode==='local'||ch.winner===ch.human?'win':'lose');
  else if(chInCheck(ch.st,ch.st.turn))chSound('check');
  else if(cap)chSound('capture');
  else chSound('move');
  if(ended){ chRender(); return; }
  var turnName=ch.mode==='local'?(ch.st.turn==='w'?'백':'흑')
    :(ch.st.turn===ch.human?'내':'AI');
  ngMsg(who+' <b>'+san+'</b>. <b>'+turnName+'</b> 차례'+
    (chInCheck(ch.st,ch.st.turn)?' · <b>체크!</b>':'.'));
  chRender();
  if(ch.mode==='solo'&&ch.st.turn!==ch.human)ngLater(chAiTurn,560);
}
function chAiTurn(){
  if(!ch||ch.over||ch.st.turn===ch.human)return;
  ngMsg('AI가 생각 중이야…');
  chRender();
  ngLater(function(){
    if(!ch||ch.over||ch.st.turn===ch.human)return;
    var m=chAiPick(ch.st,ch.diff);
    if(m)chDoMove(m);
  },60);
}
function chInsufficient(st){
  var rest=st.b.filter(function(p){ return p&&p.toLowerCase()!=='k'; });
  if(!rest.length)return true;
  if(rest.length===1&&'bn'.indexOf(rest[0].toLowerCase())>-1)return true;
  if(rest.every(function(p){ return p.toLowerCase()==='b'; })){
    var colors={};
    st.b.forEach(function(p,sq){
      if(p&&p.toLowerCase()==='b')colors[(((sq/8)|0)+(sq%8))%2]=true;
    });
    if(Object.keys(colors).length===1)return true;
  }
  return false;
}
function chCheckEnd(){
  var st=ch.st,legal=chLegal(st,st.turn);
  if(!legal.length){
    if(chInCheck(st,st.turn))chFinish(chOpp(st.turn),'체크메이트');
    else chFinish(null,'스테일메이트');
    return true;
  }
  if(chInsufficient(st)){ chFinish(null,'기물 부족'); return true; }
  if(st.half>=100){ chFinish(null,'50수 규칙'); return true; }
  if(ch.reps[chPosKey(st)]>=3){ chFinish(null,'같은 국면 3회 반복'); return true; }
  return false;
}
function chFinish(winner,reason){
  ch.over=true;ch.winner=winner;
  var title,body;
  if(!winner){
    title='무승부!';
    body='<p>'+reason+'으로 무승부야. '+ch.kibo.length+'수까지 뒀어.</p>';
    ngMsg('<b>무승부</b> · '+reason);
  }else{
    var wname=ch.mode==='local'?(winner==='w'?'백':'흑')
      :(winner===ch.human?'나':'AI');
    title=wname+' 승리!';
    body='<p>'+reason+'으로 '+(ch.moveNo)+'수 만에 끝났어.</p>';
    ngMsg('<b>'+wname+'</b> 승리 · '+reason);
  }
  ngLog(title+' ('+reason+')');
  chRender();
  ngLater(function(){
    var pieces=winner?chPieceHtml(winner==='w'?'K':'k')+chPieceHtml(winner==='w'?'Q':'q')
      :chPieceHtml('K')+chPieceHtml('k');
    showOverlay('<div class="ch-pop"><div class="pop-pieces">'+pieces+'</div>'+
      '<h3>'+esc(title)+'</h3>'+body+
      '<div class="row-btns"><button class="primary" id="chWinAgain">한 판 더</button>'+
      '<button id="chWinView">판 보기</button>'+
      '<button id="chWinHub">보드방앗간으로</button></div></div>');
    $('chWinAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
    $('chWinView').addEventListener('click',hideOverlay);
    $('chWinHub').addEventListener('click',function(){ ngGameId++; ngClearTimers(); hideOverlay(); showView('hub'); });
  },850);
}
function chUndo(){
  if(!ch.history.length)return;
  if(ch.mode==='solo'&&ch.st.turn!==ch.human&&!ch.over)return;
  var steps=ch.mode==='solo'?(ch.st.turn===ch.human&&ch.history.length>=2?2:1):1;
  var snap=null;
  for(var i=0;i<steps;i++)snap=ch.history.pop();
  var s=JSON.parse(snap);
  ch.st=s.st;ch.last=s.last;ch.reps=s.reps;ch.moveNo=s.moveNo;ch.kibo=s.kibo||[];
  ch.over=false;ch.winner=null;ch.sel=-1;ch.targets=[];ch.pendingPromo=null;ch.anim=null;
  chSound('undo');
  ngMsg('무르기 했어. <b>'+(ch.mode==='local'?(ch.st.turn==='w'?'백':'흑'):'내')+'</b> 차례야.');
  chRender();
  if(ch.mode==='solo'&&ch.st.turn!==ch.human)ngLater(chAiTurn,560);
}
function chToSetup(){
  ngGameId++;ngClearTimers();hideOverlay();
  $('ngGame').hidden=true;$('ngSetup').hidden=false;window.scrollTo(0,0);
}
function chLeave(){
  ngGameId++;ngClearTimers();hideOverlay();showView('hub');
}
function chConfirmDialog(kind){
  var inProgress=ch&&ch.history.length>0&&!ch.over;
  if(kind==='resign'&&!inProgress){
    chFinish(chOpp(ch.mode==='local'?ch.st.turn:ch.human),'기권');return;
  }
  if(kind!=='resign'&&!inProgress){
    if(kind==='restart')ngStartCurrent();
    else if(kind==='setup')chToSetup();
    else chLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',
    leave:'보드방앗간으로 나갈까?',resign:'기권할까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기',resign:'기권하기'};
  var desc=kind==='resign'?'지금 기권하면 상대 승리로 끝나.'
    :'진행 중인 대국이 끝나고 지금 판이 사라져.';
  showOverlay('<div class="ch-pop"><div class="pop-pieces">'+chPieceHtml('K')+chPieceHtml('k')+'</div>'+
    '<h3>'+titles[kind]+'</h3><p style="text-align:center">'+desc+'</p>'+
    '<div class="row-btns"><button class="primary" id="chConfirmYes">'+labels[kind]+'</button>'+
    '<button id="chConfirmNo">계속하기</button></div></div>');
  $('chConfirmNo').addEventListener('click',hideOverlay);
  $('chConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart')ngStartCurrent();
    else if(kind==='setup')chToSetup();
    else if(kind==='leave')chLeave();
    else chFinish(chOpp(ch.mode==='local'?ch.st.turn:ch.human),'기권');
  });
}
function chHelpOverlay(){
  showOverlay('<div class="ch-pop"><h3>체스 게임 방법</h3>'+
    '<ul style="list-style:none;padding-left:0;text-align:left;margin:8px 0 4px">'+chRulesHtml()+'</ul>'+
    '<div class="row-btns"><button class="primary" id="chHelpClose">닫기</button></div></div>');
  $('chHelpClose').addEventListener('click',hideOverlay);
}
function chKiboOverlay(){
  showOverlay('<div class="ch-pop"><h3>기보</h3>'+
    '<div class="kibo-list">'+chKiboHtml(0)+'</div>'+
    '<div class="row-btns"><button class="primary" id="chKiboClose">닫기</button></div></div>');
  $('chKiboClose').addEventListener('click',hideOverlay);
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden)return;
  if(!$('viewNg').classList.contains('ch-mode'))return;
  if(!ch||ch.over||!ch.history.length||$('ngGame').hidden)return;
  e.preventDefault();e.stopPropagation();
  chConfirmDialog('leave');
},true);

ngOpenGame('chess');
