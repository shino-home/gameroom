/* ================= 참새작 : 비취 마작방 ================= */
var MJ_TYPES=['1','2','3','4','5','6','7','8','9','발','중'];
var mj=null;

/* ---- sparrow characters (hand-drawn SVG) ---- */
var MJ_BIRDS=[
  {body:'#c98d5a',dark:'#a96f3e',belly:'#fff3df',cheek:'#ffb59d',acc:'leaf'},
  {body:'#7fd1b9',dark:'#4fae94',belly:'#eafff6',cheek:'#ffb59d',acc:'ribbon'},
  {body:'#8a5a3b',dark:'#6b4226',belly:'#f7e3c8',cheek:'#ffab91',acc:'scarf'},
  {body:'#f2e4c8',dark:'#d9c49a',belly:'#fffdf6',cheek:'#ffb59d',acc:'cap'},
  {body:'#f6b8c8',dark:'#e58aa5',belly:'#fff0f4',cheek:'#ff8fab',acc:'flower'}
];
function mjSparrow(idx,mood){
  var b=MJ_BIRDS[idx%MJ_BIRDS.length];
  var eye,beak;
  if(mood==='happy'){
    eye='<path d="M24 30q3.5-4 7 0M37 30q3.5-4 7 0" fill="none" stroke="#3a2a18" stroke-width="2.4" stroke-linecap="round"/>';
    beak='<path d="M30 35h8l-4 5.5z" fill="#f2994a"/><path d="M31.5 40.5q2.5 2 5 0" fill="none" stroke="#c46a1e" stroke-width="1.6" stroke-linecap="round"/>';
  }else if(mood==='sad'){
    eye='<circle cx="27.5" cy="31" r="2.4" fill="#3a2a18"/><circle cx="40.5" cy="31" r="2.4" fill="#3a2a18"/>'+
      '<path d="M23.5 25.5l7 2.5M44.5 25.5l-7 2.5" stroke="#3a2a18" stroke-width="2" stroke-linecap="round"/>';
    beak='<path d="M30.5 36h7l-3.5 4.5z" fill="#f2994a"/><path d="M30.5 44q3.5-2.2 7 0" fill="none" stroke="#c46a1e" stroke-width="1.6" stroke-linecap="round"/>';
  }else if(mood==='wow'){
    eye='<circle cx="27.5" cy="30" r="3.4" fill="#3a2a18"/><circle cx="40.5" cy="30" r="3.4" fill="#3a2a18"/>'+
      '<circle cx="28.6" cy="28.8" r="1.2" fill="#fff"/><circle cx="41.6" cy="28.8" r="1.2" fill="#fff"/>';
    beak='<ellipse cx="34" cy="38.5" rx="3.4" ry="4" fill="#a83227"/><path d="M30.5 35.5h7l-3.5 3z" fill="#f2994a"/>';
  }else{
    eye='<circle cx="27.5" cy="30" r="2.7" fill="#3a2a18"/><circle cx="40.5" cy="30" r="2.7" fill="#3a2a18"/>'+
      '<circle cx="28.4" cy="29" r="1" fill="#fff"/><circle cx="41.4" cy="29" r="1" fill="#fff"/>';
    beak='<path d="M30 35h8l-4 5.5z" fill="#f2994a"/>';
  }
  var acc='';
  if(b.acc==='leaf') acc='<path d="M34 9q9-7 14-2q-2 8-11 8q-4-1-3-6z" fill="#4fae5c"/><path d="M35 13q6-4 11-5" fill="none" stroke="#2e7d43" stroke-width="1.6" stroke-linecap="round"/>';
  else if(b.acc==='ribbon') acc='<path d="M44 12l10-5q2 6-3 10zM44 12l-2-10q7 0 9 7z" fill="#e0584a"/><circle cx="45" cy="12" r="3.4" fill="#cf4438"/>';
  else if(b.acc==='scarf') acc='<path d="M18 44q16 8 32 0l-1.5 7q-14.5 6-29 0z" fill="#cf4438"/><path d="M44 49l3 9-7 1-1-8z" fill="#a83227"/>';
  else if(b.acc==='cap') acc='<path d="M19 17q15-12 30 0l-2 4q-13-6-26 0z" fill="#2e7d5b"/><rect x="15" y="18" width="38" height="4.5" rx="2.2" fill="#1f5c40"/>';
  else if(b.acc==='flower') acc='<g fill="#ff8fab"><circle cx="47" cy="9" r="4"/><circle cx="53" cy="13" r="4"/><circle cx="50" cy="19" r="4"/><circle cx="43" cy="17" r="4"/><circle cx="43" cy="10" r="4"/></g><circle cx="47.5" cy="14" r="3.2" fill="#ffc53d"/>';
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'+
    '<path d="M14 44q-9 3-11 12q8 1 14-5z" fill="'+b.dark+'"/>'+
    '<ellipse cx="34" cy="37" rx="21" ry="20" fill="'+b.body+'"/>'+
    '<ellipse cx="36" cy="45" rx="12.5" ry="10.5" fill="'+b.belly+'"/>'+
    '<path d="M16 34q-3 13 6 19q5-9 2-19q-4-3-8 0z" fill="'+b.dark+'" opacity=".85"/>'+
    '<path d="M28 17q1-6 6-8M34 16q4-5 9-5" fill="none" stroke="'+b.dark+'" stroke-width="2.6" stroke-linecap="round"/>'+
    '<circle cx="21" cy="37" r="4.4" fill="'+b.cheek+'" opacity=".75"/>'+
    '<circle cx="47" cy="37" r="4.4" fill="'+b.cheek+'" opacity=".75"/>'+
    eye+beak+acc+
    '<path d="M28 57v3M40 57v3" stroke="#c46a1e" stroke-width="2.2" stroke-linecap="round"/></svg>';
}

/* ---- mahjong tile art (hand-drawn SVG) ---- */
function mjStick(x,y,w,h,color){
  var seg=h/3;
  return '<g><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+(w/2)+'" fill="'+color+'"/>'+
    '<path d="M'+(x-w/2+1)+' '+(y-h/2+seg)+'h'+(w-2)+'M'+(x-w/2+1)+' '+(y+h/2-seg)+'h'+(w-2)+'" stroke="rgba(255,250,240,.75)" stroke-width="1.5"/>'+
    '<circle cx="'+x+'" cy="'+y+'" r="'+(w*0.21)+'" fill="rgba(255,250,240,.9)"/></g>';
}
var MJ_G='#2e9e5b',MJ_B='#2b6cb0',MJ_R='#d64541',MJ_DG='#1f7a4d';
function mjBambooArt(n,red){
  var C=function(c){ return red?(c===MJ_R?'#c22f2f':'#e0655f'):c; };
  var s='';
  function row(y,xs,h,w,colors){
    xs.forEach(function(x,i){ s+=mjStick(x,y,w,h,C(colors[i%colors.length])); });
  }
  if(n===2){ row(27,[30],21,9,[MJ_B]); row(53,[30],21,9,[MJ_G]); }
  else if(n===3){ row(23,[30],17,8.5,[MJ_B]); row(50,[19,41],19,8.5,[MJ_G,MJ_R]); }
  else if(n===4){ row(27,[19,41],20,8.5,[MJ_G,MJ_B]); row(53,[19,41],20,8.5,[MJ_B,MJ_G]); }
  else if(n===5){ row(25,[18,42],18,8,[MJ_G,MJ_B]); row(40,[30],18,8,[MJ_R]); row(56,[18,42],18,8,[MJ_B,MJ_G]); }
  else if(n===6){ row(22,[19,41],15,8,[MJ_G,MJ_G]); row(40,[19,41],15,8,[MJ_B,MJ_B]); row(58,[19,41],15,8,[MJ_B,MJ_B]); }
  else if(n===7){ row(19,[30],13,7.5,[MJ_R]); row(35,[19,41],14,7.5,[MJ_G,MJ_G]); row(51,[19,41],14,7.5,[MJ_B,MJ_B]); row(65,[19,41],12,7.5,[MJ_B,MJ_B]); }
  else if(n===8){ row(20,[19,41],13,7.5,[MJ_B,MJ_B]); row(35,[19,41],13,7.5,[MJ_G,MJ_G]); row(50,[19,41],13,7.5,[MJ_G,MJ_G]); row(65,[19,41],12,7.5,[MJ_B,MJ_B]); }
  else if(n===9){ row(21,[15,30,45],14,7,[MJ_B,MJ_B,MJ_B]); row(39,[15,30,45],14,7,[MJ_R,MJ_R,MJ_R]); row(57,[15,30,45],14,7,[MJ_G,MJ_G,MJ_G]); }
  return s;
}
function mjTileSvg(tile){
  var t=tile.t,red=!!tile.red;
  var face=red?'#fff1e8':'#fffaf0';
  var edge=red?'#e0a08e':'#d9c9a3';
  var side=red?'#b8543f':'#4d8a68';
  var art='',label='',labelColor='#7a6a4a';
  if(t==='발'){
    art='<text x="30" y="52" text-anchor="middle" font-size="37" font-weight="800" fill="#1f7a4d" font-family="\'Noto Serif KR\',serif">發</text>';
    label='발';
  }else if(t==='중'){
    art='<rect x="13" y="14" width="34" height="42" rx="5" fill="none" stroke="#d64541" stroke-width="2.4"/>'+
      '<text x="30" y="50" text-anchor="middle" font-size="33" font-weight="800" fill="#cf4438" font-family="\'Noto Serif KR\',serif">中</text>';
    label='중 · 적'; labelColor='#cf4438';
  }else{
    var n=+t;
    if(n===1){
      art='<g transform="translate(4,8) scale(.82)">'+
        '<path d="M14 44q-9 3-11 12q8 1 14-5z" fill="#a96f3e"/>'+
        '<ellipse cx="34" cy="37" rx="21" ry="20" fill="'+(red?'#e0655f':'#c98d5a')+'"/>'+
        '<ellipse cx="36" cy="45" rx="12.5" ry="10.5" fill="#fff3df"/>'+
        '<path d="M16 34q-3 13 6 19q5-9 2-19q-4-3-8 0z" fill="#a96f3e" opacity=".85"/>'+
        '<circle cx="21" cy="37" r="4.4" fill="#ffb59d" opacity=".8"/><circle cx="47" cy="37" r="4.4" fill="#ffb59d" opacity=".8"/>'+
        '<circle cx="27.5" cy="30" r="2.7" fill="#3a2a18"/><circle cx="40.5" cy="30" r="2.7" fill="#3a2a18"/>'+
        '<path d="M30 35h8l-4 5.5z" fill="#f2994a"/>'+
        '<path d="M34 9q9-7 14-2q-2 8-11 8q-4-1-3-6z" fill="#4fae5c"/></g>';
    }else{
      art=mjBambooArt(n,red);
    }
    label=n+'삭'+(red?' · 적':'');
    if(red) labelColor='#cf4438';
  }
  var badge='';
  if(t!=='발'&&t!=='중'){
    badge='<circle cx="13.5" cy="13.5" r="8" fill="'+(red?'#cf4438':'#2e7d5b')+'" stroke="#fffaf0" stroke-width="1.6"/>'+
      '<text x="13.5" y="17.6" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff" font-family="Pretendard,sans-serif">'+t+'</text>';
  }
  return '<svg viewBox="0 0 60 84" aria-hidden="true">'+
    '<rect x="3" y="8" width="54" height="73" rx="8" fill="'+side+'"/>'+
    '<rect x="3" y="3" width="54" height="73" rx="8" fill="'+face+'" stroke="'+edge+'" stroke-width="1.6"/>'+
    '<rect x="6.5" y="6.5" width="47" height="66" rx="6" fill="none" stroke="rgba(180,150,90,.35)" stroke-width="1"/>'+
    '<path d="M7 8q23-4 46 0l0 7q-23-4-46 0z" fill="rgba(255,255,255,.55)"/>'+
    art+badge+
    '<text x="30" y="77" text-anchor="middle" font-size="10.5" font-weight="800" fill="'+labelColor+'" font-family="Pretendard,sans-serif">'+label+'</text>'+
    '</svg>';
}
function mjTileName(tile){
  if(tile.t==='발') return '발';
  if(tile.t==='중') return '중(적패)';
  return tile.t+'삭'+(tile.red?' 적패':'');
}
function mjTileHtml(tile,cls,noDora){
  var inGame=!noDora&&mj&&mj.dora&&typeof document!=='undefined'&&
    document.getElementById('ngGame')&&!document.getElementById('ngGame').hidden;
  var isDora=inGame&&tile.t===mj.dora.t;
  return '<span class="mjt '+(cls||'')+(isDora?' dora':'')+'" title="'+mjTileName(tile)+(isDora?' · 도라':'')+'">'+
    mjTileSvg(tile)+(isDora&&cls&&cls.indexOf('pool')<0?'<span class="dtag">도라</span>':'')+'</span>';
}
function mjBacksHtml(count,freshLast){
  var s='';
  for(var i=0;i<count;i++){
    s+='<span class="mjt-back'+(freshLast&&i===count-1?' fresh':'')+'"></span>';
  }
  return s;
}

/* ---- rules / scoring (unchanged) ---- */
function mjSort(hand){
  hand.sort(function(a,b){
    var d=MJ_TYPES.indexOf(a.t)-MJ_TYPES.indexOf(b.t);
    if(d) return d;
    return (b.red?1:0)-(a.red?1:0);
  });
}
function mjIsSeq(tiles){
  var nums=tiles.map(function(t){ return parseInt(t.t,10); });
  if(nums.some(function(n){ return isNaN(n); })) return false;
  nums.sort(function(a,b){ return a-b; });
  return nums[1]===nums[0]+1&&nums[2]===nums[1]+1;
}
function mjIsTrip(tiles){
  return tiles[0].t===tiles[1].t&&tiles[1].t===tiles[2].t;
}
function mjScoreHand(hand,doraType){
  var best=null;
  for(var a=0;a<6;a++)for(var b=a+1;b<6;b++)for(var c=b+1;c<6;c++){
    var set1=[hand[a],hand[b],hand[c]];
    var set2=hand.filter(function(_,i){ return i!==a&&i!==b&&i!==c; });
    var s1=mjIsTrip(set1)?2:mjIsSeq(set1)?1:0;
    var s2=mjIsTrip(set2)?2:mjIsSeq(set2)?1:0;
    if(!s1||!s2) continue;
    var base=s1+s2, detail=[];
    detail.push('몸통 '+(s1===2?'같은 패 3장':'연속 3장')+' +'+s1);
    detail.push('몸통 '+(s2===2?'같은 패 3장':'연속 3장')+' +'+s2);
    var allGreen=hand.every(function(t){
      return !t.red&&['2','3','4','6','8','발'].indexOf(t.t)>-1;
    });
    var chinyao=hand.every(function(t){ return ['1','9','발','중'].indexOf(t.t)>-1; });
    var superRed=hand.every(function(t){ return t.red; });
    var score,det;
    if(superRed){ score=base+20; det=detail.concat(['슈퍼레드 +20']); }
    else if(chinyao){ score=base+15; det=detail.concat(['진요 +15']); }
    else if(allGreen){ score=base+10; det=detail.concat(['올그린 +10']); }
    else{
      score=base; det=detail.slice();
      var reds=hand.filter(function(t){ return t.red; }).length;
      if(reds){ score+=reds; det.push('적패 '+reds+'장 +'+reds); }
      var doras=hand.filter(function(t){ return t.t===doraType; }).length;
      if(doras){ score+=doras; det.push('도라 '+doras+'장 +'+doras); }
      var tanyao=hand.every(function(t){ return ['1','9','발','중'].indexOf(t.t)===-1; });
      if(tanyao){ score+=1; det.push('탕야오 +1'); }
      function anchored(set){
        if(mjIsTrip(set)) return ['1','9','발','중'].indexOf(set[0].t)>-1;
        var nums=set.map(function(t){ return t.t; }).sort().join('');
        return nums==='123'||nums==='789';
      }
      if(anchored(set1)&&anchored(set2)){ score+=2; det.push('찬타 +2'); }
    }
    if(!best||score>best.score) best={score:score,detail:det};
  }
  return best;
}
function mjWaits(hand5,doraType){
  var waits=[];
  var counts={};
  hand5.forEach(function(t){ counts[t.t]=(counts[t.t]||0)+1; });
  MJ_TYPES.forEach(function(t){
    if(counts[t]>=4) return;
    [false,true].forEach(function(red){
      if(red&&t==='발') return;
      var s=mjScoreHand(hand5.concat([{t:t,red:red||t==='중'}]),doraType);
      if(s&&s.score>=5&&waits.indexOf(t)===-1) waits.push(t);
    });
  });
  return waits;
}
function mjEval5(hand,doraType){
  var counts={};
  hand.forEach(function(t){ counts[t.t]=(counts[t.t]||0)+1; });
  var v=0;
  Object.keys(counts).forEach(function(t){
    var n=counts[t];
    if(n>=3) v+=7; else if(n===2) v+=3.2;
  });
  for(var n=1;n<=9;n++){
    if(counts[n]&&counts[n+1]) v+=2.4;
    if(counts[n]&&counts[n+2]) v+=1.1;
  }
  hand.forEach(function(t){
    if(t.red) v+=0.9;
    if(t.t===doraType) v+=0.9;
    if(t.t==='발'||t.t==='중') v+=0.25;
  });
  var waits=mjWaits(hand,doraType);
  if(waits.length) v+=9+waits.length*2.5;
  return v;
}

/* ---- game definition ---- */
NG.sparrow={
  name:'참새작',desc:'패 6장으로 몸통 두 개. 5점 이상이면 오를 수 있는 미니 마작.',
  players:'2~5명',min:2,max:5,time:'한 판 20분',genreLabel:'패 · 마작',genres:'전략 카드',art:'a-sparrow',
  svg:'<ellipse cx="60" cy="94" rx="46" ry="7" fill="rgba(23,53,35,.25)"/>'+
    '<g transform="translate(6,16) scale(.78)">'+mjTileSvg({t:'1',red:false})+'</g>'+
    '<g transform="translate(52,10) scale(.86)">'+mjTileSvg({t:'중',red:true})+'</g>'+
    '<g transform="translate(78,38) scale(.72)">'+mjSparrow(1,'happy').replace(/<\/?svg[^>]*>/g,'')+'</g>',
  setupArt:function(){
    return '<div class="mjx-setup-art"><div class="mjx-noren"><i></i><i></i><i></i><i></i><i></i></div>'+
      '<div class="mjx-setup-scene">'+
      [0,1,2,3,4].map(function(i){ return '<span class="fig">'+mjSparrow(i,i===2?'happy':'normal')+'</span>'; }).join('')+
      '</div><div class="mjx-setup-tiles">'+
      [{t:'3',red:false},{t:'4',red:false},{t:'5',red:true},{t:'발',red:false},{t:'중',red:true}]
        .map(function(t){ return mjTileHtml(t,'w34',true); }).join('')+
      '</div><div class="mjx-setup-cap">참새들의 비취 마작방</div></div>';
  },
  setup:[
    {key:'count',label:'인원 (나 포함)',def:'3',
     options:[['2','2명'],['3','3명'],['4','4명'],['5','5명']],
     hint:'각자 40점으로 시작해. AI 참새들과 한 테이블에 앉아.'},
    {key:'rounds',label:'길이',def:'1',
     options:[['1','짧게','친 한 바퀴'],['2','길게','친 두 바퀴']],
     hint:'친이 모두에게 한 번씩 돌아가면 종료. 길게는 두 바퀴를 돌아.'},
    {key:'diff',label:'AI 난이도',def:'1',
     options:[['0','쉬움','실수가 잦아'],['1','보통','적당히 잘해'],['2','어려움','최적에 가깝게']]}
  ],
  rules:[
    '패는 1~9 숫자패와 발·중, 각 4장씩 총 44장이야. 숫자패는 종류마다 1장이 <b>적패</b>(빨간 패)이고, 중은 전부 적패야.',
    '손패 5장으로 시작해 내 차례에 1장 뽑고 1장 버려. <b>몸통 두 개</b>(연속 3장 또는 같은 패 3장)를 만들고 <b>5점 이상</b>이면 오를 수 있어.',
    '점수: 연속 몸통 +1, 같은 패 몸통 +2, 적패 1장마다 +1, 도라와 같은 종류 1장마다 +1, 탕야오(1·9·발·중 없음) +1, 찬타(양쪽 몸통이 끝패 중심) +2.',
    '역만: 올그린 +10, 진요 +15, 슈퍼레드 +20. 몸통 점수는 따로 더해.',
    '뽑아서 오르면 <b>쯔모</b>(모두가 나눠 냄), 남이 버린 패로 오르면 <b>론</b>(버린 사람이 전부 냄). 내가 버린 종류의 패로는 론할 수 없어.',
    '친이 오르면 +2점 보너스(5점 조건에는 포함 안 됨). 패산이 다 떨어지면 그 국은 무승부야.'
  ],
  rulesHtml:function(){
    var T=function(t,red){ return mjTileHtml({t:t,red:!!red},'w34',true); };
    var rows=[
      [T('2')+T('3')+T('4'),'손패 5장으로 시작해 내 차례에 1장 뽑고 1장 버려. <b>몸통 두 개</b>(연속 3장 또는 같은 패 3장)를 만들고 <b>5점 이상</b>이면 오를 수 있어.'],
      [T('5',true)+T('중',true),'패는 1~9 숫자패와 발·중 각 4장, 총 44장. 숫자패는 종류마다 1장이 <b>적패</b>이고 중은 전부 적패야. 적패는 1장마다 +1점.'],
      [T('발')+T('발')+T('발'),'<b>점수</b> 연속 몸통 +1, 같은 패 몸통 +2, 도라와 같은 종류 1장마다 +1, 탕야오(1·9·발·중 없음) +1, 찬타(양쪽 몸통이 끝패 중심) +2.'],
      [T('8')+T('8')+T('8'),'<b>역만</b> 올그린(2·3·4·6·8·발만) +10, 진요(1·9·발·중만) +15, 슈퍼레드(전부 적패) +20. 몸통 점수는 따로 더해.'],
      [T('1')+T('9'),'<b>쯔모</b>는 모두가 나눠 내고 <b>론</b>은 버린 사람이 전부 내. 내가 버린 종류로는 론할 수 없어(후리텐).'],
      [T('7'),'<b>친</b>이 오르면 +2점 보너스(5점 조건에는 포함 안 됨). 친은 국마다 다음 사람으로 넘어가고, 패산이 다 떨어지면 무승부야.']
    ];
    return rows.map(function(r){
      return '<li class="mjx-rule"><span class="ric">'+r[0]+'</span><span>'+r[1]+'</span></li>';
    }).join('');
  },
  start:function(opts){
    var count=+opts.count;
    mj={count:count,diff:+opts.diff,totalHands:count*(+opts.rounds),
        handNo:0,dealer:Math.floor(Math.random()*count),over:false,busy:false,
        phase:'play',sel:-1,lastDiscard:null,result:null,dealAnim:false,drawAnim:false,
        players:ngPlayerNames(count).map(function(n,i){
          return {name:n,isAI:i>0,points:40,hand:[],discards:[]};
        })};
    mjStartHand();
  }
};

/* ---- flow ---- */
function mjStartHand(){
  mj.handNo++;
  mj.busy=false; mj.pendingRon=null; mj.phase='play';
  mj.sel=-1; mj.lastDiscard=null; mj.result=null; mj.dealAnim=true; mj.drawAnim=false;
  var wall=[];
  MJ_TYPES.forEach(function(t){
    for(var i=0;i<4;i++) wall.push({t:t,red:t==='중'||(t!=='발'&&i===0)});
  });
  shuffle(wall);
  mj.dora=wall.pop();
  mj.players.forEach(function(p){
    p.hand=wall.splice(0,5); p.discards=[]; mjSort(p.hand);
  });
  mj.wall=wall;
  mj.turn=mj.dealer;
  mj.drawn=null;
  ngLog(mj.handNo+'국 시작 · 친은 '+esc(mj.players[mj.dealer].name)+' · 도라 '+mjTileName(mj.dora));
  mjBeginTurn();
}
function mjBeginTurn(){
  if(mj.over) return;
  if(mj.wall.length===0){ mjEndHand(null,'패산이 다 떨어졌어. 이번 국은 무승부야.'); return; }
  var p=mj.players[mj.turn];
  var tile=mj.wall.pop();
  p.hand.push(tile); mjSort(p.hand);
  mj.drawn=tile; mj.sel=-1; mj.drawAnim=true;
  if(p.isAI){
    ngMsg('<b>'+esc(p.name)+'</b> 차례야. 패를 뽑았어.');
    mjRender();
    ngLater(function(){ mjAiTurn(p); },850);
  }else{
    var s=mjScoreHand(p.hand,mj.dora.t);
    if(s&&s.score>=5){
      ngMsg('뽑은 패는 <b>'+mjTileName(tile)+'</b>. 몸통 두 개에 <b>'+s.score+'점</b>이야. 쯔모할 수 있어!');
    }else if(s){
      ngMsg('뽑은 패는 <b>'+mjTileName(tile)+'</b>. 몸통은 됐는데 '+s.score+'점으로 5점에 못 미쳐. 버릴 패를 골라.');
    }else{
      ngMsg('뽑은 패는 <b>'+mjTileName(tile)+'</b>. 버릴 패를 눌러 골라줘.');
    }
    mjRender();
  }
}
function mjAiTurn(p){
  if(mj.over||mj.phase!=='play') return;
  var s=mjScoreHand(p.hand,mj.dora.t);
  if(s&&s.score>=5){ mjWin(mj.turn,'tsumo',s,null); return; }
  var best=null;
  p.hand.forEach(function(tile,i){
    var rest=p.hand.filter(function(_,j){ return j!==i; });
    var v=mjEval5(rest,mj.dora.t)+ngNoise(mj.diff,3.2);
    if(mj.wall.length<12){
      var seen=0;
      mj.players.forEach(function(q){ q.discards.forEach(function(d){ if(d.t===tile.t) seen++; }); });
      v+=seen*0.35*(mj.diff===2?1.6:0.7);
    }
    if(!best||v>best.v) best={i:i,v:v};
  });
  mjDiscard(mj.turn,best.i);
}
function mjDiscard(playerIdx,tileIdx){
  var p=mj.players[playerIdx];
  var tile=p.hand.splice(tileIdx,1)[0];
  p.discards.push(tile);
  mjSort(p.hand);
  mj.drawn=null; mj.sel=-1;
  mj.lastDiscard={player:playerIdx,tile:tile,fresh:true};
  ngLog(esc(p.name)+'가 <b>'+mjTileName(tile)+'</b> 버림');
  var humanRon=null, aiRons=[];
  mj.players.forEach(function(q,i){
    if(i===playerIdx) return;
    var furiten=q.discards.some(function(d){ return d.t===tile.t; });
    if(furiten) return;
    var s=mjScoreHand(q.hand.concat([tile]),mj.dora.t);
    if(s&&s.score>=5){
      if(i===0) humanRon={score:s,from:playerIdx,tile:tile};
      else aiRons.push({idx:i,score:s});
    }
  });
  mj.pendingAiRons=aiRons;
  if(humanRon){
    mj.pendingRon=humanRon;
    ngMsg('<b>'+esc(p.name)+'</b>가 버린 <b>'+mjTileName(tile)+'</b>로 론할 수 있어! <b>'+humanRon.score.score+'점</b>이야.');
    mjRender();
    return;
  }
  mjRender();
  mjAfterDiscard(playerIdx,tile,false);
}
function mjAfterDiscard(fromIdx,tile,humanDeclined){
  var aiRons=mj.pendingAiRons||[];
  mj.pendingAiRons=[];
  if(aiRons.length){
    ngMsg('누군가 론을 선언했어…');
    ngLater(function(){
      aiRons.forEach(function(r){
        mj.players[r.idx].hand.push(tile);
      });
      mjWinMulti(aiRons.map(function(r){ return {idx:r.idx,score:r.score}; }),'ron',fromIdx);
    },750);
    return;
  }
  mj.turn=(fromIdx+1)%mj.count;
  ngLater(mjBeginTurn,520);
}
function mjPay(fromIdx,toIdx,amount){
  var pay=Math.min(amount,Math.max(0,mj.players[fromIdx].points));
  mj.players[fromIdx].points-=pay;
  mj.players[toIdx].points+=pay;
  if(mj._deltas){ mj._deltas[fromIdx]-=pay; mj._deltas[toIdx]+=pay; }
  return pay;
}
function mjWin(winnerIdx,kind,score,discarderIdx){
  mjWinMulti([{idx:winnerIdx,score:score}],kind,discarderIdx);
}
function mjWinMulti(wins,kind,discarderIdx){
  mj._deltas=mj.players.map(function(){ return 0; });
  var lines=[],winInfos=[];
  wins.forEach(function(w){
    var total=w.score.score+(w.idx===mj.dealer?2:0);
    var detail=w.score.detail.slice();
    if(w.idx===mj.dealer) detail.push('친 보너스 +2');
    var got=0;
    if(kind==='tsumo'){
      var share=Math.ceil(total/(mj.count-1));
      mj.players.forEach(function(p,i){ if(i!==w.idx) got+=mjPay(i,w.idx,share); });
      lines.push('<b>'+esc(mj.players[w.idx].name)+' 쯔모!</b> '+total+'점 · 받은 점수 '+got+'점');
    }else{
      got=mjPay(discarderIdx,w.idx,total);
      lines.push('<b>'+esc(mj.players[w.idx].name)+' 론!</b> '+total+'점 · '+
        esc(mj.players[discarderIdx].name)+'가 '+got+'점 냈어');
    }
    mjSort(mj.players[w.idx].hand);
    winInfos.push({idx:w.idx,kind:kind,score:w.score.score,total:total,detail:detail,got:got,
      hand:mj.players[w.idx].hand.slice()});
  });
  mj.result={wins:winInfos,kind:kind,discarder:discarderIdx,deltas:mj._deltas.slice()};
  mj._deltas=null;
  mjEndHand(wins,lines.join('<br>'));
}
function mjEndHand(wins,msg){
  mj.busy=true; mj.phase='end'; mj.sel=-1; mj.pendingRon=null;
  if(!wins) mj.result={wins:[],kind:'draw',discarder:null,
    deltas:mj.players.map(function(){ return 0; })};
  ngMsg(msg);
  ngLog(msg.replace(/<[^>]+>/g,''));
  mjRender();
}
function mjNextHand(){
  if(mj.handNo>=mj.totalHands){
    mj.over=true; mj.phase='over';
    mjRender();
    mjFinalOverlay();
  }else{
    mj.dealer=(mj.dealer+1)%mj.count;
    mjStartHand();
  }
}
function mjFinalOverlay(){
  var rows=mj.players.map(function(p,i){ return {name:p.name,score:p.points,idx:i}; })
    .sort(function(a,b){ return b.score-a.score; });
  var winners=rows.filter(function(r){ return r.score===rows[0].score; });
  var iWon=winners.some(function(r){ return r.idx===0; });
  var html='<div class="mjx-pop"><div class="pop-art">'+mjSparrow(winners[0].idx,'happy')+'</div>'+
    '<h3>'+esc(winners.map(function(w){ return w.name; }).join(', '))+' 승리!</h3>'+
    '<p style="text-align:center">전 '+mj.totalHands+'국 종료. '+(iWon?'마작방의 주인공은 너야!':'다음 판엔 꼭 이기자.')+'</p>'+
    '<div class="mjx-rank">'+rows.map(function(r){
      var rank=1+rows.filter(function(x){ return x.score>r.score; }).length;
      return '<div class="rrow'+(rank===1?' first':'')+'"><span class="rk">'+rank+'위</span>'+
        '<span class="av">'+mjSparrow(r.idx,rank===1?'happy':(r.idx===0?'sad':'normal'))+'</span>'+
        '<span>'+esc(r.name)+(r.idx===0?' (나)':'')+'</span>'+
        '<span class="sc">'+r.score+'<small>점</small></span></div>';
    }).join('')+'</div>'+
    '<div class="row-btns"><button class="primary" id="mjxAgain">한 판 더</button>'+
    '<button id="mjxHub">보드방앗간으로</button></div></div>';
  showOverlay(html);
  $('mjxAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  $('mjxHub').addEventListener('click',function(){
    ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
  });
}

/* ---- help / zoom / confirm overlays ---- */
function mjHelpOverlay(){
  var T=function(t,red){ return mjTileHtml({t:t,red:!!red},'w34',true); };
  function row(tiles,text,pts){
    return '<div class="mjx-help-row"><span class="ric">'+tiles+'</span><span>'+text+'</span>'+
      (pts?'<span class="pts">'+pts+'</span>':'')+'</div>';
  }
  var html='<div class="mjx-pop"><h3>참새작 족보</h3>'+
    '<p style="text-align:center">몸통 두 개 + <b>5점 이상</b>이면 오를 수 있어.<br>일반 마작과 달리 머리(짝)는 필요 없어.</p>'+
    '<div class="mjx-help-sec">몸통 점수</div>'+
    row(T('2')+T('3')+T('4'),'연속 3장 몸통','+1')+
    row(T('발')+T('발')+T('발'),'같은 패 3장 몸통','+2')+
    '<div class="mjx-help-sec">추가 점수</div>'+
    row(T('5',true),'적패 1장마다 (중은 전부 적패)','+1')+
    row(T('7'),'도라와 같은 종류 1장마다. 테이블 가운데 패가 도라야','+1')+
    row(T('3')+T('4')+T('5'),'탕야오 · 1·9·발·중이 하나도 없을 때','+1')+
    row(T('1')+T('2')+T('3'),'찬타 · 양쪽 몸통이 모두 끝패(1·9·발·중) 중심일 때','+2')+
    row(T('중',true),'친이 오르면 보너스 (5점 조건에는 포함 안 됨)','+2')+
    '<div class="mjx-help-sec">역만 (몸통 점수에 더해져)</div>'+
    row(T('2')+T('3')+T('4')+T('8'),'올그린 · 2·3·4·6·8·발만으로 (적패 제외)','+10')+
    row(T('1')+T('9')+T('발'),'진요 · 1·9·발·중만으로','+15')+
    row(T('5',true)+T('6',true)+T('중',true),'슈퍼레드 · 6장 전부 적패','+20')+
    '<div class="mjx-help-sec">오르는 법</div>'+
    row(T('6'),'뽑아서 오르면 <b>쯔모</b>, 모두가 나눠 내. 남이 버린 패로 오르면 <b>론</b>, 버린 사람이 전부 내.')+
    row(T('9'),'내가 버린 종류의 패로는 론할 수 없어(후리텐). 점수가 모자라면 가진 만큼만 내.')+
    '<div class="row-btns"><button class="primary" id="mjxHelpClose">닫기</button></div></div>';
  showOverlay(html);
  $('mjxHelpClose').addEventListener('click',hideOverlay);
}
function mjPoolZoom(idx){
  var p=mj.players[idx];
  var html='<div class="mjx-pop"><h3>'+esc(p.name)+'의 버린 패</h3>'+
    '<p style="text-align:center">버린 순서대로야. '+(p.discards.length?p.discards.length+'장 버렸어.':'아직 버린 패가 없어.')+'</p>'+
    '<div class="mjx-zoom-pool">'+
    (p.discards.length?p.discards.map(function(t,i){
      return '<span class="mjx-zoom-unit">'+mjTileHtml(t,'')+'<span class="no">'+(i+1)+'번째</span></span>';
    }).join(''):'<span style="color:#8a7355;font-weight:700">없음</span>')+
    '</div><div class="row-btns"><button class="primary" id="mjxZoomClose">닫기</button></div></div>';
  showOverlay(html);
  $('mjxZoomClose').addEventListener('click',hideOverlay);
}
function mjConfirmDialog(kind){
  var isRestart=kind==='restart';
  showOverlay('<div class="mjx-pop"><div class="pop-art">'+mjSparrow(0,'wow')+'</div>'+
    '<h3>'+(isRestart?'처음부터 다시 할까?':'설정으로 돌아갈까?')+'</h3>'+
    '<p style="text-align:center">지금까지의 국과 점수는 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="mjxPopYes">'+
    (isRestart?'다시 시작':'설정으로')+'</button>'+
    '<button id="mjxPopNo">계속하기</button></div></div>');
  $('mjxPopNo').addEventListener('click',hideOverlay);
  $('mjxPopYes').addEventListener('click',function(){
    hideOverlay();
    if(isRestart){ ngStartCurrent(); }
    else{
      ngGameId++; ngClearTimers();
      $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
    }
  });
}

/* ---- render ---- */
function mjPoolHtml(idx){
  var p=mj.players[idx];
  var inner=p.discards.length?p.discards.map(function(t,i){
    var latest=mj.lastDiscard&&mj.lastDiscard.fresh&&mj.lastDiscard.player===idx&&i===p.discards.length-1;
    return mjTileHtml(t,'pool'+(latest?' latest':''));
  }).join(''):'<span class="empty">아직 버린 패 없음</span>';
  return '<button type="button" class="mjx-pool" data-mj-pool="'+idx+'" aria-label="'+
    esc(p.name)+'의 버린 패 크게 보기">'+inner+'</button>';
}
function mjSeatHtml(idx,reveal){
  var p=mj.players[idx];
  var isTurn=mj.phase==='play'&&mj.turn===idx;
  var isWinner=mj.result&&mj.result.wins.some(function(w){ return w.idx===idx; });
  var mood=isWinner?'happy':(mj.phase==='end'&&mj.result&&mj.result.wins.length?'sad':'normal');
  var delta=(mj.phase==='end'||mj.phase==='over')&&mj.result?mj.result.deltas[idx]:0;
  var html='<div class="mjx-seat'+(isTurn?' active':'')+(isWinner?' winner':'')+'">'+
    '<div class="mjx-seat-head"><span class="av">'+mjSparrow(idx,mood)+'</span>'+
    '<span class="nm">'+esc(p.name)+'</span>'+
    (idx===mj.dealer?'<span class="mjx-badge dealer">친</span>':'')+
    '<span class="pts"><b>'+p.points+'</b>'+
    (delta?'<small class="delta '+(delta>0?'plus':'minus')+'">'+(delta>0?'+':'')+delta+'</small>':'<small>점</small>')+
    '</span></div>';
  if(reveal){
    html+='<div class="mjx-reveal">'+p.hand.map(function(t){ return mjTileHtml(t,''); }).join('')+'</div>';
  }else{
    var fresh=mj.drawAnim&&isTurn;
    html+='<div class="mjx-backs" aria-label="손패 '+p.hand.length+'장">'+mjBacksHtml(p.hand.length,fresh)+'</div>';
  }
  html+='<div class="mjx-pool-lab">버린 패</div>'+mjPoolHtml(idx)+'</div>';
  return html;
}
function mjCenterHtml(){
  var turnName=mj.phase==='play'?mj.players[mj.turn].name+' 차례':'국 종료';
  return '<div class="mjx-center">'+
    '<div class="mjx-cinfo"><b>'+mj.handNo+' / '+mj.totalHands+'국</b>'+
    '<span>친 '+esc(mj.players[mj.dealer].name)+'</span></div>'+
    '<div class="mjx-dora">'+mjTileHtml(mj.dora,'w34')+
    '<div class="dtxt"><b>도라 <i>'+mjTileName(mj.dora)+'</i></b>'+
    '<small>같은 종류 1장마다 +1점</small></div></div>'+
    '<div class="mjx-cinfo right"><b>패산 '+mj.wall.length+'장</b>'+
    '<span>'+esc(turnName)+'</span></div></div>';
}
function mjMySeatHtml(reveal){
  var me=mj.players[0];
  var isTurn=mj.phase==='play'&&mj.turn===0;
  var isWinner=mj.result&&mj.result.wins.some(function(w){ return w.idx===0; });
  var mood=isWinner?'happy':(mj.phase==='end'&&mj.result&&mj.result.wins.length?'sad':'normal');
  var delta=(mj.phase==='end'||mj.phase==='over')&&mj.result?mj.result.deltas[0]:0;
  return '<div class="mjx-myseat">'+
    '<div class="mjx-myinfo'+(isTurn?' active':'')+(isWinner?' winner':'')+'">'+
    '<span class="av">'+mjSparrow(0,mood)+'</span>'+
    '<span class="nm">나'+(mj.dealer===0?'<span class="mjx-badge dealer">친</span>':'')+'</span>'+
    '<span class="pts">'+me.points+'<small>점</small>'+
    (delta?' <small class="delta" style="color:'+(delta>0?'#ffe9a8':'#ffb3a3')+'">'+(delta>0?'+':'')+delta+'</small>':'')+
    '</span></div>'+
    '<div class="mjx-mypool"><div class="mjx-pool-lab">내 버린 패</div>'+
    mjPoolHtml(0)+'</div></div>';
}
function mjSettleHtml(){
  if((mj.phase!=='end'&&mj.phase!=='over')||!mj.result) return '';
  var r=mj.result;
  var last=mj.handNo>=mj.totalHands;
  var html='<div class="mjx-settle">';
  if(r.kind==='draw'){
    html+='<h4>유국</h4><div class="cap">패산이 다 떨어졌어. 점수 이동 없이 다음 국으로 넘어가.'+
      (last?'':'<br>다음 친은 '+esc(mj.players[(mj.dealer+1)%mj.count].name)+'야.')+'</div>';
  }else{
    var kindLabel=r.kind==='tsumo'?'쯔모':'론';
    html+='<h4><span class="stamp">'+kindLabel+'</span>'+
      r.wins.map(function(w){ return esc(mj.players[w.idx].name); }).join(', ')+'</h4>'+
      '<div class="cap">'+(r.kind==='tsumo'?'모두가 나눠 냈어.':
        esc(mj.players[r.discarder].name)+'가 버린 패로 올랐어.')+
        (last?'':' 다음 친은 '+esc(mj.players[(mj.dealer+1)%mj.count].name)+'야.')+'</div>';
    r.wins.forEach(function(w){
      html+='<div class="mjx-win-unit'+(w.idx===0?' me':'')+'">'+
        '<div class="mjx-win-head"><span class="av">'+mjSparrow(w.idx,'happy')+'</span>'+
        '<span class="nm">'+esc(mj.players[w.idx].name)+(w.idx===mj.dealer?' · 친':'')+'</span>'+
        '<span class="sc"><b>'+w.total+'점</b><small>받은 점수 '+w.got+'점</small></span></div>'+
        '<div class="mjx-win-hand">'+w.hand.map(function(t,i){
          return '<span class="mjt'+(t.t===mj.dora.t?' dora':'')+'" style="--d:'+(i*80)+'ms" title="'+mjTileName(t)+'">'+
            mjTileSvg(t)+(t.t===mj.dora.t?'<span class="dtag">도라</span>':'')+'</span>';
        }).join('')+'</div>'+
        '<div class="mjx-detail">'+w.detail.map(function(d){
          var hot=/역만|올그린|진요|슈퍼레드|친 보너스/.test(d);
          return '<span'+(hot?' class="hot"':'')+'>'+esc(d)+'</span>';
        }).join('')+'</div></div>';
    });
  }
  html+='<div class="mjx-deltas">'+mj.players.map(function(p,i){
    var d=r.deltas[i];
    return '<div class="mjx-delta-row"><span class="av">'+mjSparrow(i,'normal')+'</span>'+
      '<span class="nm">'+esc(p.name)+'</span>'+
      '<span class="tot">누적 '+p.points+'점</span>'+
      '<span class="d '+(d>0?'plus':d<0?'minus':'zero')+'">'+(d>0?'+'+d:d)+'점</span></div>';
  }).join('')+'</div></div>';
  return html;
}
function mjDockHtml(){
  var me=mj.players[0];
  var myTurn=mj.phase==='play'&&mj.turn===0&&me.hand.length===6&&!mj.pendingRon;
  var status='';
  if(mj.phase==='end'||mj.phase==='over'){
    status='<span class="mjx-status">'+(mj.handNo>=mj.totalHands?'마지막 국 종료':'국 종료')+'</span>';
  }else if(mj.pendingRon){
    status='<span class="mjx-status"><b>론 기회!</b> '+mj.pendingRon.score.score+'점</span>';
  }else if(myTurn){
    var s=mjScoreHand(me.hand,mj.dora.t);
    if(s&&s.score>=5) status='<span class="mjx-status"><b>쯔모 가능</b> '+s.score+'점</span>';
    else if(s) status='<span class="mjx-status">몸통 완성 <b>'+s.score+'점</b> · 5점 필요</span>';
    else status='<span class="mjx-status"><b>내 차례</b> 버릴 패를 골라</span>';
  }else if(me.hand.length===5){
    var waits=mjWaits(me.hand,mj.dora.t);
    if(waits.length){
      status='<span class="mjx-status">대기 <span class="wait-tiles">'+
        waits.map(function(t){ return mjTileHtml({t:t,red:t==='중'},''); }).join('')+
        '</span> 오면 오를 수 있어</span>';
    }else{
      status='<span class="mjx-status">'+esc(mj.players[mj.turn].name)+' 차례</span>';
    }
  }else{
    status='<span class="mjx-status">'+esc(mj.players[mj.turn].name)+' 차례</span>';
  }
  var html='<div class="mjx-dock"><div class="mjx-dock-head">'+
    '<span class="t">내 손패</span>'+status+
    '<button type="button" class="mjx-help-btn" data-mj-help>족보 보기</button></div>'+
    '<div class="mjx-hand">';
  me.hand.forEach(function(t,i){
    var isDrawn=mj.drawn===t&&mj.turn===0&&mj.phase==='play';
    var cls='mjx-htile'+(myTurn?' pickable':'')+(mj.sel===i?' sel':'')+
      (isDrawn?' drawn':'')+(mj.dealAnim?' deal':'')+
      (isDrawn&&mj.drawAnim?' justdrew':'');
    html+='<button type="button" class="'+cls+'" style="--d:'+(i*70)+'ms" data-mj-tile="'+i+'" '+
      (myTurn?'':'disabled ')+'aria-label="'+mjTileName(t)+(t.t===mj.dora.t?' 도라':'')+(isDrawn?' 뽑은 패':'')+'">'+
      mjTileHtml(t,'')+'</button>';
  });
  html+='</div><div class="mjx-act">';
  if(mj.phase==='over'){
    html+='<button type="button" class="mjx-btn next" data-mj-final>최종 결과 다시 보기</button>';
  }else if(mj.phase==='end'){
    var last=mj.handNo>=mj.totalHands;
    html+='<button type="button" class="mjx-btn next" data-mj-next>'+
      (last?'최종 결과 보기':'다음 국으로')+
      '<small>'+(last?'전 '+mj.totalHands+'국 종료':(mj.handNo+1)+' / '+mj.totalHands+'국 · 친 '+esc(mj.players[(mj.dealer+1)%mj.count].name))+'</small></button>';
  }else if(mj.pendingRon){
    var r=mj.pendingRon;
    html+='<span class="sel-txt"><b>'+mjTileName(r.tile)+'</b>로 론하면 <b>'+r.score.score+'점</b><br>'+esc(r.score.detail.join(' · '))+'</span>'+
      '<button type="button" class="mjx-btn pass" data-mj-ron-pass>넘기기</button>'+
      '<button type="button" class="mjx-btn win" data-mj-ron>론!</button>';
  }else if(myTurn){
    var s2=mjScoreHand(me.hand,mj.dora.t);
    var selTile=mj.sel>=0?me.hand[mj.sel]:null;
    html+='<span class="sel-txt">'+(selTile
      ?'<b>'+mjTileName(selTile)+'</b> 버릴까?'
      :'패를 눌러 고르고, 버리기를 눌러 확정해')+'</span>';
    if(s2&&s2.score>=5){
      html+='<button type="button" class="mjx-btn win" data-mj-tsumo>쯔모!<small>'+s2.score+'점 · '+esc(s2.detail.join(' · '))+'</small></button>';
    }
    html+='<button type="button" class="mjx-btn discard" data-mj-discard '+(selTile?'':'disabled')+'>'+
      (selTile?mjTileName(selTile)+' 버리기':'버리기')+'</button>';
  }else{
    html+='<span class="sel-txt">'+esc(mj.players[mj.turn].name)+'가 생각 중이야… 버린 패를 잘 봐둬</span>';
  }
  html+='</div></div>';
  return html;
}
function mjRender(){
  var reveal=mj.phase==='end'||mj.phase==='over';
  var opps=[];
  for(var i=1;i<mj.count;i++) opps.push(i);
  var html='<div class="mjx-table"><div class="mjx-felt">'+
    '<div class="mjx-opps n'+opps.length+'">'+
    opps.map(function(idx){ return mjSeatHtml(idx,reveal); }).join('')+'</div>'+
    mjCenterHtml()+mjMySeatHtml(reveal)+
    '</div></div>';
  html+=mjSettleHtml();
  html+=mjDockHtml();
  html+='<div class="mjx-foot"><button type="button" data-mj-restart>다시 시작</button>'+
    '<button type="button" data-mj-setup>설정으로</button></div>';
  ngArea(html);
  ngActions([]);
  mj.dealAnim=false; mj.drawAnim=false;
  if(mj.lastDiscard) mj.lastDiscard.fresh=false;
  var area=$('ngArea');
  area.querySelectorAll('[data-mj-tile]').forEach(function(b){
    b.addEventListener('click',function(){
      if(mj.phase!=='play'||mj.turn!==0||mj.pendingRon) return;
      var idx=+b.dataset.mjTile;
      mj.sel=(mj.sel===idx?-1:idx);
      mjRender();
    });
  });
  var discardBtn=area.querySelector('[data-mj-discard]');
  if(discardBtn) discardBtn.addEventListener('click',function(){
    if(mj.phase!=='play'||mj.turn!==0||mj.pendingRon||mj.sel<0) return;
    var idx=mj.sel; mj.sel=-1;
    mjDiscard(0,idx);
  });
  var tsumoBtn=area.querySelector('[data-mj-tsumo]');
  if(tsumoBtn) tsumoBtn.addEventListener('click',function(){
    if(mj.phase!=='play'||mj.turn!==0) return;
    var s=mjScoreHand(mj.players[0].hand,mj.dora.t);
    if(s&&s.score>=5) mjWin(0,'tsumo',s,null);
  });
  var ronBtn=area.querySelector('[data-mj-ron]');
  if(ronBtn) ronBtn.addEventListener('click',function(){
    if(!mj.pendingRon) return;
    var r=mj.pendingRon; mj.pendingRon=null;
    mj.players[0].hand.push(r.tile);
    mjWin(0,'ron',r.score,r.from);
  });
  var ronPass=area.querySelector('[data-mj-ron-pass]');
  if(ronPass) ronPass.addEventListener('click',function(){
    if(!mj.pendingRon) return;
    var r=mj.pendingRon; mj.pendingRon=null;
    mjRender();
    mjAfterDiscard(r.from,r.tile,true);
  });
  var nextBtn=area.querySelector('[data-mj-next]');
  if(nextBtn) nextBtn.addEventListener('click',function(){
    if(mj.phase==='end') mjNextHand();
  });
  var finalBtn=area.querySelector('[data-mj-final]');
  if(finalBtn) finalBtn.addEventListener('click',mjFinalOverlay);
  var helpBtn=area.querySelector('[data-mj-help]');
  if(helpBtn) helpBtn.addEventListener('click',mjHelpOverlay);
  area.querySelectorAll('[data-mj-pool]').forEach(function(b){
    b.addEventListener('click',function(){ mjPoolZoom(+b.dataset.mjPool); });
  });
  area.querySelector('[data-mj-restart]').addEventListener('click',function(){
    if(mj.over) ngStartCurrent(); else mjConfirmDialog('restart');
  });
  area.querySelector('[data-mj-setup]').addEventListener('click',function(){
    if(mj.over){
      ngGameId++; ngClearTimers();
      $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
    }else mjConfirmDialog('setup');
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('mj-mode')) return;
  if(!mj||mj.over||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  showOverlay('<div class="mjx-pop"><div class="pop-art">'+mjSparrow(0,'wow')+'</div>'+
    '<h3>보드방앗간으로 나갈까?</h3>'+
    '<p style="text-align:center">진행 중인 게임이 끝나고 점수가 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="mjxLeaveYes">나가기</button>'+
    '<button id="mjxLeaveNo">계속하기</button></div></div>');
  $('mjxLeaveNo').addEventListener('click',hideOverlay);
  $('mjxLeaveYes').addEventListener('click',function(){
    ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
  });
},true);



ngOpenGame('sparrow');
