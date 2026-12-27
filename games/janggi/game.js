/* ================= 장기 UI ================= */
var jg=null;
/* 전통 한자 표기: 초 楚車包馬象士卒 / 한 漢俥炮傌相仕兵 */
var JG_HANJA={
  cho:{k:'楚',r:'車',c:'包',h:'馬',e:'象',a:'士',p:'卒'},
  han:{k:'漢',r:'俥',c:'炮',h:'傌',e:'相',a:'仕',p:'兵'}
};
function jgPieceName(p){
  var t=p.toLowerCase();
  return jgSide(p)==='cho'?JG_NAME[t]:JG_HAN_NAME[t];
}
function jgGlyph(p,glyphMode){
  var side=jgSide(p),t=p.toLowerCase();
  return glyphMode==='hanja'?JG_HANJA[side][t]:jgPieceName(p);
}
function jgPieceHtml(p,glyphMode,cls){
  var side=jgSide(p),t=p.toLowerCase();
  return '<span class="jg-pc '+side+' sz-'+t+(cls?' '+cls:'')+'" aria-hidden="true">'+
    '<span class="edge"></span><span class="face"></span>'+
    '<span class="in"><span class="glyph">'+jgGlyph(p,glyphMode)+'</span></span></span>';
}
function jgMiniHtml(p,glyphMode,cls){
  var side=jgSide(p);
  return '<span class="jg-mini '+side+(cls?' '+cls:'')+'" aria-hidden="true">'+
    '<span class="edge"></span><span class="face"></span>'+
    '<span class="in"><span class="glyph">'+jgGlyph(p,glyphMode)+'</span></span></span>';
}
function jgSqName(sq){ return ((sq%9)+1)+'열 '+(10-((sq/9)|0))+'행'; }
function jgScore(st,side){
  var s=0;
  st.b.forEach(function(p){
    if(p&&jgSide(p)===side&&p.toLowerCase()!=='k')s+=JG_VAL[p.toLowerCase()];
  });
  return s/100+(side==='han'?1.5:0);
}
function jgCapturedList(st,side){
  var start={r:2,c:2,h:2,e:2,a:2,p:5},cur={r:0,c:0,h:0,e:0,a:0,p:0};
  st.b.forEach(function(p){
    if(p&&jgSide(p)!==side&&cur[p.toLowerCase()]!==undefined)cur[p.toLowerCase()]++;
  });
  var out=[];
  ['r','c','h','e','a','p'].forEach(function(t){
    for(var i=0;i<start[t]-cur[t];i++)
      out.push(side==='cho'?t:t.toUpperCase());
  });
  return out;
}
function jgBoardSvg(){
  var lines='';
  for(var f=0;f<9;f++)lines+='<line x1="'+(5+f*10)+'" y1="5" x2="'+(5+f*10)+'" y2="95"/>';
  for(var r=0;r<10;r++)lines+='<line x1="5" y1="'+(5+r*10)+'" x2="85" y2="'+(5+r*10)+'"/>';
  lines+='<line x1="35" y1="5" x2="55" y2="25"/><line x1="55" y1="5" x2="35" y2="25"/>';
  lines+='<line x1="35" y1="75" x2="55" y2="95"/><line x1="55" y1="75" x2="35" y2="95"/>';
  var dots='';
  [[1,2],[7,2],[0,3],[2,3],[4,3],[6,3],[8,3],[0,6],[2,6],[4,6],[6,6],[8,6],[1,7],[7,7]]
    .forEach(function(pt){
      dots+='<circle cx="'+(5+pt[0]*10)+'" cy="'+(5+pt[1]*10)+'" r="0.85" fill="rgba(90,55,20,.75)"/>';
    });
  return '<svg class="jg-lines" viewBox="0 0 90 100" preserveAspectRatio="none" aria-hidden="true">'+
    '<g stroke="rgba(96,60,20,.8)" stroke-width="0.42">'+lines+'</g>'+dots+
    '<rect x="4.2" y="4.2" width="81.6" height="91.6" fill="none" stroke="rgba(96,60,20,.55)" stroke-width="0.7"/></svg>';
}
function jgOctPoints(cx,cy,r){
  var pts=[];
  for(var i=0;i<8;i++){
    var a=Math.PI/8+i*Math.PI/4;
    pts.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1));
  }
  return pts.join(' ');
}
function jgSetupArt(){
  var lines='';
  for(var f=0;f<9;f++)lines+='<path d="M'+(30+f*32.5)+' 18v234" stroke="rgba(96,60,20,.55)" stroke-width="1.4"/>';
  for(var r=0;r<10;r++)lines+='<path d="M30 '+(18+r*26)+'h260" stroke="rgba(96,60,20,.55)" stroke-width="1.4"/>';
  lines+='<path d="M127.5 18l65 52M192.5 18l-65 52M127.5 200l65 52M192.5 200l-65 52" stroke="rgba(96,60,20,.55)" stroke-width="1.4"/>';
  function piece(f,r,p,rad){
    var cx=30+f*32.5,cy=18+r*26,side=jgSide(p);
    var col=side==='cho'?'#1e5aa8':'#b3352a';
    return '<polygon points="'+jgOctPoints(cx,cy+2.5,rad)+'" fill="#8a6535"/>'+
      '<polygon points="'+jgOctPoints(cx,cy,rad)+'" fill="'+col+'"/>'+
      '<polygon points="'+jgOctPoints(cx,cy,rad-2.6)+'" fill="#f7e7c0"/>'+
      '<text x="'+cx+'" y="'+(cy+rad*0.38)+'" text-anchor="middle" font-size="'+(rad*1.05)+
      '" font-weight="800" fill="'+col+'" font-family="\'Noto Serif KR\',serif">'+
      jgGlyph(p,'hanja')+'</text>';
  }
  var pieces='';
  pieces+=piece(4,1,'k',17)+piece(1,2,'c',14)+piece(7,2,'c',14)+piece(0,0,'r',14)+piece(8,0,'r',14);
  pieces+=piece(4,8,'K',17)+piece(1,7,'C',14)+piece(7,7,'C',14)+piece(0,9,'R',14)+piece(8,9,'R',14);
  pieces+=piece(2,3,'p',12)+piece(6,3,'p',12)+piece(2,6,'P',12)+piece(6,6,'P',12);
  return '<div class="jg-setup-art"><svg viewBox="0 0 320 272" role="img" aria-label="원목 장기판과 팔각 기물">'+
    '<rect x="10" y="4" width="300" height="264" rx="14" fill="#e9c07c" stroke="#8a5a2b" stroke-width="2"/>'+
    '<rect x="19" y="12" width="282" height="248" rx="10" fill="none" stroke="rgba(122,78,36,.35)" stroke-width="2"/>'+
    lines+pieces+'</svg>'+
    '<div class="jg-setup-cap">將棋 · 장기<small>원목 장기판에서 팔각 기물로 두는 전통 대국</small></div></div>';
}
function jgArrangePreview(arrange){
  var pair={hh:['H','E','E','H'],ee:['E','H','H','E'],
            he:['H','E','H','E'],eh:['E','H','E','H']}[arrange];
  var rank=['R',pair[0],pair[1],'A','K','A',pair[2],pair[3],'R'];
  return '<span class="jg-arr-row">'+rank.map(function(p,i){
    var dim=(i===0||i===3||i===4||i===5||i===8)?' sm dim':' sm';
    return jgMiniHtml(p,'ko',dim);
  }).join('')+'</span>';
}
function jgRulesHtml(){
  function row(ric,txt){ return '<li class="jg-rule"><span class="ric">'+ric+'</span><span>'+txt+'</span></li>'; }
  return row(jgMiniHtml('K','ko')+jgMiniHtml('k','ko'),
      '<b>초가 먼저</b> 두고 번갈아 움직여. 상대 궁을 <b>외통</b>으로 몰면 승리. 한에게는 덤 <b>1.5점</b>이 붙어.')+
    row(jgMiniHtml('C','ko')+jgMiniHtml('c','ko'),
      '포는 기물 하나를 넘어야 움직이고 <b>포끼리는 잡을 수 없어</b>. 마와 상은 길목이 막히면 못 가.')+
    row(jgMiniHtml('A','ko')+jgMiniHtml('K','ko'),
      '궁과 사는 <b>궁성</b> 안에서만 움직여. 차·포·졸·병은 궁성 대각선을 탈 수 있어.')+
    row(jgMiniHtml('K','hanja')+jgMiniHtml('k','hanja'),
      '궁끼리 마주 보는 <b>빅장</b>이 되면 상대가 반드시 풀어야 해. 장군을 풀면 <b>멍군</b>이야.')+
    row(jgMiniHtml('P','ko')+jgMiniHtml('p','ko'),
      '둘 곳이 마땅치 않으면 <b>한 수 쉼</b>도 가능해 (장군·빅장 상태에서는 불가). 같은 국면 3회 반복이면 점수로 판정해.');
}
var jgAudio=null;
function jgSound(kind){
  if(!jg||!jg.sound)return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    jgAudio=jgAudio||new AC();
    if(jgAudio.state==='suspended')jgAudio.resume();
    var t=jgAudio.currentTime;
    function tok(at,f0,f1,vol,dur){
      var o=jgAudio.createOscillator(),g=jgAudio.createGain();
      o.type='sine';
      o.frequency.setValueAtTime(f0,at);
      o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),at+dur);
      g.gain.setValueAtTime(vol,at);
      g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
      o.connect(g);g.connect(jgAudio.destination);
      o.start(at);o.stop(at+dur+0.02);
    }
    function noise(at,vol,dur){
      var len=Math.floor(jgAudio.sampleRate*dur);
      var buf=jgAudio.createBuffer(1,len,jgAudio.sampleRate);
      var d=buf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
      var src=jgAudio.createBufferSource();src.buffer=buf;
      var f=jgAudio.createBiquadFilter();f.type='lowpass';f.frequency.value=850;
      var g=jgAudio.createGain();g.gain.setValueAtTime(vol,at);
      g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
      src.connect(f);f.connect(g);g.connect(jgAudio.destination);src.start(at);
    }
    if(kind==='capture'){ tok(t,290,105,0.24,0.11); noise(t,0.17,0.07); tok(t+0.07,200,85,0.15,0.09); }
    else if(kind==='check'){ tok(t,320,135,0.21,0.1); noise(t,0.1,0.05); tok(t+0.14,640,500,0.1,0.15); }
    else if(kind==='win'){ tok(t,392,392,0.13,0.16); tok(t+0.15,523,523,0.13,0.16); tok(t+0.3,659,659,0.15,0.26); }
    else if(kind==='lose'){ tok(t,330,300,0.12,0.18); tok(t+0.18,262,220,0.12,0.28); }
    else if(kind==='undo'){ tok(t,230,410,0.09,0.1); }
    else if(kind==='pass'){ tok(t,260,170,0.1,0.09); }
    else { tok(t,330,125,0.21,0.1); noise(t,0.12,0.05); }
  }catch(e){}
}
NG.janggi={
  name:'장기',desc:'포·마·상 이동과 궁성, 빅장까지. 한 수 쉼과 점수 표시.',
  players:'2명',min:2,max:2,time:'한 판 20분',genreLabel:'전략',genres:'전략',art:'a-janggi',
  svg:'<polygon points="42,14 66,26 72,52 60,76 36,82 14,68 10,42 22,20" fill="#1e5aa8"/><polygon points="42,20 61,30 66,51 56,70 37,75 20,64 17,43 26,26" fill="#f7e7c0"/><text x="41" y="60" text-anchor="middle" font-size="27" font-weight="800" fill="#143d73" font-family="\'Noto Serif KR\',serif">楚</text><polygon points="90,30 106,40 109,60 99,78 81,80 68,66 68,46 78,33" fill="#b3352a"/><polygon points="89,36 101,44 103,59 96,72 83,73 74,63 74,48 81,39" fill="#f7e7c0"/><text x="88" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#7e2018" font-family="\'Noto Serif KR\',serif">漢</text>',
  setup:[
    {key:'mode',label:'플레이 방식',def:'solo',options:[
      ['solo','혼자 AI랑','AI와 대결'],['local','같이 하기','한 기기로 번갈아']]},
    {key:'side',label:'내 진영 (혼자 할 때)',def:'cho',options:[
      ['cho','<span class="jg-side-opt">'+jgMiniHtml('K','ko')+'초</span>','선공 · 청색'],
      ['han','<span class="jg-side-opt">'+jgMiniHtml('k','ko')+'한</span>','후공 · 적색 · 덤 1.5점']]},
    {key:'arrange',label:'마·상 배치 (초 기준)',def:'hh',options:[
      ['hh','<span class="jg-arr-name">마상상마</span>'+jgArrangePreview('hh')],
      ['ee','<span class="jg-arr-name">상마마상</span>'+jgArrangePreview('ee')],
      ['he','<span class="jg-arr-name">마상마상</span>'+jgArrangePreview('he')],
      ['eh','<span class="jg-arr-name">상마상마</span>'+jgArrangePreview('eh')]]},
    {key:'glyph',label:'기물 표시',def:'ko',options:[
      ['ko','<span class="jg-side-opt">'+jgMiniHtml('R','ko','sm')+jgMiniHtml('r','ko','sm')+'한글</span>','궁·차·포·마'],
      ['hanja','<span class="jg-side-opt">'+jgMiniHtml('R','hanja','sm')+jgMiniHtml('r','hanja','sm')+'한자</span>','楚·車·俥 전통 표기']]},
    ngDiffField()
  ],
  rules:[
    '초가 먼저 두고 번갈아 기물을 움직여. 상대 궁을 <b>외통</b>으로 몰면 승리.',
    '포는 기물 하나를 넘어야 움직이고 포끼리는 잡을 수 없어. 마와 상은 길목이 막히면 못 가.',
    '궁과 사는 궁성 안에서만 움직여. 차·포·졸은 궁성 대각선을 탈 수 있어.',
    '궁끼리 마주 보는 <b>빅장</b>이 되면 상대가 반드시 풀어야 해.',
    '둘 곳이 마땅치 않으면 <b>한 수 쉼</b>도 가능해 (장군 상태에서는 불가). 점수는 한에게 덤 1.5점이 붙어.'
  ],
  setupArt:jgSetupArt,
  rulesHtml:jgRulesHtml,
  start:function(opts){
    var st=jgInitState(opts.arrange);
    var keepSound=jg?jg.sound:true;
    jg={mode:opts.mode,diff:+opts.diff,st:st,arrange:opts.arrange,
        human:opts.mode==='solo'?opts.side:null,
        glyph:opts.glyph==='hanja'?'hanja':'ko',
        sel:-1,targets:[],last:null,over:false,winner:null,
        history:[],reps:{},moveNo:1,kibo:[],anim:null,sound:keepSound};
    jg.reps[jgPosKey(st)]=1;
    ngMsg(jg.mode==='local'?'<b>초</b>부터 시작해. 기물을 눌러 움직여.'
      :(jg.human==='cho'?'네가 <b>초</b>야. 먼저 둬.':'네가 <b>한</b>이야. AI(초)가 먼저 둬.'));
    jgRender();
    if(jg.mode==='solo'&&jg.st.turn!==jg.human)ngLater(jgAiTurn,650);
  }
};
function jgPosKey(st){ return st.b.join(',')+st.turn; }
function jgIsHumanTurn(){
  return !jg.over&&(jg.mode==='local'||jg.st.turn===jg.human);
}
function jgPlayerCard(side,cls){
  var st=jg.st,label=side==='cho'?'초':'한';
  var name=jg.mode==='local'?label
    :(side===jg.human?'나 ('+label+')':'AI ('+label+')');
  var caps=jgCapturedList(st,side);
  var capHtml=caps.length?'<span class="jg-cap-row">'+caps.map(function(p){
      return jgMiniHtml(p,jg.glyph,'sm');
    }).join('')+'</span>'
    :'<span>잡은 기물 없음</span>';
  var my=jgScore(st,side),opp=jgScore(st,jgOpp(side));
  var lead=my>opp?' <span class="lead">+'+(my-opp).toFixed(1)+'</span>':'';
  var active=st.turn===side&&!jg.over;
  var inCheck=active&&(jgInCheck(st,side)||jgFacing(st));
  var pill='';
  if(jg.over&&jg.winner===side)pill='<span class="jg-turn-pill">승리</span>';
  else if(inCheck)pill='<span class="jg-turn-pill" style="background:var(--jg-han)">'+(jgFacing(st)&&!jgInCheck(st,side)?'빅장!':'장군!')+'</span>';
  else if(active&&jg.mode==='solo'&&side!==jg.human)
    pill='<span class="jg-turn-pill think">생각 중<i>.</i><i>.</i><i>.</i></span>';
  else if(active)pill='<span class="jg-turn-pill">'+(jg.mode==='solo'?'내 차례':'지금 차례')+'</span>';
  return '<div class="jg-pcard '+cls+' '+side+(active?' active':'')+(jg.over&&jg.winner===side?' winner':'')+'">'+
    jgMiniHtml(side==='cho'?'K':'k',jg.glyph,'lg')+
    '<span class="who"><span class="nm">'+esc(name)+(side==='han'?' · 덤 1.5점':' · 선공')+'</span>'+
    '<span class="sub2">'+capHtml+pill+'</span></span>'+
    '<span class="score">'+my.toFixed(1)+'<small>점'+lead+'</small></span></div>';
}
function jgKiboHtml(limit){
  if(!jg.kibo.length)return '<div class="rows">아직 둔 수가 없어.</div>';
  var rows=[];
  for(var i=0;i<jg.kibo.length;i+=2){
    rows.push({no:(i/2)+1,cho:jg.kibo[i],han:jg.kibo[i+1]||''});
  }
  var show=limit?rows.slice(-limit):rows;
  return '<div class="rows">'+show.map(function(r,idx){
    var cur=idx===show.length-1;
    return '<div'+(cur?' class="cur"':'')+'><span class="no">'+r.no+'.</span>'+
      esc(r.cho)+(r.han?'&nbsp;&nbsp;'+esc(r.han):'')+'</div>';
  }).join('')+'</div>';
}
function jgRender(){
  var st=jg.st,flip=jg.mode==='solo'&&jg.human==='han';
  var topSide=flip?'cho':'han',bottomSide=flip?'han':'cho';
  var modeText=jg.mode==='local'?'같이 하기 · 한 기기 번갈아'
    :'AI 대결 · '+['쉬움','보통','어려움'][jg.diff]+' · '+(jg.human==='cho'?'내가 초':'내가 한');
  var checkSq=-1;
  if(jgInCheck(st,st.turn)||jgFacing(st))
    checkSq=st.b.indexOf(st.turn==='cho'?'K':'k');
  var html='<div class="jg-layout"><div class="jg-board-wrap"><div class="jg-frame">'+
    '<div class="jg-gridwrap">'+jgBoardSvg()+'<div class="jg-grid" role="grid" aria-label="장기판">';
  for(var dr=0;dr<10;dr++)for(var df=0;df<9;df++){
    var r=flip?9-dr:dr,f=flip?8-df:df,sq=r*9+f,p=st.b[sq];
    var cls='jg-cell';
    if(sq===jg.sel)cls+=' sel';
    if(jg.last&&sq===jg.last.from)cls+=' last-from';
    if(jg.last&&sq===jg.last.to)cls+=' last-to';
    if(jg.anim&&jg.anim.capSq===sq)cls+=' cap-flash';
    var inner='<span class="jg-mark"></span>';
    if(p)inner+=jgPieceHtml(p,jg.glyph,sq===checkSq?'in-check':'');
    if(jg.targets.indexOf(sq)>-1)
      inner+=p?'<span class="jg-ring"></span>':'<span class="jg-dot"></span>';
    html+='<button type="button" class="'+cls+'" data-jg="'+sq+'" aria-label="'+
      jgSqName(sq)+(p?' '+(jgSide(p)==='cho'?'초 ':'한 ')+jgPieceName(p):' 빈 칸')+'">'+inner+'</button>';
  }
  html+='</div></div></div></div>';
  html+='<aside class="jg-side">'+
    '<div class="jg-head"><div class="t">將棋 <span>· 장기</span></div>'+
    '<div class="m">'+modeText+'</div></div>'+
    jgPlayerCard(topSide,'opp')+
    '<div class="jg-msg-slot" id="jgMsgSlot"></div>'+
    jgPlayerCard(bottomSide,'me')+
    '<div class="jg-action-slot" id="jgActionSlot"></div>'+
    '<div class="jg-foot" id="jgFoot">'+
      '<button type="button" data-jg-act="restart">다시</button>'+
      '<button type="button" data-jg-act="setup">설정</button>'+
      '<button type="button" data-jg-act="help">방법</button>'+
      '<button type="button" data-jg-act="kibo">기보</button>'+
      '<button type="button" data-jg-act="glyph" class="'+(jg.glyph==='hanja'?'on':'')+'">'+(jg.glyph==='hanja'?'한자':'한글')+'</button>'+
      '<button type="button" data-jg-act="sound" class="'+(jg.sound?'on':'')+'" aria-pressed="'+jg.sound+'">소리 '+(jg.sound?'켬':'끔')+'</button>'+
      '<button type="button" data-jg-act="leave">나가기</button>'+
    '</div>'+
    '<div class="jg-kibo"><h4>기보</h4>'+jgKiboHtml(5)+'</div>'+
    '</aside></div>';
  var msgBox=$('ngMsg'),actBox=$('ngActions');
  if(msgBox&&$('ngArea').contains(msgBox))$('ngGame').insertBefore(msgBox,$('ngArea'));
  if(actBox&&$('ngArea').contains(actBox)&&$('ngLog'))$('ngLog').before(actBox);
  ngArea(html);
  var msgSlot=$('jgMsgSlot'),actSlot=$('jgActionSlot');
  if(msgSlot&&msgBox)msgSlot.appendChild(msgBox);
  if(actSlot&&actBox)actSlot.appendChild(actBox);
  $('ngArea').querySelectorAll('[data-jg]').forEach(function(b){
    b.addEventListener('click',function(){ jgTap(+b.dataset.jg); });
  });
  $('jgFoot').querySelectorAll('[data-jg-act]').forEach(function(b){
    b.addEventListener('click',function(){
      var kind=b.getAttribute('data-jg-act');
      if(kind==='help')jgHelpOverlay();
      else if(kind==='kibo')jgKiboOverlay();
      else if(kind==='glyph'){
        jg.glyph=jg.glyph==='hanja'?'ko':'hanja';
        ngMsg(jg.glyph==='hanja'?'전통 한자 기물로 바꿨어. 초 楚·車·包, 한 漢·俥·炮야.':'한글 기물로 바꿨어.');
        jgRender();
      }
      else if(kind==='sound'){ jg.sound=!jg.sound; if(jg.sound)jgSound('move'); jgRender(); }
      else jgConfirmDialog(kind);
    });
  });
  var aiTurn=jg.mode==='solo'&&st.turn!==jg.human&&!jg.over;
  var acts=[];
  if(jg.over){
    acts.push({label:'한 판 더',cls:'primary',sub:'같은 설정',fn:function(){ ngStartCurrent(); }});
    if(jg.history.length)acts.push({label:'무르기',sub:'되돌리기',fn:jgUndo});
  }else{
    var canPass=jgIsHumanTurn()&&!jgInCheck(st,st.turn)&&!jgFacing(st);
    acts.push({label:'한 수 쉼',sub:canPass?'차례 넘기기':'장군 중 불가',
      disabled:!canPass,fn:function(){ jgDoMove({pass:true}); }});
    acts.push({label:'무르기',sub:jg.mode==='solo'?'두 수 취소':'한 수 취소',
      disabled:!jg.history.length||aiTurn,fn:jgUndo});
    acts.push({label:'기권',cls:'danger',disabled:aiTurn,
      fn:function(){ jgConfirmDialog('resign'); }});
  }
  ngActions(acts);
  jgPlayAnim(flip);
}
function jgPlayAnim(flip){
  if(!jg.anim)return;
  var anim=jg.anim;jg.anim=null;
  if(anim.from===undefined)return;
  var grid=$('ngArea').querySelector('.jg-grid');
  var el=$('ngArea').querySelector('[data-jg="'+anim.to+'"] .jg-pc');
  if(!grid||!el)return;
  var cellW=grid.clientWidth/9,cellH=grid.clientHeight/10;
  var ff=anim.from%9,fr=(anim.from/9)|0,tf=anim.to%9,tr=(anim.to/9)|0;
  var dx=((flip?8-ff:ff)-(flip?8-tf:tf))*cellW;
  var dy=((flip?9-fr:fr)-(flip?9-tr:tr))*cellH;
  el.classList.add('moving');
  el.style.transform='translate('+dx+'px,'+dy+'px) scale(1.08)';
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    el.style.transform='';
    setTimeout(function(){ el.classList.remove('moving'); },300);
  }); });
}
function jgTap(sq){
  if(!jgIsHumanTurn())return;
  var st=jg.st,p=st.b[sq];
  if(jg.sel>-1&&jg.targets.indexOf(sq)>-1){
    var m=jgLegal(st,st.turn).filter(function(x){
      return x.from===jg.sel&&x.to===sq;
    })[0];
    if(m)jgDoMove(m);
    return;
  }
  if(p&&jgSide(p)===st.turn){
    jg.sel=sq;
    jg.targets=jgLegal(st,st.turn)
      .filter(function(x){ return x.from===sq; })
      .map(function(x){ return x.to; });
    jgSound('select');
  }else{ jg.sel=-1; jg.targets=[]; }
  jgRender();
}
function jgSnapshot(){
  jg.history.push(JSON.stringify({st:jg.st,last:jg.last,reps:jg.reps,moveNo:jg.moveNo,kibo:jg.kibo}));
}
function jgDoMove(m){
  var st=jg.st,side=st.turn;
  var wasCheck=jgInCheck(st,side)||jgFacing(st);
  jgSnapshot();
  var desc,cap=null;
  if(m.pass){
    desc='한 수 쉼';
    jg.last=null;jg.anim=null;
  }else{
    var p=st.b[m.from];cap=st.b[m.to];
    desc=jgPieceName(p)+' '+jgSqName(m.from)+'→'+jgSqName(m.to)
      +(cap?' · '+jgPieceName(cap)+' 잡음':'');
    jg.last={from:m.from,to:m.to};
    jg.anim={from:m.from,to:m.to,capSq:cap?m.to:-1};
  }
  jg.st=jgApply(st,m);
  jg.sel=-1;jg.targets=[];
  jg.kibo.push(desc);
  var who=jg.mode==='local'?(side==='cho'?'초':'한')
    :(side===jg.human?'나':'AI');
  ngLog(who+' '+desc);
  if(side==='han')jg.moveNo++;
  var key=jgPosKey(jg.st);
  jg.reps[key]=(jg.reps[key]||0)+1;
  var facing=jgFacing(jg.st),check=jgInCheck(jg.st,jg.st.turn);
  var ended=jgCheckEnd();
  if(m.pass)jgSound('pass');
  else if(ended)jgSound(jg.mode==='local'||jg.winner===jg.human?'win':'lose');
  else if(facing||check)jgSound('check');
  else if(cap)jgSound('capture');
  else jgSound('move');
  if(ended){ jgRender(); return; }
  var turnName=jg.mode==='local'?(jg.st.turn==='cho'?'초':'한')
    :(jg.st.turn===jg.human?'내':'AI');
  var note='';
  if(wasCheck&&!m.pass)note=' <b>멍군!</b> 장군을 풀었어.';
  ngMsg(who+' '+desc+'.'+note+' <b>'+turnName+'</b> 차례'+
    (facing?' · <b>빅장!</b> 궁이 마주 봤어. 풀어야 해.'
      :check?' · <b>장군!</b>':'.'));
  jgRender();
  if(jg.mode==='solo'&&jg.st.turn!==jg.human)ngLater(jgAiTurn,560);
}
function jgAiTurn(){
  if(!jg||jg.over||jg.st.turn===jg.human)return;
  ngMsg('AI가 생각 중이야…');
  jgRender();
  ngLater(function(){
    if(!jg||jg.over||jg.st.turn===jg.human)return;
    var m=jgAiPick(jg.st,jg.diff);
    if(m)jgDoMove(m);
    else jgFinish(jg.human,'외통');
  },60);
}
function jgCheckEnd(){
  var st=jg.st,legal=jgLegal(st,st.turn);
  var inCheck=jgInCheck(st,st.turn)||jgFacing(st);
  if(!legal.length&&inCheck){
    jgFinish(jgOpp(st.turn),jgFacing(st)&&!jgInCheck(st,st.turn)?'빅장 외통':'외통');
    return true;
  }
  if(jg.reps[jgPosKey(st)]>=3){
    var cs=jgScore(st,'cho'),hs=jgScore(st,'han');
    jgFinish(cs>hs?'cho':'han','같은 국면 3회 반복, 점수 판정 (초 '+cs.toFixed(1)+' : 한 '+hs.toFixed(1)+')');
    return true;
  }
  return false;
}
function jgFinish(winner,reason){
  jg.over=true;jg.winner=winner;
  var wname=jg.mode==='local'?(winner==='cho'?'초':'한')
    :(winner===jg.human?'나':'AI');
  var title=wname+' 승리!';
  var body='<p>'+reason+'으로 끝났어. 최종 점수 초 '+
    jgScore(jg.st,'cho').toFixed(1)+'점 : 한 '+jgScore(jg.st,'han').toFixed(1)+'점이야.</p>';
  ngMsg('<b>'+wname+'</b> 승리 · '+reason);
  ngLog(title+' ('+reason+')');
  jgRender();
  ngLater(function(){
    showOverlay('<div class="jg-pop"><div class="pop-pieces">'+
      jgMiniHtml(winner==='cho'?'K':'k',jg.glyph,'lg')+
      jgMiniHtml(winner==='cho'?'R':'r',jg.glyph,'lg')+'</div>'+
      '<h3>'+esc(title)+'</h3>'+body+
      '<div class="row-btns"><button class="primary" id="jgWinAgain">한 판 더</button>'+
      '<button id="jgWinView">판 보기</button>'+
      '<button id="jgWinHub">보드방앗간으로</button></div></div>');
    $('jgWinAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
    $('jgWinView').addEventListener('click',hideOverlay);
    $('jgWinHub').addEventListener('click',function(){ ngGameId++; ngClearTimers(); hideOverlay(); showView('hub'); });
  },850);
}
function jgUndo(){
  if(!jg.history.length)return;
  if(jg.mode==='solo'&&jg.st.turn!==jg.human&&!jg.over)return;
  var steps=jg.mode==='solo'?(jg.st.turn===jg.human&&jg.history.length>=2?2:1):1;
  var snap=null;
  for(var i=0;i<steps;i++)snap=jg.history.pop();
  var s=JSON.parse(snap);
  jg.st=s.st;jg.last=s.last;jg.reps=s.reps;jg.moveNo=s.moveNo;jg.kibo=s.kibo||[];
  jg.over=false;jg.winner=null;jg.sel=-1;jg.targets=[];jg.anim=null;
  jgSound('undo');
  ngMsg('무르기 했어. <b>'+(jg.mode==='local'?(jg.st.turn==='cho'?'초':'한'):'내')+'</b> 차례야.');
  jgRender();
  if(jg.mode==='solo'&&jg.st.turn!==jg.human)ngLater(jgAiTurn,560);
}
function jgToSetup(){
  ngGameId++;ngClearTimers();hideOverlay();
  $('ngGame').hidden=true;$('ngSetup').hidden=false;window.scrollTo(0,0);
}
function jgLeave(){
  ngGameId++;ngClearTimers();hideOverlay();showView('hub');
}
function jgConfirmDialog(kind){
  var inProgress=jg&&jg.history.length>0&&!jg.over;
  if(kind==='resign'&&!inProgress){
    jgFinish(jgOpp(jg.mode==='local'?jg.st.turn:jg.human),'기권');return;
  }
  if(kind!=='resign'&&!inProgress){
    if(kind==='restart')ngStartCurrent();
    else if(kind==='setup')jgToSetup();
    else jgLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',
    leave:'보드방앗간으로 나갈까?',resign:'기권할까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기',resign:'기권하기'};
  var desc=kind==='resign'?'지금 기권하면 상대 승리로 끝나.'
    :'진행 중인 대국이 끝나고 지금 판이 사라져.';
  showOverlay('<div class="jg-pop"><div class="pop-pieces">'+
    jgMiniHtml('K',jg.glyph,'lg')+jgMiniHtml('k',jg.glyph,'lg')+'</div>'+
    '<h3>'+titles[kind]+'</h3><p style="text-align:center">'+desc+'</p>'+
    '<div class="row-btns"><button class="primary" id="jgConfirmYes">'+labels[kind]+'</button>'+
    '<button id="jgConfirmNo">계속하기</button></div></div>');
  $('jgConfirmNo').addEventListener('click',hideOverlay);
  $('jgConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart')ngStartCurrent();
    else if(kind==='setup')jgToSetup();
    else if(kind==='leave')jgLeave();
    else jgFinish(jgOpp(jg.mode==='local'?jg.st.turn:jg.human),'기권');
  });
}
function jgHelpOverlay(){
  showOverlay('<div class="jg-pop"><h3>장기 게임 방법</h3>'+
    '<ul style="list-style:none;padding-left:0;text-align:left;margin:8px 0 4px">'+jgRulesHtml()+'</ul>'+
    '<div class="row-btns"><button class="primary" id="jgHelpClose">닫기</button></div></div>');
  $('jgHelpClose').addEventListener('click',hideOverlay);
}
function jgKiboOverlay(){
  showOverlay('<div class="jg-pop"><h3>기보</h3>'+
    '<div class="kibo-list">'+jgKiboHtml(0)+'</div>'+
    '<div class="row-btns"><button class="primary" id="jgKiboClose">닫기</button></div></div>');
  $('jgKiboClose').addEventListener('click',hideOverlay);
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden)return;
  if(!$('viewNg').classList.contains('jg-mode'))return;
  if(!jg||jg.over||!jg.history.length||$('ngGame').hidden)return;
  e.preventDefault();e.stopPropagation();
  jgConfirmDialog('leave');
},true);

ngOpenGame('janggi');
