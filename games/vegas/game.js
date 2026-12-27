/* ================= 라스베가스 ================= */
var vg=null;
NG.vegas={
  name:'라스베가스',desc:'주사위를 카지노에 걸어 돈을 쓸어가는 영역 싸움. 동점이면 둘 다 못 받아.',
  players:'2~5명',min:2,max:5,time:'한 판 20분',genreLabel:'주사위',genres:'주사위 운빨',art:'a-vegas',
  svg:'<text x="60" y="34" text-anchor="middle" font-size="19" font-weight="700" fill="#fff" font-family="Cinzel,serif" letter-spacing="3">VEGAS</text>'+
      '<circle cx="34" cy="66" r="17" fill="#ff5d8f"/><circle cx="28" cy="60" r="3.4" fill="#fff"/><circle cx="40" cy="72" r="3.4" fill="#fff"/>'+
      '<circle cx="66" cy="66" r="17" fill="#ffd166"/><circle cx="59" cy="59" r="3.2" fill="#fff"/><circle cx="73" cy="59" r="3.2" fill="#fff"/><circle cx="66" cy="66" r="3.2" fill="#fff"/><circle cx="59" cy="73" r="3.2" fill="#fff"/><circle cx="73" cy="73" r="3.2" fill="#fff"/>'+
      '<circle cx="94" cy="66" r="14" fill="#3ee6c4"/><circle cx="89" cy="61" r="2.8" fill="#fff"/><circle cx="99" cy="71" r="2.8" fill="#fff"/>',
  setupArt:function(){
    var dice=[1,2,3,4,5].map(function(v,i){
      return vgDieHtml(v,i,'width:44px;height:44px');
    }).join('');
    return '<div class="vg-setup-art"><div class="vg-neon-sign">LAS VEGAS</div>'+
      '<div class="vg-neon-sub">★ NEON STRIP ★</div>'+
      '<div class="vg-setup-dice">'+dice+'</div>'+
      '<div class="vg-setup-cap">알록달록한 주사위를 6개 카지노에 올려서 점수 카드를 쓸어 가</div></div>';
  },
  setup:[ngCountField(2,5,3,'4라운드 진행해. 2인전은 중립 주사위 2개가 같이 굴러가.'),ngDiffField()],
  rules:[
    '카지노 6곳(1~6번)에 점수 카드가 걸려 있어. 각자 주사위 8개를 들고 시작해.',
    '내 차례에 남은 주사위를 전부 굴리고, <b>같은 눈끼리 한 카지노에</b> 올려. 고른 눈의 주사위는 전부 올려야 해.',
    '모두 주사위를 다 올리면 정산해. 카지노마다 주사위가 <b>가장 많은 사람</b>부터 큰 점수 카드를 가져가.',
    '<b>주사위 개수가 동점이면 둘 다 제외</b>돼. 상대와 같은 개수를 맞춰서 점수를 못 받게 하는 게 핵심이야.',
    '4라운드 합계가 가장 많은 사람이 승리. 2인전에서는 중립 주사위 2개도 같이 굴려서 같은 눈과 함께 올려.'
  ],
  rulesHtml:function(){
    var D=function(v,i){ return vgDieHtml(v,i,'width:30px;height:30px'); };
    var rows=[
      [D(1,0)+D(2,1)+D(3,2),'카지노 6곳(1~6번)에 점수 카드가 걸려 있어. 각자 <b>주사위 8개</b>로 시작해.'],
      [D(4,0)+D(4,0)+D(4,0),'내 차례에 남은 주사위를 전부 굴리고, <b>같은 눈끼리 한 카지노에</b> 올려. 고른 눈은 전부 올려야 해.'],
      [D(6,1)+D(6,1)+D(6,2),'정산 때는 카지노마다 주사위가 <b>가장 많은 사람</b>부터 큰 점수 카드를 가져가.'],
      [D(5,0)+D(5,0)+D(5,1)+D(5,1),'<b>개수가 동점이면 둘 다 제외</b>돼. 상대와 같은 개수를 맞춰서 못 받게 하는 게 핵심이야.'],
      [D(3,3)+D(3,3),'<b>4라운드</b> 합계가 가장 많은 사람이 승리. 2인전은 중립 주사위 2개가 같이 굴러가.']
    ];
    return rows.map(function(r){
      return '<li class="vg-rule"><span class="ric">'+r[0]+'</span><span>'+r[1]+'</span></li>';
    }).join('');
  },
  start:function(opts){
    var count=+opts.count;
    vg={count:count,diff:+opts.diff,round:0,over:false,sound:true,
        settle:null,history:[],lastPlaced:0,dealAnim:false,rollAnim:false,
        players:ngPlayerNames(count).map(function(n,i){
          return {name:n,isAI:i>0,money:0,diceLeft:8,whiteLeft:count===2?2:0};
        })};
    vgStartRound();
  }
};
function vgStartRound(){
  vg.round++;
  vg.settle=null; vg.lastPlaced=0; vg.dealAnim=true;
  ngLater(function(){ if(vg) vg.dealAnim=false; },900);
  vg.casinos=[];
  for(var c=1;c<=6;c++){
    var bills=[],total=0;
    while(total<5){
      var bill=1+Math.floor(Math.random()*9);
      bills.push(bill); total+=bill;
    }
    bills.sort(function(a,b){ return b-a; });
    vg.casinos.push({num:c,bills:bills,counts:vg.players.map(function(){ return 0; }),neutral:0});
  }
  vg.players.forEach(function(p){
    p.diceLeft=8; p.whiteLeft=vg.count===2?2:0;
  });
  vg.turn=0;
  vg.rolled=null;
  ngLog(vg.round+'라운드 시작');
  ngMsg('<b>'+vg.round+'라운드</b> 시작! 주사위를 굴려.');
  vgRender();
  vgTurn();
}
function vgTurn(){
  if(vg.over) return;
  var anyLeft=vg.players.some(function(p){ return p.diceLeft+p.whiteLeft>0; });
  if(!anyLeft){ vgSettle(); return; }
  while(vg.players[vg.turn].diceLeft+vg.players[vg.turn].whiteLeft===0){
    vg.turn=(vg.turn+1)%vg.count;
  }
  vg.rolled=null;
  vgRender();
  if(vg.turn===0){
    ngActions([]);
  }else{
    ngActions([]);
    ngLater(vgAiTurn,900);
  }
}
function vgRollDice(p){
  var dice=[];
  for(var i=0;i<p.diceLeft;i++) dice.push({v:1+Math.floor(Math.random()*6),white:false});
  for(var j=0;j<p.whiteLeft;j++) dice.push({v:1+Math.floor(Math.random()*6),white:true});
  return dice;
}
function vgHumanRoll(){
  if(vg.over||vg.settle||vg.turn!==0||vg.rolled) return;
  vg.rolled=vgRollDice(vg.players[0]);
  vg.rollAnim=true;
  ngLater(function(){ if(vg) vg.rollAnim=false; },700);
  vgSound('roll');
  ngMsg('굴렸어! <b>같은 눈</b>이나 카지노를 눌러서 올려.');
  vgRender();
  ngActions([]);
}
function vgPlace(playerIdx,value){
  if(vg.turn!==playerIdx||!vg.rolled||!vg.rolled.some(d=>d.v===value)) return;
  var p=vg.players[playerIdx];
  var mine=vg.rolled.filter(function(d){ return d.v===value&&!d.white; }).length;
  var white=vg.rolled.filter(function(d){ return d.v===value&&d.white; }).length;
  var casino=vg.casinos[value-1];
  casino.counts[playerIdx]+=mine;
  casino.neutral+=white;
  p.diceLeft-=mine; p.whiteLeft-=white;
  ngLog(esc(p.name)+'가 '+value+'번 카지노에 주사위 '+mine+'개'+(white?' + 중립 '+white+'개':'')+' 올림');
  vg.lastPlaced=value;
  vgSound('place');
  vg.rolled=null;
  vg.turn=(vg.turn+1)%vg.count;
  // 다음 차례의 입력을 열기 전에 건너뛸 좌석과 주사위 상태를 확정한다.
  vgTurn();
}
function vgAiTurn(){
  if(vg.over||vg.turn===0) return;
  var idx=vg.turn,p=vg.players[idx];
  vg.rolled=vgRollDice(p);
  vg.rollAnim=true;
  ngLater(function(){ if(vg) vg.rollAnim=false; },700);
  vgSound('roll');
  vgRender();
  ngMsg('<b>'+esc(p.name)+'</b>가 주사위를 굴렸어…');
  ngLater(function(){
    var values=[];
    vg.rolled.forEach(function(d){ if(values.indexOf(d.v)===-1) values.push(d.v); });
    var best=null;
    values.forEach(function(v){
      var casino=vg.casinos[v-1];
      var mine=vg.rolled.filter(function(d){ return d.v===v&&!d.white; }).length;
      var white=vg.rolled.filter(function(d){ return d.v===v&&d.white; }).length;
      var money=casino.bills.reduce(function(s,b){ return s+b; },0);
      var myNew=casino.counts[idx]+mine;
      var others=casino.counts.filter(function(_,i){ return i!==idx; }).concat([casino.neutral+white]);
      var maxOther=Math.max.apply(null,others);
      var score=money*0.55+mine*0.7+ngNoise(vg.diff,3.4);
      if(myNew>maxOther) score+=money*0.9;
      else if(myNew===maxOther) score+=money*0.45; // tie-cancel the leader
      else score-=2.2;
      // placing many dice early is costly
      score-=mine*0.35;
      if(!best||score>best.score) best={v:v,score:score};
    });
    ngMsg('<b>'+esc(p.name)+'</b>가 '+best.v+'번 카지노에 올렸어.');
    vgPlace(idx,best.v);
  },850);
}
function vgSettle(){
  var lines=[];
  var gains=vg.players.map(function(){ return 0; });
  var settleRows=[];
  vg.casinos.forEach(function(casino){
    var entries=vg.players.map(function(p,i){ return {idx:i,count:casino.counts[i],name:p.name}; });
    if(vg.count===2) entries.push({idx:-1,count:casino.neutral,name:'중립'});
    var allEntries=entries.slice();
    entries=entries.filter(function(e){ return e.count>0; });
    var bills=casino.bills.slice();
    var paid=[],excluded=[];
    while(bills.length&&entries.length){
      var maxCount=Math.max.apply(null,entries.map(function(e){ return e.count; }));
      var top=entries.filter(function(e){ return e.count===maxCount; });
      entries=entries.filter(function(e){ return e.count!==maxCount; });
      if(top.length===1){
        var bill=bills.shift();
        if(top[0].idx>=0){
          vg.players[top[0].idx].money+=bill;
          gains[top[0].idx]+=bill;
          paid.push({name:top[0].name,idx:top[0].idx,bill:bill,count:maxCount});
        }else paid.push({name:'중립',idx:-1,bill:bill,count:maxCount});
      }else{
        top.forEach(function(e){
          excluded.push({name:e.name,idx:e.idx,count:maxCount});
        });
      }
      // tied: excluded, bill stays for next
    }
    settleRows.push({num:casino.num,paid:paid,excluded:excluded,
      leftover:bills,entries:allEntries.filter(function(e){ return e.count>0; })});
    lines.push(casino.num+'번: '+(paid.length
      ?paid.map(function(x){ return esc(x.name)+' '+x.bill+'만'; }).join(', ')
      :'아무도 못 받음'));
  });
  vg.settle={round:vg.round,rows:settleRows,gains:gains};
  vg.history.push(gains);
  ngLog(vg.round+'라운드 정산 · '+lines.join(' / '));
  vgSound('cash');
  if(vg.round>=4){
    vg.over=true;
    vgRender();
    var rows=vg.players.map(function(p,i){ return {name:p.name,score:p.money,idx:i}; })
      .sort(function(a,b){ return b.score-a.score; });
    var winners=rows.filter(function(r){ return r.score===rows[0].score; });
    ngMsg('<b>'+esc(winners.map(function(w){ return w.name; }).join(', '))+'</b> 승리!');
    vgFinalOverlay(rows,winners);
    return;
  }
  vgRender();
  ngMsg('<b>'+vg.round+'라운드 정산 완료.</b> 카지노별 결과를 확인해.');
  ngActions([{label:(vg.round+1)+'라운드 시작',cls:'primary',
    sub:'내 점수 '+vg.players[0].money+'만',fn:vgStartRound}]);
}
function vgFinalOverlay(rows,winners){
  var title=winners.length>1?'공동 승리!':
    (rows[0].idx===0?'내 승리!':esc(rows[0].name)+' 승리!');
  var rankHtml='<div class="vg-rank">'+rows.map(function(r){
    var rank=1+rows.filter(function(x){ return x.score>r.score; }).length;
    var hist=vg.history.map(function(g,i){ return (i+1)+'R +'+g[r.idx]; }).join(' · ');
    return '<div class="rrow'+(rank===1?' first':'')+'"><span class="rk">'+rank+'위</span>'+
      vgDieHtml(rank===1?6:3,r.idx,'width:34px;height:34px')+
      '<span>'+esc(r.name)+(r.idx>0?' (AI)':'')+
      '<span class="hist">'+hist+'</span></span>'+
      '<span class="sc">'+r.score+'<small>만</small></span></div>';
  }).join('')+'</div>';
  showOverlay('<div class="vg-pop"><div class="pop-dice">'+
    [6,5,4].map(function(v,i){ return vgDieHtml(v,i,'width:44px;height:44px'); }).join('')+'</div>'+
    '<h3>'+title+'</h3>'+
    '<p style="text-align:center">4라운드 합계 점수야.</p>'+rankHtml+
    '<div class="row-btns"><button class="primary" id="vgFinalAgain">한 판 더</button>'+
    '<button id="vgFinalSetup">설정으로</button>'+
    '<button id="vgFinalHub">보드방앗간으로</button></div></div>');
  vgSound(rows[0].idx===0?'win':'lose');
  $('vgFinalAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  $('vgFinalSetup').addEventListener('click',vgToSetup);
  $('vgFinalHub').addEventListener('click',vgLeave);
}
/* ---- vegas graphics helpers (pip layout shared with yacht dice) ---- */
var VG_CASINOS=[
  null,
  {name:'스타',en:'STAR',ac:'#ff5d8f'},
  {name:'팰리스',en:'PALACE',ac:'#ffd166'},
  {name:'오아시스',en:'OASIS',ac:'#3ee6c4'},
  {name:'로열',en:'ROYAL',ac:'#b388ff'},
  {name:'플라밍고',en:'FLAMINGO',ac:'#ff8a66'},
  {name:'다이아몬드',en:'DIAMOND',ac:'#5ec8ff'}
];
var VG_COLORS=[
  {c:'#ef476f',c2:'#ff8fab',c3:'#c9184a'},
  {c:'#06b48a',c2:'#3ee6c4',c3:'#04785c'},
  {c:'#f2b705',c2:'#ffd166',c3:'#c98d04'},
  {c:'#9b5de5',c2:'#c39bff',c3:'#6d28c9'},
  {c:'#3a86ff',c2:'#7ab8ff',c3:'#1d5fd1'}
];
function vgDieHtml(v,playerIdx,style,cls){
  var col=playerIdx<0?null:VG_COLORS[playerIdx%VG_COLORS.length];
  var st=(style?style+';':'')+(col?'--c:'+col.c+';--c2:'+col.c2+';--c3:'+col.c3:'');
  return '<span class="vg-die'+(playerIdx<0?' neutral':'')+(cls?' '+cls:'')+'"'+
    (st?' style="'+st+'"':'')+' role="img" aria-label="주사위 '+v+'">'+ytPipsHtml(v)+'</span>';
}
function vgBillHtml(bill,opts){
  opts=opts||{};
  return '<span class="vg-bill'+(opts.cls?' '+opts.cls:'')+'"'+
    (opts.style?' style="'+opts.style+'"':'')+'>'+bill+'<small>만</small></span>';
}
/* ---- sound (WebAudio synth, mute toggle) ---- */
var vgAudioCtx=null;
function vgSound(kind){
  if(!vg||!vg.sound) return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    if(!vgAudioCtx) vgAudioCtx=new AC();
    var ctx=vgAudioCtx;
    if(ctx.state==='suspended') ctx.resume();
    var t=ctx.currentTime;
    function noise(dur,freq,gain,delay,type){
      var len=Math.max(1,Math.floor(ctx.sampleRate*dur));
      var buf=ctx.createBuffer(1,len,ctx.sampleRate);
      var d=buf.getChannelData(0);
      for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
      var src=ctx.createBufferSource(); src.buffer=buf;
      var f=ctx.createBiquadFilter(); f.type=type||'bandpass'; f.frequency.value=freq; f.Q.value=0.9;
      var g=ctx.createGain(); var st=t+(delay||0);
      g.gain.setValueAtTime(gain,st);
      g.gain.exponentialRampToValueAtTime(0.001,st+dur);
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(st);
    }
    function tone(freq,dur,gain,delay,type){
      var o=ctx.createOscillator(); o.type=type||'sine'; o.frequency.value=freq;
      var g=ctx.createGain(); var st=t+(delay||0);
      g.gain.setValueAtTime(0.0001,st);
      g.gain.exponentialRampToValueAtTime(gain,st+0.015);
      g.gain.exponentialRampToValueAtTime(0.0001,st+dur);
      o.connect(g); g.connect(ctx.destination); o.start(st); o.stop(st+dur+0.05);
    }
    if(kind==='roll'){ noise(0.07,1800,0.22,0); noise(0.07,1400,0.2,0.09); noise(0.08,2100,0.18,0.18); tone(320,0.08,0.12,0.2,'triangle'); }
    else if(kind==='place'){ noise(0.06,1200,0.28,0); tone(520,0.09,0.12,0.02,'triangle'); }
    else if(kind==='cash'){ tone(1320,0.14,0.14,0); tone(1760,0.2,0.14,0.09); noise(0.08,5200,0.08,0.02,'highpass'); }
    else if(kind==='win'){ [523,659,784,1046].forEach(function(f,i){ tone(f,0.26,0.15,i*0.11,'triangle'); }); }
    else if(kind==='lose'){ [392,330,262].forEach(function(f,i){ tone(f,0.28,0.13,i*0.13,'triangle'); }); }
  }catch(e){ /* 소리는 없어도 게임 진행에 영향 없음 */ }
}
function vgCasinoHtml(casino,placeable){
  var meta=VG_CASINOS[casino.num];
  var total=casino.bills.reduce(function(s,b){ return s+b; },0);
  var entries=vg.players.map(function(p,i){ return {idx:i,name:p.name,count:casino.counts[i]}; });
  if(vg.count===2) entries.push({idx:-1,name:'중립',count:casino.neutral});
  var counts=entries.map(function(e){ return e.count; }).filter(function(c){ return c>0; });
  var groups=entries.filter(function(e){ return e.count>0; })
    .sort(function(a,b){ return b.count-a.count; })
    .map(function(e){
      var tied=counts.filter(function(c){ return c===e.count; }).length>1;
      var col=e.idx<0?'#b9b3d8':VG_COLORS[e.idx%VG_COLORS.length].c;
      var dice='';
      for(var k=0;k<e.count;k++){
        dice+=vgDieHtml(casino.num,e.idx,'--d:'+(k*55)+'ms','pop');
      }
      return '<div class="vg-group'+(tied?' tied':'')+'">'+
        '<span class="gname"><i style="--c:'+col+'"></i>'+esc(e.name)+'</span>'+
        '<span class="gdice">'+dice+'</span>'+
        '<span class="gcount">×'+e.count+'</span>'+
        (tied?'<span class="vg-tied-badge">동점</span>':'')+
        '</div>';
    }).join('');
  var bills=casino.bills.map(function(b,k){
    return vgBillHtml(b,{cls:vg.dealAnim?'deal':'',
      style:'--d:'+((casino.num-1)*90+k*70)+'ms'});
  }).join('');
  var inner='<span class="vg-sign" style="--ac:'+meta.ac+'">'+
    vgDieHtml(casino.num,-1,'','badge-die')+
    '<span><span class="nm">'+meta.name+'</span>'+
    '<span class="sub">'+casino.num+' · '+meta.en+'</span></span>'+
    '<span class="total">'+total+'만<small>점수 카드 합계</small></span></span>'+
    '<span class="vg-bills" style="display:flex">'+bills+'</span>'+
    '<span class="vg-groups" style="display:flex">'+
    (groups||'<span class="vg-empty">아직 아무도 안 올렸어</span>')+'</span>';
  var cls='vg-casino'+(placeable?' placeable':'')+
    (vg.lastPlaced===casino.num?' just-placed':'');
  var style='--ac:'+meta.ac;
  if(placeable){
    return '<button type="button" class="'+cls+'" style="'+style+'" data-vg-casino="'+casino.num+'"'+
      ' aria-label="'+casino.num+'번 '+meta.name+' 카지노에 주사위 올리기">'+inner+'</button>';
  }
  return '<div class="'+cls+'" style="'+style+'">'+inner+'</div>';
}
function vgDockHtml(){
  var me=vg.players[0];
  var head='<div class="vg-dock-head">';
  var body='';
  if(vg.settle){
    head+='<span class="t">'+vg.round+'라운드 정산</span>'+
      '<span class="hint">카지노별 결과를 아래에서 확인해</span>';
    body='<div class="idle-dice">'+[6,5,4,3].map(function(v,i){
      return vgDieHtml(v,i);
    }).join('')+'</div>';
  }else if(vg.rolled){
    var p=vg.players[vg.turn];
    var values=[];
    vg.rolled.forEach(function(d){ if(values.indexOf(d.v)===-1) values.push(d.v); });
    values.sort(function(a,b){ return a-b; });
    head+='<span class="t">'+esc(p.name)+'의 주사위</span>'+
      '<span class="hint">'+(vg.turn===0
        ?'같은 눈을 눌러서 그 카지노에 한꺼번에 올려'
        :'어디에 올릴지 고르는 중이야')+'</span>';
    body='<div class="vg-roll-groups">'+values.map(function(v){
      var dice=vg.rolled.filter(function(d){ return d.v===v; });
      var mine=dice.filter(function(d){ return !d.white; }).length;
      var white=dice.length-mine;
      var diceHtml=dice.map(function(d,k){
        return vgDieHtml(d.v,d.white?-1:vg.turn,'--d:'+(k*60)+'ms',
          vg.rollAnim?'rolling':'');
      }).join('');
      var lab='<span class="lab"><b>'+v+'번</b> '+VG_CASINOS[v].name+'에 '+
        (mine?mine+'개':'')+(mine&&white?' + ':'')+(white?'중립 '+white+'개':'')+'</span>';
      var inner='<span class="dice">'+diceHtml+'</span>'+lab;
      var style='--ac:'+VG_CASINOS[v].ac;
      return vg.turn===0
        ?'<button type="button" class="vg-roll-group" style="'+style+'" data-vg="'+v+'"'+
          ' aria-label="'+v+'번 카지노에 주사위 '+dice.length+'개 올리기">'+inner+'</button>'
        :'<span class="vg-roll-group" style="'+style+'">'+inner+'</span>';
    }).join('')+'</div>';
  }else if(vg.turn===0){
    head+='<span class="t">내 차례</span>'+
      '<span class="hint">남은 주사위를 전부 굴려</span>';
    var idle='';
    for(var i=0;i<me.diceLeft;i++) idle+=vgDieHtml(1+(i%6),0);
    for(var j=0;j<me.whiteLeft;j++) idle+=vgDieHtml(1+(j%6),-1);
    body='<div class="idle-dice" style="margin-bottom:9px">'+idle+'</div>'+
      '<button type="button" class="vg-roll-btn" id="vgRollBtn">주사위 굴리기'+
      '<small>남은 주사위 '+me.diceLeft+'개'+
      (vg.count===2?' + 중립 '+me.whiteLeft+'개':'')+'</small></button>';
  }else{
    var cur=vg.players[vg.turn];
    head+='<span class="t">'+esc(cur.name)+' 차례</span>'+
      '<span class="hint">주사위를 굴리는 중이야</span>';
    var aiIdle='';
    for(var a=0;a<cur.diceLeft;a++) aiIdle+=vgDieHtml(1+(a%6),vg.turn);
    body='<div class="idle-dice">'+aiIdle+'</div>';
  }
  head+='<span class="round">'+vg.round+' / 4 라운드</span></div>';
  return '<div class="vg-dock">'+head+body+'</div>';
}
function vgSettleHtml(){
  if(!vg.settle) return '';
  var st=vg.settle;
  var rows=st.rows.map(function(r,k){
    var meta=VG_CASINOS[r.num];
    var lines=[];
    if(r.paid.length){
      lines.push(r.paid.map(function(x){
        return '<span class="win-name">'+esc(x.name)+'</span> 주사위 '+x.count+'개 → <b>'+x.bill+'만</b>';
      }).join('<br>'));
    }
    if(r.excluded.length){
      lines.push(r.excluded.map(function(x){ return esc(x.name); }).join(', ')+
        '는 주사위 '+r.excluded[0].count+'개 동점이라 제외됐어');
    }
    if(!r.entries.length) lines.push('아무도 주사위를 안 올려서 점수 카드가 남았어');
    else if(r.leftover.length&&r.paid.length) lines.push('남은 점수 카드 '+r.leftover.join(', ')+'만은 아무도 못 받았어');
    else if(!r.paid.length&&r.entries.length) lines.push('동점 제외로 아무도 점수 카드를 못 받았어');
    return '<div class="vg-srow" style="--ac:'+meta.ac+';--d:'+(k*90)+'ms">'+
      '<div class="head">'+vgDieHtml(r.num,-1)+
      '<span class="nm">'+r.num+'번 '+meta.name+'</span></div>'+
      '<div class="line">'+lines.join('<br>')+'</div></div>';
  }).join('');
  var gains=vg.players.map(function(p,i){
    return '<div class="vg-gain"><div class="nm">'+esc(p.name)+' 이번 라운드</div>'+
      '<div class="amt">+'+st.gains[i]+'만</div>'+
      '<div class="tot">누적 '+p.money+'만</div></div>';
  }).join('');
  return '<div class="vg-settle"><h4>'+st.round+'라운드 정산</h4>'+
    '<div class="cap">주사위가 가장 많은 사람부터 큰 점수 카드를 가져가고, 동점이면 둘 다 제외돼.</div>'+
    '<div class="vg-srows">'+rows+'</div>'+
    '<div class="vg-gains">'+gains+'</div></div>';
}
function vgRender(){
  if(!vg) return;
  var placeableValues=[];
  if(vg.rolled&&vg.turn===0){
    vg.rolled.forEach(function(d){
      if(placeableValues.indexOf(d.v)===-1) placeableValues.push(d.v);
    });
  }
  var players='<div class="vg-players">'+vg.players.map(function(p,i){
    var active=vg.turn===i&&!vg.over&&!vg.settle;
    var done=p.diceLeft+p.whiteLeft===0;
    var col=VG_COLORS[i%VG_COLORS.length].c;
    return '<div class="vg-pchip'+(active?' active':'')+(done&&!vg.settle?' done':'')+'" style="--c:'+col+'">'+
      vgDieHtml(6,i)+
      '<span class="who"><span class="nm">'+esc(p.name)+
      (i===0?'<em>나</em>':'<em>AI</em>')+(active?'<span class="vg-turn">차례</span>':'')+'</span>'+
      '<span class="sub">주사위 '+p.diceLeft+'개'+
      (vg.count===2?' · 중립 '+p.whiteLeft+'개':'')+'</span></span>'+
      '<span class="money">'+p.money+'<small>만</small></span></div>';
  }).join('')+'</div>';
  var html='<div class="vg-tools">'+
    '<button type="button" class="vg-tool" id="vgHelpBtn">게임 방법</button>'+
    '<button type="button" class="vg-tool'+(vg.sound?' on':'')+'" id="vgSoundBtn" aria-pressed="'+vg.sound+'">소리 '+(vg.sound?'켜짐':'꺼짐')+'</button>'+
    '</div>'+players+
    '<div class="vg-grid">'+vg.casinos.map(function(casino){
      return vgCasinoHtml(casino,placeableValues.indexOf(casino.num)>-1);
    }).join('')+'</div>'+
    vgDockHtml()+vgSettleHtml()+
    '<div class="vg-foot" id="vgFoot">'+
    '<button type="button" id="vgRestartBtn">다시 시작</button>'+
    '<button type="button" id="vgSetupBtn">설정으로</button>'+
    '<button type="button" id="vgHubBtn">보드방앗간으로</button></div>';
  ngArea(html);
  document.querySelectorAll('#vgFoot').forEach(function(el){
    if(!$('ngArea').contains(el)) el.remove();
  });
  var foot=$('vgFoot');
  if(foot&&$('ngLog')) $('ngLog').before(foot);
  $('vgHelpBtn').addEventListener('click',vgHelpOverlay);
  $('vgSoundBtn').addEventListener('click',function(){
    vg.sound=!vg.sound; vgRender();
  });
  var rollBtn=$('vgRollBtn');
  if(rollBtn) rollBtn.addEventListener('click',vgHumanRoll);
  $('ngArea').querySelectorAll('[data-vg]').forEach(function(b){
    b.addEventListener('click',function(){
      if(vg.turn!==0||!vg.rolled) return;
      vgPlace(0,+b.dataset.vg);
    });
  });
  $('ngArea').querySelectorAll('[data-vg-casino]').forEach(function(b){
    b.addEventListener('click',function(){
      if(vg.turn!==0||!vg.rolled) return;
      vgPlace(0,+b.dataset.vgCasino);
    });
  });
  $('vgRestartBtn').addEventListener('click',function(){ vgConfirmDialog('restart'); });
  $('vgSetupBtn').addEventListener('click',function(){ vgConfirmDialog('setup'); });
  $('vgHubBtn').addEventListener('click',function(){ vgConfirmDialog('leave'); });
}
function vgToSetup(){
  ngGameId++; ngClearTimers(); hideOverlay();
  $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
}
function vgLeave(){
  ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
}
function vgConfirmDialog(kind){
  if(vg&&vg.over){
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') vgToSetup();
    else vgLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',leave:'보드방앗간으로 나갈까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기'};
  showOverlay('<div class="vg-pop"><div class="pop-dice">'+
    [6,5].map(function(v,i){ return vgDieHtml(v,i,'width:44px;height:44px'); }).join('')+'</div>'+
    '<h3>'+titles[kind]+'</h3>'+
    '<p style="text-align:center">진행 중인 게임이 끝나고 점수가 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="vgConfirmYes">'+labels[kind]+'</button>'+
    '<button id="vgConfirmNo">계속하기</button></div></div>');
  $('vgConfirmNo').addEventListener('click',hideOverlay);
  $('vgConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') vgToSetup();
    else vgLeave();
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('vg-mode')) return;
  if(!vg||vg.over||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  vgConfirmDialog('leave');
},true);
function vgHelpOverlay(){
  var D=function(v,i){ return vgDieHtml(v,i,'width:30px;height:30px'); };
  function row(cards,txt){
    return '<div class="vg-help-row"><span class="ric">'+cards+'</span><span>'+txt+'</span></div>';
  }
  showOverlay('<div class="vg-pop"><h3>라스베가스 게임 방법</h3>'+
    '<div class="vg-help-sec">진행</div>'+
    row(D(1,0)+D(2,1),'카지노 6곳(1~6번)에 점수 카드가 걸려 있어. 각자 <b>주사위 8개</b>로 시작해.')+
    row(D(4,0)+D(4,0)+D(4,0),'내 차례에 남은 주사위를 전부 굴리고, <b>같은 눈끼리 한 카지노에</b> 올려. 고른 눈은 전부 올려야 해.')+
    row(D(3,2)+D(3,2),'2인전에서는 <b>중립 주사위</b> 2개가 같이 굴러가서, 같은 눈과 함께 카지노에 올라가.')+
    '<div class="vg-help-sec">정산</div>'+
    row(D(6,1)+D(6,1)+D(6,2),'모두 주사위를 다 올리면 카지노마다 <b>주사위가 가장 많은 사람</b>부터 큰 점수 카드를 가져가.')+
    row(D(5,0)+D(5,0)+D(5,1)+D(5,1),'<b>개수가 동점이면 둘 다 제외</b>돼. 상대와 같은 개수를 맞춰서 못 받게 하는 게 핵심이야.')+
    row(D(2,3),'<b>4라운드</b> 합계가 가장 많은 사람이 승리해.')+
    '<div class="row-btns"><button class="primary" id="vgHelpClose">닫기</button></div></div>');
  $('vgHelpClose').addEventListener('click',hideOverlay);
}


ngOpenGame('vegas');
