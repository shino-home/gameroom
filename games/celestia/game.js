/* ================= 셀레스티아 ================= */
var ce=null;
var CE_HAZARDS=[
  {key:'cloud',name:'구름',ic:'☁️',bg:'#e3f0fa'},
  {key:'bird',name:'새떼',ic:'🐦',bg:'#e6f4e4'},
  {key:'bolt',name:'번개',ic:'⚡',bg:'#fdf3cf'},
  {key:'pirate',name:'해적',ic:'🏴‍☠️',bg:'#f6e3e3'}
];
var CE_RANGES=[[1,3],[2,4],[3,5],[4,7],[5,8],[6,10],[8,12],[10,15],[14,22]];
var CE_CITIES=[
  {name:'출발 마을',x:9.5,y:68},{name:'풍차 초원',x:19,y:37},{name:'숲속 마을',x:30,y:65},
  {name:'폭포 섬',x:41,y:33},{name:'수정 동굴',x:52,y:61},{name:'고대 신전',x:63,y:31},
  {name:'마법 도서관',x:74,y:57},{name:'천공 궁전',x:84,y:29},{name:'황금 도시',x:91,y:59}
];
function ceHazard(key){ return CE_HAZARDS.filter(function(h){ return h.key===key; })[0]; }
function ceDrawCard(){
  var r=Math.random();
  return r<0.34?'cloud':r<0.62?'bird':r<0.85?'bolt':'pirate';
}
function ceTreasure(city){
  var r=CE_RANGES[city-1];
  return r[0]+Math.floor(Math.random()*(r[1]-r[0]+1));
}
function ceHazardSvg(key){
  if(key==='cloud') return '<svg viewBox="0 0 64 64" aria-hidden="true">'+
    '<path d="M18 42a10 10 0 1 1 3-19.6A13 13 0 0 1 46 26a9 9 0 0 1-1 16z" fill="#b9d6ea" stroke="#7aa8c9" stroke-width="2.5"/>'+
    '<path d="M14 50h22M28 56h24" stroke="#7aa8c9" stroke-width="4" stroke-linecap="round"/></svg>';
  if(key==='bird') return '<svg viewBox="0 0 64 64" aria-hidden="true">'+
    '<path d="M8 26q9-11 18-2 8-10 17-3-8 1-12 7-5-4-11-3-6 0-12 1z" fill="#4a7fb5"/>'+
    '<path d="M22 44q8-10 16-2 7-9 15-3-7 1-11 6-4-3-10-3-5 0-10 2z" fill="#6ba3d4"/>'+
    '<circle cx="47" cy="20" r="2.2" fill="#33536e"/><circle cx="50" cy="38" r="2" fill="#33536e"/></svg>';
  if(key==='bolt') return '<svg viewBox="0 0 64 64" aria-hidden="true">'+
    '<path d="M17 34a10 10 0 1 1 3-19.6A13 13 0 0 1 45 18a9 9 0 0 1-1 16z" fill="#5b6b8c" stroke="#3d4a66" stroke-width="2.5"/>'+
    '<path d="M34 30L22 50h9l-4 12 16-22h-10l6-10z" fill="#ffc53d" stroke="#d9940d" stroke-width="2" stroke-linejoin="round"/></svg>';
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'+
    '<rect x="12" y="8" width="4" height="48" rx="2" fill="#8a5a33"/>'+
    '<path d="M16 10q18-6 34 2-4 8 0 16-16-7-34-2z" fill="#333a4d"/>'+
    '<circle cx="33" cy="19" r="6.5" fill="#fff"/><rect x="29" y="23" width="8" height="5" rx="2" fill="#fff"/>'+
    '<circle cx="30.5" cy="19" r="1.8" fill="#333a4d"/><circle cx="35.5" cy="19" r="1.8" fill="#333a4d"/>'+
    '<path d="M24 34l18 8M42 34l-18 8" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>';
}
function ceCitySvg(n){
  var grass=['#69c46a','#7ccb5e','#4fae62','#57b8a2','#6fc7b8','#c9b458','#8fa8d8','#b79fe0','#e8c84a'][n-1];
  var rock=['#a97c50','#a97c50','#8a6a4a','#7d8a99','#8d7bb8','#b89a68','#7d84b8','#9a86c4','#c49a3a'][n-1];
  var f='';
  if(n===1) f='<rect x="30" y="16" width="15" height="13" rx="2" fill="#fff3d6"/><path d="M27 17l10.5-9L48 17z" fill="#d84a3a"/>'+
    '<rect x="55" y="19" width="12" height="10" rx="2" fill="#ffe9c4"/><path d="M52 20l9-8 9 8z" fill="#e8843a"/>'+
    '<rect x="35" y="21" width="5" height="8" fill="#8a5a33"/>';
  else if(n===2) f='<path d="M44 30l3-20h6l3 20z" fill="#fff3d6"/><path d="M50 12L38 2l4-1 8 8 8-8 4 1-12 10 12 8-4 2-8-8-8 8-4-2z" fill="#e8843a"/>'+
    '<circle cx="50" cy="12" r="2.6" fill="#8a5a33"/><circle cx="28" cy="25" r="5" fill="#57a85e"/><circle cx="72" cy="25" r="5" fill="#57a85e"/>';
  else if(n===3) f=[30,50,70].map(function(x,i){
    var h=[22,28,20][i];
    return '<rect x="'+(x-2)+'" y="'+(30-4)+'" width="4" height="6" fill="#7a4a26"/>'+
      '<path d="M'+x+' '+(30-h)+'l9 14h-5l7 9H'+(x-11)+'l7-9h-5z" fill="#2f7d4f"/>';
  }).join('');
  else if(n===4) f='<path d="M28 30l6-16h10l4 16z" fill="#93a5b5"/><path d="M56 30l5-13h9l5 13z" fill="#a8bccc"/>'+
    '<path d="M45 16h9l-2 34q-2.5 4-5 0z" fill="#7ec8ee"/><path d="M49 18v28" stroke="#dff4ff" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M24 14a30 30 0 0 1 52 0" fill="none" stroke="#ff8fab" stroke-width="3.4"/><path d="M29 14a24 24 0 0 1 42 0" fill="none" stroke="#ffd166" stroke-width="3"/>';
  else if(n===5) f='<path d="M36 30l4-20 7 8-3 12z" fill="#b79fe0"/><path d="M50 30l6-26 8 12-4 14z" fill="#7ec8ee"/>'+
    '<path d="M64 30l3-15 7 7-3 8z" fill="#ff9fd0"/><path d="M56 6l2 8M42 12l1 8" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
  else if(n===6) f='<path d="M26 12h48l-6-8H32z" fill="#e8d9ae"/>'+
    [30,40,50,60,68].map(function(x){ return '<rect x="'+x+'" y="13" width="4.5" height="15" fill="#f4ead0"/>'; }).join('')+
    '<rect x="25" y="27" width="50" height="4" fill="#d9c48c"/><circle cx="50" cy="8" r="2.6" fill="#e8a91c"/>';
  else if(n===7) f='<path d="M28 30a22 20 0 0 1 44 0z" fill="#7a5cc9"/><rect x="47" y="2" width="6" height="10" rx="2" fill="#5a439e"/>'+
    '<circle cx="50" cy="2" r="3" fill="#ffd166"/><rect x="36" y="20" width="7" height="10" rx="3" fill="#ffe9a8"/>'+
    '<rect x="57" y="20" width="7" height="10" rx="3" fill="#ffe9a8"/>';
  else if(n===8) f='<rect x="38" y="14" width="24" height="16" fill="#fff0f4"/><path d="M35 15l15-11 15 11z" fill="#c46bb8"/>'+
    '<rect x="24" y="18" width="10" height="12" fill="#ffe3ee"/><path d="M22 19l7-10 7 10z" fill="#a8559e"/>'+
    '<rect x="66" y="18" width="10" height="12" fill="#ffe3ee"/><path d="M64 19l7-10 7 10z" fill="#a8559e"/>'+
    '<rect x="46" y="21" width="8" height="9" rx="3.5" fill="#8a5a33"/>';
  else f='<rect x="36" y="12" width="28" height="18" fill="#ffe08a"/><path d="M33 13l17-12 17 12z" fill="#e8a91c"/>'+
    '<rect x="20" y="18" width="11" height="12" fill="#ffd166"/><path d="M18 19l7.5-11L33 19z" fill="#d9940d"/>'+
    '<rect x="69" y="18" width="11" height="12" fill="#ffd166"/><path d="M67 19l7.5-11L82 19z" fill="#d9940d"/>'+
    '<path d="M50 16l5 6-5 7-5-7z" fill="#57c8d8"/><circle cx="50" cy="4" r="3" fill="#fff3b0"/>';
  return '<svg viewBox="0 0 100 84" role="img" aria-label="'+n+'번 도시 '+CE_CITIES[n-1].name+'">'+
    '<path d="M13 33h74L63 74q-13 10-26 0z" fill="'+rock+'"/>'+
    '<path d="M30 36l12 34M70 36L58 70M50 38v38" stroke="rgba(0,0,0,.14)" stroke-width="3" fill="none"/>'+
    '<ellipse cx="50" cy="31" rx="39" ry="10.5" fill="'+grass+'"/>'+f+
    '<ellipse cx="50" cy="30" rx="39" ry="10.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/></svg>';
}
var ceShipSeq=0;
function ceShipSvg(){
  var id='ceBalloon'+(++ceShipSeq);
  return '<svg viewBox="0 0 170 118" aria-hidden="true"><defs><clipPath id="'+id+'">'+
    '<ellipse cx="82" cy="40" rx="64" ry="36"/></clipPath></defs>'+
    '<path d="M20 34l-14-12 4 20-4 16z" fill="#c46b4a"/>'+
    '<g clip-path="url(#'+id+')"><rect x="14" y="2" width="136" height="76" fill="#fff3d6"/>'+
    [26,58,90,122].map(function(x){ return '<path d="M'+x+' 0q10 40 0 80h20q-10-40 0-80z" fill="#e86a5a"/>'; }).join('')+
    '<ellipse cx="56" cy="24" rx="26" ry="12" fill="#fff" opacity=".5"/></g>'+
    '<ellipse cx="82" cy="40" rx="64" ry="36" fill="none" stroke="#b8553f" stroke-width="2.5"/>'+
    '<path d="M82 4v72M40 12q8 28 0 56M124 12q-8 28 0 56" stroke="rgba(160,70,50,.45)" stroke-width="2" fill="none"/>'+
    '<path d="M82 2v-0" stroke="#8a5a33"/><path d="M82 3l16 5-16 5z" fill="#e8a91c"/>'+
    '<path d="M48 68l10 20M116 68l-10 20M82 76v12" stroke="#7a4a26" stroke-width="2.4"/>'+
    '<path d="M44 88h76l-9 20q-29 8-58 0z" fill="#a9713f" stroke="#7a4a26" stroke-width="2.5"/>'+
    '<rect x="42" y="84" width="80" height="8" rx="4" fill="#c98d4e" stroke="#7a4a26" stroke-width="2"/>'+
    '<circle cx="66" cy="99" r="4.4" fill="#ffe9a8" stroke="#7a4a26" stroke-width="1.8"/>'+
    '<circle cx="84" cy="101" r="4.4" fill="#ffe9a8" stroke="#7a4a26" stroke-width="1.8"/>'+
    '<circle cx="102" cy="99" r="4.4" fill="#ffe9a8" stroke="#7a4a26" stroke-width="1.8"/>'+
    '<g transform="translate(128 94)"><ellipse cx="0" cy="-13" rx="4.5" ry="14" fill="#8a5a33" opacity=".85"/>'+
    '<ellipse cx="0" cy="13" rx="4.5" ry="14" fill="#8a5a33" opacity=".85"/><circle r="4" fill="#5f3c1f"/></g></svg>';
}
function ceExplorerSvg(i){
  var kinds=[
    {face:'#fff6f8',ear:'<path d="M34 34q-7-28 3-34 9 8 5 32z" fill="#fff6f8" stroke="#e3c3ce" stroke-width="2.4"/><path d="M66 34q7-28-3-34-9 8-5 32z" fill="#fff6f8" stroke="#e3c3ce" stroke-width="2.4"/><path d="M36 28q-3-17 1-22 5 6 3 20z" fill="#ffb3c9"/><path d="M64 28q3-17-1-22-5 6-3 20z" fill="#ffb3c9"/>'},
    {face:'#cfd6e4',ear:'<path d="M26 38L22 14l20 12z" fill="#cfd6e4"/><path d="M74 38l4-24-20 12z" fill="#cfd6e4"/><path d="M28 32l-2-12 10 7z" fill="#ffb3c9"/><path d="M72 32l2-12-10 7z" fill="#ffb3c9"/>'},
    {face:'#c98d5e',ear:'<circle cx="27" cy="28" r="12" fill="#c98d5e"/><circle cx="73" cy="28" r="12" fill="#c98d5e"/><circle cx="27" cy="28" r="6" fill="#e8c39a"/><circle cx="73" cy="28" r="6" fill="#e8c39a"/>'},
    {face:'#f2994a',ear:'<path d="M24 40L18 10l24 16z" fill="#f2994a"/><path d="M76 40l6-30-24 16z" fill="#f2994a"/><path d="M27 32l-3-14 12 9z" fill="#7a4a26"/><path d="M73 32l3-14-12 9z" fill="#7a4a26"/>'},
    {face:'#5fb8ad',ear:'<path d="M28 30l-6-16 16 8z" fill="#3f8f85"/><path d="M72 30l6-16-16 8z" fill="#3f8f85"/>'},
    {face:'#fdfdf8',ear:'<circle cx="26" cy="27" r="12" fill="#3d3d4d"/><circle cx="74" cy="27" r="12" fill="#3d3d4d"/>'}
  ];
  var k=kinds[i%kinds.length];
  var extra='';
  if(i%6===3) extra='<ellipse cx="50" cy="72" rx="17" ry="12" fill="#fff3e6"/>';
  if(i%6===2) extra='<ellipse cx="50" cy="71" rx="15" ry="11" fill="#e8c39a"/>';
  if(i%6===5) extra='<ellipse cx="36" cy="57" rx="8" ry="10" fill="#3d3d4d" transform="rotate(-18 36 57)"/><ellipse cx="64" cy="57" rx="8" ry="10" fill="#3d3d4d" transform="rotate(18 64 57)"/>';
  if(i%6===4) extra='<path d="M44 66l6 7 6-7z" fill="#e8a91c"/>';
  return '<svg class="ava" viewBox="0 0 100 100" aria-hidden="true">'+k.ear+
    '<circle cx="50" cy="58" r="34" fill="'+k.face+'"/>'+extra+
    '<circle cx="38" cy="58" r="3.6" fill="#33302e"/><circle cx="62" cy="58" r="3.6" fill="#33302e"/>'+
    (i%6===4?'':'<path d="M43 72q7 6 14 0" stroke="#33302e" stroke-width="3" fill="none" stroke-linecap="round"/>')+
    '<circle cx="29" cy="68" r="5" fill="#ffb3c9" opacity=".75"/><circle cx="71" cy="68" r="5" fill="#ffb3c9" opacity=".75"/>'+
    '<path d="M15 40h70" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/>'+
    '<circle cx="37" cy="40" r="10" fill="#bfe8fa" fill-opacity=".75" stroke="#b97a06" stroke-width="3.4"/>'+
    '<circle cx="63" cy="40" r="10" fill="#bfe8fa" fill-opacity=".75" stroke="#b97a06" stroke-width="3.4"/>'+
    '<path d="M47 40h6" stroke="#b97a06" stroke-width="3.4"/></svg>';
}
var ceAudio=null;
function ceSound(kind){
  if(!ce||!ce.sound) return;
  try{
    ceAudio=ceAudio||new (window.AudioContext||window.webkitAudioContext)();
    var ctx=ceAudio,t=ctx.currentTime;
    function tone(f,dur,type,vol,delay,slide){
      var o=ctx.createOscillator(),g=ctx.createGain(),s=t+(delay||0);
      o.type=type||'sine'; o.frequency.setValueAtTime(f,s);
      if(slide) o.frequency.exponentialRampToValueAtTime(slide,s+dur);
      g.gain.setValueAtTime(vol||.12,s);
      g.gain.exponentialRampToValueAtTime(.001,s+dur);
      o.connect(g); g.connect(ctx.destination); o.start(s); o.stop(s+dur+.02);
    }
    if(kind==='roll'){ tone(320,.09,'square',.05); tone(240,.09,'square',.05,.09); tone(380,.1,'square',.05,.18); }
    else if(kind==='treasure'){ [880,1174,1568].forEach(function(f,i){ tone(f,.22,'triangle',.12,i*.09); }); }
    else if(kind==='move'){ tone(392,.5,'sine',.09,0,784); }
    else if(kind==='crash'){ tone(520,.8,'sawtooth',.07,0,110); tone(180,.5,'triangle',.1,.35,70); }
    else if(kind==='stay'){ tone(523,.16,'triangle',.1); tone(659,.2,'triangle',.1,.1); }
    else if(kind==='win'){ [523,659,784,1046].forEach(function(f,i){ tone(f,.3,'triangle',.12,i*.13); }); }
  }catch(e){}
}
NG.celestia={
  name:'셀레스티아',desc:'비행선을 타고 보물을 노려. 추락하기 전에 내릴지, 계속 탈지.',
  players:'2~6명',min:2,max:6,time:'한 판 20분',genreLabel:'운빨 · 탐험',genres:'운빨',art:'a-celestia',
  svg:'<ellipse cx="30" cy="76" rx="24" ry="8" fill="#69c46a"/><path d="M10 78h40l-11 16q-9 6-18 0z" fill="#a97c50"/>'+
      '<ellipse cx="94" cy="66" rx="22" ry="7.5" fill="#e8c84a"/><path d="M76 68h36l-10 15q-8 5-16 0z" fill="#c49a3a"/>'+
      '<path d="M34 66q26-26 52-4" stroke="#fff" stroke-width="3" stroke-dasharray="5 6" fill="none"/>'+
      '<ellipse cx="62" cy="30" rx="34" ry="20" fill="#fff3d6"/><path d="M44 12q6 18 0 36M72 12q-6 18 0 36" stroke="#e86a5a" stroke-width="9" fill="none"/>'+
      '<ellipse cx="62" cy="30" rx="34" ry="20" fill="none" stroke="#b8553f" stroke-width="2.5"/>'+
      '<path d="M46 46l6 12M78 46l-6 12" stroke="#7a4a26" stroke-width="2.4"/>'+
      '<path d="M44 58h36l-5 12q-13 4-26 0z" fill="#a9713f" stroke="#7a4a26" stroke-width="2.4"/>',
  setupArt:function(){
    return '<div class="ce-setup-art"><div class="ce-ship-art">'+ceShipSvg()+'</div>'+
      '<div class="ce-setup-isles"><span class="isle">'+ceCitySvg(1)+'</span><span class="isle">'+ceCitySvg(5)+'</span>'+
      '<span class="isle">'+ceCitySvg(9)+'</span></div>'+
      '<div class="ce-setup-cap">하늘 도시 탐험<small>비행선을 타고 9개 공중 도시를 건너 황금 도시까지</small></div></div>';
  },
  setup:[ngCountField(2,6,4,'누군가 50점을 넘기면 그 항해까지 마치고 종료해.'),ngDiffField()],
  rules:[
    '한 명이 <b>선장</b>이 되어 비행선을 몰아. 도시 1번부터 9번까지, 멀수록 보물이 커.',
    '선장이 위험 주사위를 굴려. 승객은 결과를 보고 <b>내릴지</b>(지금 도시 보물 획득) <b>계속 탈지</b> 골라.',
    '선장은 주사위와 같은 종류의 <b>위험 카드</b>를 내야 다음 도시로 갈 수 있어. 못 내면 추락해서 타고 있던 승객은 보물을 못 받아.',
    '선장은 내리지 못해. 대신 항해가 끝나면 카드 2장을 보충해. 선장은 매 항해마다 돌아가.',
    '누군가 50점을 넘기면 그 항해까지 마치고, 점수가 가장 높은 사람이 승리.'
  ],
  rulesHtml:function(){
    function row(ic,txt){ return '<li class="ce-rule"><span class="ric">'+ic+'</span><span>'+txt+'</span></li>'; }
    return '<div class="ce-help-sec">항해 흐름</div>'+
      row('<span class="ce-mini-isle">'+ceCitySvg(1)+'</span>',
        '선장이 비행선을 몰고 <b>1번 도시</b>에서 출발해. 도시가 멀수록 보물이 커지고 위험 주사위도 늘어나. (1~2번 1개, 3~5번 2개, 6~8번 3개, 9번 4개)')+
      row(CE_HAZARDS.map(function(h){ return '<span class="ce-die">'+ceHazardSvg(h.key)+'</span>'; }).join(''),
        '위험은 <b>구름·새떼·번개·해적</b> 네 가지. 승객은 주사위를 보고 <b>보물 받고 내리기</b>와 <b>계속 모험하기</b> 중 골라.')+
      row('<span class="ce-die">'+ceHazardSvg('bolt')+'</span>',
        '선장은 주사위와 <b>같은 종류의 위험 카드</b>를 개수만큼 내야 다음 도시로 가. 못 내면 <b>추락</b>해서 타고 있던 승객은 보물을 못 받아.')+
      '<div class="ce-help-sec">선장과 종료</div>'+
      row('<span class="ce-mini-isle">'+ceCitySvg(9)+'</span>',
        '선장은 내리지 못해. 승객이 다 내리면 선장이 그 도시 보물을 받고 항해가 끝나. <b>9번 황금 도시</b>에 닿으면 타고 있던 모두 큰 보물을 받아.')+
      row('<span class="ce-die">'+ceHazardSvg('pirate')+'</span>',
        '항해가 끝나면 선장은 카드 2장을 보충하고, 손패가 4장 미만인 사람은 4장까지 채워. 선장은 매 항해 돌아가. 누군가 <b>50점</b>을 넘기면 그 항해까지 마치고 최고 점수가 승리야.');
  },
  start:function(opts){
    var count=+opts.count;
    ce={count:count,diff:+opts.diff,voyage:0,captain:Math.floor(Math.random()*count),over:false,
        sound:true,city:1,prevCity:1,dice:null,phase:'decide',crashed:false,fx:false,
        justRolled:false,settleInfo:null,deciding:[],
        players:ngPlayerNames(count).map(function(n,i){
          var hand=[];
          for(var k=0;k<6;k++) hand.push(ceDrawCard());
          return {name:n,isAI:i>0,score:0,hand:hand,aboard:true,leftCity:0,voyageGain:0};
        })};
    ceStartVoyage();
  }
};
function ceStartVoyage(){
  ce.voyage++;
  ce.city=1;
  ce.prevCity=1;
  ce.dice=null;
  ce.crashed=false;
  ce.fx=false;
  ce.settleInfo=null;
  ce.players.forEach(function(p){ p.aboard=true; p.leftCity=0; p.voyageGain=0; });
  ngLog(ce.voyage+'번째 항해 · 선장은 '+esc(ce.players[ce.captain].name));
  ceRoll();
}
function ceRoll(){
  var diceCount=ce.city<=2?1:ce.city<=5?2:ce.city<=8?3:4;
  ce.dice=[];
  for(var i=0;i<diceCount;i++){
    var r=Math.random();
    ce.dice.push(r<0.3?'cloud':r<0.55?'bird':r<0.8?'bolt':'pirate');
  }
  ce.phase='decide';
  ce.fx=true;
  ce.justRolled=true;
  ceSound('roll');
  ce.deciding=ce.players.map(function(p,i){ return i; })
    .filter(function(i){ return i!==ce.captain&&ce.players[i].aboard; });
  ngMsg('<b>'+ce.voyage+'번째 항해</b> · '+ce.city+'번 도시 '+CE_CITIES[ce.city-1].name+'. 선장 <b>'+
    esc(ce.players[ce.captain].name)+'</b>의 위험 주사위: '+
    ce.dice.map(function(d){ return ceHazard(d).name; }).join(', ')+
    '. 승객은 내릴지 정해.');
  ceRender();
  ngLater(ceNextDecision,750);
}
function ceNextDecision(){
  if(ce.over) return;
  if(!ce.deciding.length){ ceCaptainResolve(); return; }
  var idx=ce.deciding[0];
  if(idx===0){
    var r=CE_RANGES[ce.city-1];
    ngMsg('선장이 위험을 막을 수 있을까? 지금 내리면 <b>'+ce.city+'번 도시 보물 '+r[0]+'~'+r[1]+'점</b>을 받아. 계속 타면 더 큰 보물을 노릴 수 있어.');
    ceRender();
    ngActions([
      {label:'보물 받고 내리기',cls:'primary',
       sub:ce.city+'번 도시 '+CE_CITIES[ce.city-1].name+' · 보물 '+r[0]+'~'+r[1]+'점',
       fn:function(){ ceDecide(0,false); }},
      {label:'계속 모험하기',cls:'danger',
       sub:ce.city>=9?'마지막 도시 통과를 노려 · 추락하면 보물 없음':
           '다음은 '+(ce.city+1)+'번 도시 · 추락하면 보물 없음',
       fn:function(){ ceDecide(0,true); }}
    ]);
    return;
  }
  var p=ce.players[idx];
  var captainHand=ce.players[ce.captain].hand.length;
  var risk=ce.dice.length*0.22+(ce.city*0.035)-captainHand*0.045;
  risk+=ngNoise(ce.diff,0.22);
  var stay=risk<0.62;
  ngLater(function(){ ceDecide(idx,stay); },650);
}
function ceDecide(idx,stay){
  ngActions([]);
  ce.deciding.shift();
  var p=ce.players[idx];
  if(stay){
    ngLog(esc(p.name)+' 계속 탑승');
    if(idx===0) ceSound('stay');
  }else{
    p.aboard=false;
    p.leftCity=ce.city;
    var treasure=ceTreasure(ce.city);
    p.score+=treasure;
    p.voyageGain+=treasure;
    ceSound('treasure');
    ngLog(esc(p.name)+' 하선 · 보물 '+treasure+'점 획득 (합계 '+p.score+'점)');
    ngMsg('<b>'+esc(p.name)+'</b>가 '+ce.city+'번 도시에서 내렸어. 보물 <b>'+treasure+'점</b> 획득!');
  }
  ceRender();
  ngLater(ceNextDecision,stay?380:700);
}
function ceCaptainResolve(){
  ce.phase='resolve';
  ce.fx=false;
  var captain=ce.players[ce.captain];
  var needed={};
  ce.dice.forEach(function(d){ needed[d]=(needed[d]||0)+1; });
  var canPay=Object.keys(needed).every(function(k){
    return captain.hand.filter(function(c){ return c===k; }).length>=needed[k];
  });
  var aboard=ce.players.filter(function(p,i){ return p.aboard&&i!==ce.captain; });
  if(!aboard.length){
    var treasure=ceTreasure(ce.city);
    captain.score+=treasure;
    captain.voyageGain+=treasure;
    ceSound('treasure');
    ngMsg('승객이 다 내렸어. 선장 <b>'+esc(captain.name)+'</b>가 '+ce.city+'번 도시 보물 '+treasure+'점을 받고 항해를 마쳐.');
    ngLog('선장 '+esc(captain.name)+' 보물 '+treasure+'점');
    ceEndVoyage('solo');
    return;
  }
  if(canPay){
    Object.keys(needed).forEach(function(k){
      for(var i=0;i<needed[k];i++){
        captain.hand.splice(captain.hand.indexOf(k),1);
      }
    });
    if(ce.city>=9){
      var big=ceTreasure(9);
      aboard.forEach(function(p){ p.score+=big; p.voyageGain+=big; });
      captain.score+=big;
      captain.voyageGain+=big;
      ceSound('win');
      ngMsg('<b>마지막 도시 도착!</b> 타고 있던 모두 보물 '+big+'점을 받았어.');
      ngLog('9번 도시 도착 · 전원 '+big+'점');
      ceEndVoyage('arrive9');
      return;
    }
    ce.prevCity=ce.city;
    ce.city++;
    ce.phase='move';
    ce.dice=null;
    ceSound('move');
    ngMsg('선장이 위험 카드를 냈어! 비행선이 <b>'+ce.city+'번 도시 '+CE_CITIES[ce.city-1].name+'</b>(으)로 이동해.');
    ngLog(ce.city+'번 도시로 이동');
    ceRender();
    ngLater(ceRoll,1150);
  }else{
    ce.crashed=true;
    ceSound('crash');
    ngMsg('선장이 위험 카드를 못 냈어. <b>추락!</b> 타고 있던 승객은 보물을 못 받아.');
    ngLog('추락 · 승객 '+aboard.map(function(p){ return esc(p.name); }).join(', ')+' 보물 없음');
    ceRender();
    ngLater(function(){ ceEndVoyage('crash'); },1150);
  }
}
function ceEndVoyage(kind){
  var captain=ce.players[ce.captain];
  captain.hand.push(ceDrawCard(),ceDrawCard());
  ce.players.forEach(function(p){
    while(p.hand.length<4) p.hand.push(ceDrawCard());
  });
  ce.phase='settle';
  ce.settleInfo={kind:kind,city:ce.city};
  ngActions([]);
  ceRender();
  ngLater(function(){
    var maxScore=Math.max.apply(null,ce.players.map(function(p){ return p.score; }));
    if(maxScore>=50){
      ce.over=true;
      ceFinal();
      return;
    }
    ce.captain=(ce.captain+1)%ce.count;
    ngActions([{label:'다음 항해 시작',cls:'primary',
      sub:'선장은 '+ce.players[ce.captain].name,fn:ceStartVoyage}]);
  },900);
}
function ceFinal(){
  var rows=ce.players.map(function(p,i){ return {name:p.name,score:p.score,idx:i}; })
    .sort(function(a,b){ return b.score-a.score; });
  var winners=rows.filter(function(r){ return r.score===rows[0].score; });
  ceSound('win');
  showOverlay('<div class="ce-pop"><h3>'+esc(winners.map(function(w){ return w.name; }).join(', '))+' 승리!</h3>'+
    '<p style="text-align:center;margin:0 0 8px">'+ce.voyage+'번의 항해 끝에 50점을 넘겼어. 탐험 일지를 펼쳐 보자.</p>'+
    rows.map(function(r){
      var rank=1+rows.filter(function(x){ return x.score>r.score; }).length;
      return '<div class="ce-final-row'+(rank===1?' first':'')+'"><span class="rk">'+rank+'위</span>'+
        ceExplorerSvg(r.idx)+'<span>'+esc(r.name)+(r.idx===0?' (나)':'')+'</span>'+
        '<span class="sc">'+r.score+'점</span></div>';
    }).join('')+
    '<div class="row-btns" style="margin-top:14px"><button class="primary" id="ceAgain">다시 시작</button>'+
    '<button id="ceToSetup">설정으로</button><button id="ceToHub">보드방앗간으로</button></div></div>');
  $('ceAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  $('ceToSetup').addEventListener('click',ceToSetup);
  $('ceToHub').addEventListener('click',ceLeave);
}
function ceToSetup(){
  ngGameId++; ngClearTimers(); hideOverlay();
  $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
}
function ceLeave(){
  ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
}
function ceConfirmDialog(kind){
  if(!ce||ce.over){
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') ceToSetup();
    else ceLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',leave:'보드방앗간으로 나갈까?'};
  showOverlay('<div class="ce-pop"><h3>'+titles[kind]+'</h3>'+
    '<p style="text-align:center">지금 항해 기록은 사라져.</p>'+
    '<div class="row-btns"><button id="ceConfirmNo">계속하기</button>'+
    '<button class="primary" id="ceConfirmYes">'+(kind==='leave'?'나가기':'확인')+'</button></div></div>');
  $('ceConfirmNo').addEventListener('click',hideOverlay);
  $('ceConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') ceToSetup();
    else ceLeave();
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('ce-mode')) return;
  if(!ce||ce.over||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  ceConfirmDialog('leave');
},true);
function ceHelpOverlay(){
  showOverlay('<div class="ce-pop"><h3>셀레스티아 항해 안내</h3>'+
    NG.celestia.rulesHtml()+
    '<div class="row-btns" style="margin-top:12px"><button class="primary" id="ceHelpClose">닫기</button></div></div>');
  $('ceHelpClose').addEventListener('click',hideOverlay);
}
function ceRender(){
  var needed={};
  if(ce.dice) ce.dice.forEach(function(d){ needed[d]=(needed[d]||0)+1; });
  var captain=ce.players[ce.captain];
  var html='<div class="ce-tools">'+
    '<button type="button" class="ce-tool" id="ceHelpBtn">게임 방법</button>'+
    '<button type="button" class="ce-tool'+(ce.sound?' on':'')+'" id="ceSoundBtn">'+
    (ce.sound?'소리 켜짐':'소리 꺼짐')+'</button></div>';
  /* players */
  html+='<div class="ce-players">'+ce.players.map(function(p,i){
    var isCap=i===ce.captain;
    var status=isCap?'선장 · '+p.hand.length+'장':
      p.aboard?'탑승 · '+p.hand.length+'장':
      p.leftCity+'번 하선 · '+p.hand.length+'장';
    return '<div class="ce-pchip'+(isCap?' captain':'')+(!p.aboard&&!isCap?' left':'')+'">'+
      ceExplorerSvg(i)+'<span class="who"><span class="nm">'+esc(p.name)+
      (i===0?'<em>나</em>':'<em class="ai">AI</em>')+(isCap?'<em>선장</em>':'')+'</span>'+
      '<span class="sub">'+status+'</span></span>'+
      '<span class="score">'+p.score+'<small>점</small></span></div>';
  }).join('')+'</div>';
  /* phase steps */
  var steps=[['decide','위험 주사위 · 승객 선택'],['resolve','선장 대응'],['move','다음 도시로'],['settle','항해 정산']];
  var order={decide:0,resolve:1,move:2,settle:3};
  html+='<div class="ce-steps">'+steps.map(function(s){
    var cls=ce.phase===s[0]?' on':(order[ce.phase]>order[s[0]]?' done':'');
    return '<span class="ce-step'+cls+'">'+s[1]+'</span>';
  }).join('')+'</div><div id="ceActionSlot"></div>';
  /* map */
  var pts=CE_CITIES.map(function(c){ return (c.x*10)+','+(c.y*5.9); }).join(' ');
  html+='<div class="ce-map"><span class="sun"></span>'+
    '<span class="ce-cloud" style="left:6%;top:12%;width:74px;height:20px;animation-duration:9s"></span>'+
    '<span class="ce-cloud" style="left:52%;top:7%;width:96px;height:24px;animation-duration:12s"></span>'+
    '<span class="ce-cloud" style="left:78%;top:38%;width:64px;height:17px;animation-duration:10s"></span>'+
    '<svg class="ce-route" viewBox="0 0 1000 590" preserveAspectRatio="none" aria-hidden="true">'+
    '<polyline points="'+pts+'" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="5" '+
    'stroke-dasharray="2 16" stroke-linecap="round"/></svg>';
  for(var city=1;city<=9;city++){
    var c=CE_CITIES[city-1],r=CE_RANGES[city-1];
    var leftHere=ce.players.map(function(p,i){ return {p:p,i:i}; })
      .filter(function(o){ return o.p.leftCity===city&&o.i!==ce.captain; });
    html+='<div class="ce-isle'+(city===ce.city?' here':city<ce.city?' done':city===ce.city+1?' next':'')+
      '" style="left:'+c.x+'%;top:'+c.y+'%">'+
      (leftHere.length?'<span class="left-avas">'+leftHere.map(function(o){ return ceExplorerSvg(o.i); }).join('')+'</span>':'')+
      ceCitySvg(city)+
      '<span class="tag">'+city+'번 <span class="cname">'+c.name+'</span><small>보물 '+r[0]+'~'+r[1]+'점</small></span></div>';
  }
  var from=CE_CITIES[ce.prevCity-1];
  var crew=ce.players.map(function(p,i){ return {p:p,i:i}; })
    .filter(function(o){ return o.p.aboard||o.i===ce.captain; });
  html+='<div class="ce-ship'+(ce.crashed?' crashed':'')+'" id="ceShip" style="left:'+from.x+'%;top:'+from.y+'%">'+
    '<div class="bob">'+ceShipSvg()+
    '<span class="crew">'+crew.map(function(o){ return ceExplorerSvg(o.i); }).join('')+'</span></div></div>';
  if(ce.fx&&ce.dice){
    var here=CE_CITIES[ce.city-1];
    var offs=[[-9,-17],[9,-19],[0,-25],[-13,-8]];
    html+=ce.dice.map(function(d,i){
      var o=offs[i%offs.length];
      var fx=Math.max(4,Math.min(96,here.x+o[0])),fy=Math.max(7,Math.min(92,here.y+o[1]));
      return '<span class="ce-hazard-fx" style="left:'+fx+'%;top:'+fy+'%">'+ceHazardSvg(d)+'</span>';
    }).join('');
  }
  html+='</div>';
  /* dice panel */
  if(ce.dice){
    var capNote;
    if(ce.captain===0){
      var lacks=Object.keys(needed).filter(function(k){
        return captain.hand.filter(function(c){ return c===k; }).length<needed[k];
      });
      capNote=lacks.length?
        '내가 선장이야. <span class="lack">'+lacks.map(function(k){ return ceHazard(k).name; }).join(', ')+
          ' 카드가 부족해서</span> 승객이 다 내리지 않으면 추락해.':
        '내가 선장이야. <span class="ok">필요한 카드를 다 갖고 있어서</span> 승객이 남으면 다음 도시로 갈 수 있어.';
    }else{
      capNote='선장 <b>'+esc(captain.name)+'</b>가 같은 종류 카드 '+
        Object.keys(needed).map(function(k){ return ceHazard(k).name+' '+needed[k]+'장'; }).join(', ')+
        '을 내야 다음 도시로 가. 선장 손패는 '+captain.hand.length+'장.';
    }
    html+='<div class="ce-panel"><h4>위험 주사위<span class="hint">'+ce.voyage+'번째 항해 · '+
      ce.city+'번 도시 '+CE_CITIES[ce.city-1].name+'</span></h4>'+
      '<div class="ce-dice-row" style="padding-bottom:16px">'+
      ce.dice.map(function(d,i){
        return '<span class="ce-die'+(ce.justRolled?' rolling':'')+'" style="animation-delay:'+(i*0.09)+'s" '+
          'role="img" aria-label="위험 주사위 '+ceHazard(d).name+'">'+ceHazardSvg(d)+
          '<span class="dn">'+ceHazard(d).name+'</span></span>';
      }).join('')+
      '<p class="ce-dice-note">'+capNote+'</p></div></div>';
  }
  /* settle panel */
  if(ce.settleInfo){
    var kindTxt={crash:'추락으로 항해 종료',arrive9:'황금 도시 도착!',solo:'승객 전원 하선'}[ce.settleInfo.kind];
    html+='<div class="ce-panel ce-settle"><h4>항해 정산<span class="hint">'+ce.voyage+'번째 항해 · '+kindTxt+'</span></h4>'+
      ce.players.map(function(p,i){
        var where=i===ce.captain?(ce.settleInfo.kind==='crash'?'선장 · 추락':
            ce.settleInfo.kind==='arrive9'?'선장 · 9번 도시 도착':'선장 · '+ce.settleInfo.city+'번 도시 보물'):
          p.leftCity?p.leftCity+'번 도시에서 하선':
          ce.settleInfo.kind==='crash'?'탑승 중 추락 · 보물 없음':'9번 도시 도착';
        return '<div class="ce-srow">'+ceExplorerSvg(i)+'<span>'+esc(p.name)+(i===0?' (나)':'')+
          '<br><span class="where">'+where+' · 합계 '+p.score+'점</span></span>'+
          '<span class="gain'+(p.voyageGain?'':' zero')+'">+'+p.voyageGain+'점</span></div>';
      }).join('')+'</div>';
  }
  /* my cards */
  var me=ce.players[0];
  html+='<div class="ce-panel"><h4>내 장비 카드'+
    (ce.captain===0?'<span class="hint">선장이라 이 카드로 위험을 막아야 해</span>':
      '<span class="hint">선장이 될 때 위험을 막는 카드야</span>')+'</h4><div class="ce-cards">'+
    CE_HAZARDS.map(function(h){
      var n=me.hand.filter(function(c){ return c===h.key; }).length;
      var need=needed[h.key]||0;
      var needTag='';
      if(need&&ce.captain===0){
        needTag='<span class="need-tag'+(n<need?' lack':'')+'">필요 '+need+'장'+(n<need?' · 부족!':' · 준비됨')+'</span>';
      }else if(need){
        needTag='<span class="need-tag">위험 '+need+'개</span>';
      }
      return '<div class="ce-card'+(n===0?' zero':'')+(need?' need':'')+'">'+
        '<span class="cnt">×'+n+'</span>'+
        '<span class="art" style="background:'+h.bg+'">'+ceHazardSvg(h.key)+'</span>'+
        '<span class="nm">'+h.name+' 카드</span>'+needTag+'</div>';
    }).join('')+'</div></div>';
  html+='<div class="ce-foot" id="ceFoot">'+
    '<button type="button" data-ce="restart">다시 시작</button>'+
    '<button type="button" data-ce="setup">설정으로</button>'+
    '<button type="button" data-ce="leave">보드방앗간으로</button></div>';
  var actBox=$('ngActions');
  if(actBox&&$('ngArea').contains(actBox)&&$('ngLog')) $('ngLog').before(actBox);
  ngArea(html);
  var slot=$('ceActionSlot');
  if(slot&&actBox) slot.appendChild(actBox);
  document.querySelectorAll('#ceFoot').forEach(function(el){
    if(!$('ngArea').contains(el)) el.remove();
  });
  var foot=$('ceFoot');
  if(foot&&$('ngLog')) $('ngLog').before(foot);
  $('ceHelpBtn').addEventListener('click',ceHelpOverlay);
  $('ceSoundBtn').addEventListener('click',function(){
    ce.sound=!ce.sound; ceRender();
  });
  foot.querySelectorAll('button').forEach(function(b){
    b.addEventListener('click',function(){ ceConfirmDialog(b.getAttribute('data-ce')); });
  });
  ce.justRolled=false;
  var ship=$('ceShip');
  if(ship&&ce.prevCity!==ce.city){
    var to=CE_CITIES[ce.city-1];
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        ship.style.left=to.x+'%';
        ship.style.top=to.y+'%';
      });
    });
    ce.prevCity=ce.city;
  }
}


ngOpenGame('celestia');
