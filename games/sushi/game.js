/* ================= 초밥왕 : 아기자기한 초밥집 ================= */
var SUSHI_DEFS={
  tempura:{name:'튀김',ds:'2장 모으면 5점',bg:'#fff1d6',ac:'#e8930c'},
  sashimi:{name:'사시미',ds:'3장 모으면 10점',bg:'#ffe4e6',ac:'#e05260'},
  dumpling:{name:'만두',ds:'많을수록 점수↑',bg:'#fff3d9',ac:'#c97b1e'},
  maki1:{name:'김초밥',ds:'아이콘 1개',bg:'#e3f2e4',ac:'#2f7d4f',icons:1},
  maki2:{name:'김초밥',ds:'아이콘 2개',bg:'#e3f2e4',ac:'#2f7d4f',icons:2},
  maki3:{name:'김초밥',ds:'아이콘 3개',bg:'#e3f2e4',ac:'#2f7d4f',icons:3},
  egg:{name:'계란초밥',ds:'1점',bg:'#fff7cc',ac:'#c79a06',pts:1},
  salmon:{name:'연어초밥',ds:'2점',bg:'#ffe8dd',ac:'#f26d4d',pts:2},
  squid:{name:'오징어초밥',ds:'3점',bg:'#e8f0fe',ac:'#5b7fb8',pts:3},
  wasabi:{name:'와사비',ds:'다음 초밥 3배',bg:'#e6f4d7',ac:'#4d7c0f'},
  chopsticks:{name:'젓가락',ds:'다음에 2장 고르기',bg:'#f3e8d8',ac:'#92600f'},
  pudding:{name:'푸딩',ds:'게임 끝에 정산',bg:'#ffedd5',ac:'#b45309'}
};
var SU_S=' stroke="#6b4a2f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
function suFace(x,y,s){
  s=s||1;
  return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
    '<circle cx="-9" cy="0" r="2.9" fill="#4a3421"/><circle cx="9" cy="0" r="2.9" fill="#4a3421"/>'+
    '<circle cx="-10" cy="-1.2" r="1" fill="#fff"/><circle cx="8" cy="-1.2" r="1" fill="#fff"/>'+
    '<path d="M-3.4 4.6q3.4 3.4 6.8 0" fill="none" stroke="#4a3421" stroke-width="2.4" stroke-linecap="round"/>'+
    '<ellipse cx="-16" cy="4.4" rx="4.6" ry="2.9" fill="#ffb3c1" opacity=".85"/>'+
    '<ellipse cx="16" cy="4.4" rx="4.6" ry="2.9" fill="#ffb3c1" opacity=".85"/></g>';
}
function suRice(x,y,w){
  return '<path d="M'+(x-w/2)+' '+y+'c0-13 9-20 '+(w/2)+' -20s'+(w/2)+' 7 '+(w/2)+' 20c0 10-8 15-'+(w/2)+' 15s-'+(w/2)+' -5-'+(w/2)+' -15z" fill="#fffdf6"'+SU_S+'/>'+
    '<g fill="#e8dcc4"><ellipse cx="'+(x-w/4)+'" cy="'+(y+3)+'" rx="4.4" ry="2.6"/><ellipse cx="'+(x+w/5)+'" cy="'+(y+7)+'" rx="4.4" ry="2.6"/><ellipse cx="'+x+'" cy="'+(y-6)+'" rx="4" ry="2.4"/></g>';
}
function suMakiRoll(cx,cy,r,fill){
  return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#2e4a38"'+SU_S+'/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*0.74)+'" fill="#fffdf6"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*0.40)+'" fill="'+fill+'"/>'+
    '<circle cx="'+(cx-r*0.34)+'" cy="'+(cy-r*0.3)+'" r="'+(r*0.13)+'" fill="#8fce82"/>'+
    '<circle cx="'+(cx+r*0.36)+'" cy="'+(cy+r*0.28)+'" r="'+(r*0.13)+'" fill="#ffc53d"/>';
}
var SU_ART={
  tempura:function(){
    return '<ellipse cx="50" cy="84" rx="34" ry="7" fill="rgba(107,74,47,.16)"/>'+
      '<path d="M62 18l20-11-4 15 13 2-15 11-10-8z" fill="#ff8a66"'+SU_S+'/>'+
      '<path d="M70 16l6 9M79 12l2 11" stroke="#d94f30" stroke-width="2.8" stroke-linecap="round" fill="none"/>'+
      '<path d="M30 78c-9-6-11-20-4-30 5-8 4-14 10-21 7-8 19-9 27-2 9 7 8 17 5 26-3 10-1 18-8 25-8 8-22 9-30 2z" fill="#f7b733"'+SU_S+'/>'+
      '<g fill="#fcd06b"><circle cx="34" cy="42" r="7"/><circle cx="52" cy="30" r="6.4"/><circle cx="62" cy="52" r="7"/><circle cx="40" cy="68" r="6.4"/></g>'+
      '<path d="M70 30c5 3 7 8 6 14M30 62c6 4 13 5 20 3" fill="none" stroke="#e8930c" stroke-width="3.4" stroke-linecap="round"/>'+
      suFace(47,54,0.95);
  },
  sashimi:function(){
    return '<path d="M18 80c10-14 24-20 32-20s22 6 32 20c-12 7-52 7-64 0z" fill="#6a9a4f"'+SU_S+'/>'+
      '<path d="M50 62v16M34 68l10-4M66 68l-10-4" stroke="#4d7a38" stroke-width="2.6" stroke-linecap="round" fill="none"/>'+
      '<g transform="rotate(-17 34 52)"><rect x="17" y="34" width="34" height="38" rx="10" fill="#ff9e9e"'+SU_S+'/>'+
      '<path d="M24 44c6 5 14 5 20 0M24 56c6 5 14 5 20 0" fill="none" stroke="#ffd3d3" stroke-width="3.4" stroke-linecap="round"/></g>'+
      '<g transform="rotate(17 66 52)"><rect x="49" y="34" width="34" height="38" rx="10" fill="#fff3e0"'+SU_S+'/>'+
      '<path d="M56 44c6 5 14 5 20 0M56 56c6 5 14 5 20 0" fill="none" stroke="#f0d3ac" stroke-width="3.4" stroke-linecap="round"/></g>'+
      '<rect x="33" y="24" width="34" height="44" rx="11" fill="#ff8a66"'+SU_S+'/>'+
      '<path d="M40 36c6 5 14 5 20 0M40 58c6 5 14 5 20 0" fill="none" stroke="#ffe0d1" stroke-width="3.6" stroke-linecap="round"/>'+
      suFace(50,47,0.9);
  },
  dumpling:function(){
    return '<ellipse cx="50" cy="82" rx="36" ry="7" fill="rgba(107,74,47,.16)"/>'+
      '<path d="M14 66c2-22 17-36 36-36s34 14 36 36c-10 9-62 9-72 0z" fill="#ffe9c4"'+SU_S+'/>'+
      '<path d="M16 68c12 8 56 8 68 0-3 8-14 12-34 12s-31-4-34-12z" fill="#f2b25c"'+SU_S+'/>'+
      '<path d="M28 38c3-6 9-9 13-6M44 31c3-5 9-6 13-2M60 33c4-3 9-1 11 4" fill="none"'+SU_S+'/>'+
      '<path d="M30 44c2 4 2 8 0 12M50 40c2 5 2 10 0 14M70 44c-2 4-2 8 0 12" fill="none" stroke="#e8cfa8" stroke-width="3" stroke-linecap="round"/>'+
      suFace(50,56,0.95);
  },
  maki1:function(){
    return '<ellipse cx="50" cy="84" rx="32" ry="7" fill="rgba(107,74,47,.16)"/>'+
      suMakiRoll(50,50,33,'#ff8a66')+suFace(50,52,0.8);
  },
  maki2:function(){
    return '<ellipse cx="50" cy="84" rx="36" ry="7" fill="rgba(107,74,47,.16)"/>'+
      suMakiRoll(33,58,24,'#ffc53d')+suMakiRoll(67,42,24,'#ff8a66')+suFace(67,44,0.62);
  },
  maki3:function(){
    return '<ellipse cx="50" cy="86" rx="37" ry="7" fill="rgba(107,74,47,.16)"/>'+
      suMakiRoll(50,36,21,'#ff8a66')+suMakiRoll(30,66,20,'#ffc53d')+suMakiRoll(70,66,20,'#ff9ec4')+
      suFace(50,38,0.55);
  },
  egg:function(){
    return '<ellipse cx="50" cy="86" rx="35" ry="7" fill="rgba(107,74,47,.16)"/>'+suRice(50,72,58)+
      '<rect x="17" y="26" width="66" height="34" rx="13" fill="#ffd93d"'+SU_S+'/>'+
      '<path d="M24 38c14-5 38-5 52 0" fill="none" stroke="#ffe98a" stroke-width="4" stroke-linecap="round"/>'+
      '<rect x="43" y="24" width="14" height="52" rx="4" fill="#2e4a38"'+SU_S+'/>'+
      suFace(50,43,0.85);
  },
  salmon:function(){
    return '<ellipse cx="50" cy="86" rx="35" ry="7" fill="rgba(107,74,47,.16)"/>'+suRice(50,72,58)+
      '<path d="M15 52c0-15 13-25 35-25s35 10 35 25c0 8-8 12-35 12s-35-4-35-12z" fill="#ff8a66"'+SU_S+'/>'+
      '<path d="M28 34c5 7 5 15 1 24M50 29c5 8 5 18 1 29M72 34c-5 7-5 15-1 24" fill="none" stroke="#ffe0d1" stroke-width="4.4" stroke-linecap="round"/>'+
      suFace(50,46,0.9);
  },
  squid:function(){
    return '<ellipse cx="50" cy="86" rx="35" ry="7" fill="rgba(107,74,47,.16)"/>'+suRice(50,72,58)+
      '<path d="M16 54c-2-16 13-27 34-27s36 11 34 27c-1 8-10 11-34 11s-33-3-34-11z" fill="#fdf6ec"'+SU_S+'/>'+
      '<path d="M30 34c4 6 4 13 1 21M50 30c4 7 4 16 1 27M70 34c-4 6-4 13-1 21" fill="none" stroke="#d9c8ae" stroke-width="3.4" stroke-linecap="round"/>'+
      '<path d="M74 26c7-7 16-5 17 2 1 6-6 9-11 5" fill="none" stroke="#e8a2b4" stroke-width="4.4" stroke-linecap="round"/>'+
      '<circle cx="88" cy="34" r="3" fill="#e8a2b4"/><circle cx="82" cy="39" r="2.6" fill="#e8a2b4"/>'+
      suFace(48,47,0.9);
  },
  wasabi:function(){
    return '<ellipse cx="50" cy="82" rx="34" ry="8" fill="#fff"'+SU_S+'/>'+
      '<ellipse cx="50" cy="79" rx="25" ry="5.4" fill="#e3f2e4"/>'+
      '<path d="M26 76c-3-13 6-20 13-24-2-9 5-16 13-15 9 1 13 9 11 16 8 4 12 12 10 23-14 5-33 5-47 0z" fill="#8fce62"'+SU_S+'/>'+
      '<path d="M40 52c4-5 11-6 16-2M34 66c6-4 14-4 20 0" fill="none" stroke="#cdeeb4" stroke-width="3.6" stroke-linecap="round"/>'+
      '<path d="M50 36c1-7 6-12 13-13-1 7-5 12-13 13z" fill="#6a9a4f"'+SU_S+'/>'+
      suFace(50,63,0.9);
  },
  chopsticks:function(){
    return '<ellipse cx="50" cy="86" rx="34" ry="7" fill="rgba(107,74,47,.16)"/>'+
      '<path d="M22 88L66 16" stroke="#b57a3a" stroke-width="7" stroke-linecap="round"/>'+
      '<path d="M38 90L84 26" stroke="#c98d4b" stroke-width="7" stroke-linecap="round"/>'+
      '<path d="M22 88L66 16M38 90L84 26" stroke="#6b4a2f" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>'+
      suMakiRoll(58,42,21,'#ff8a66')+suFace(58,44,0.55)+
      '<path d="M76 12l4 8 8-3-6 7 5 7-9-2-4 8-2-9-9 1 6-6-4-8 8 3z" fill="#ffc53d"'+SU_S+'/>';
  },
  pudding:function(){
    return '<ellipse cx="50" cy="84" rx="36" ry="8" fill="#fff"'+SU_S+'/>'+
      '<ellipse cx="50" cy="81" rx="27" ry="5.6" fill="#ffe4e6"/>'+
      '<path d="M28 38h44l-4 38c-.4 4-4 6-18 6s-17.6-2-18-6z" fill="#ffd93d"'+SU_S+'/>'+
      '<path d="M28 38h44l-1.2 11c-6 4-10-3-15 1s-9 3-13-1-9-2-13.6 2z" fill="#b45309"'+SU_S+'/>'+
      '<circle cx="50" cy="28" r="8" fill="#e05260"'+SU_S+'/>'+
      '<path d="M50 21c1-6 5-9 10-10" fill="none" stroke="#4d7a38" stroke-width="3.2" stroke-linecap="round"/>'+
      '<ellipse cx="47" cy="25" rx="2.6" ry="1.8" fill="#ffb3c1"/>'+
      suFace(50,63,0.9);
  }
};
function suArt(key){
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+SU_ART[key]()+'</svg>';
}
var SU_AVATARS=[
  {bg:'#ffe3d6',top:'#fff',label:'주방장'},
  {bg:'#dff2d8',top:'#6a9a4f',label:'말차'},
  {bg:'#f3e2cf',top:'#8a5a34',label:'코코아'},
  {bg:'#fff6e8',top:'#f2d5a0',label:'두부'},
  {bg:'#ffe3ee',top:'#ff9ec4',label:'모찌'}
];
function suAvatar(i){
  var a=SU_AVATARS[i%SU_AVATARS.length];
  var hat=i===0
    ? '<path d="M28 34c-6-2-8-11-3-16 3-3 8-3 11 0 2-5 8-8 14-8s12 3 14 8c3-3 8-3 11 0 5 5 3 14-3 16z" fill="#ffffff"'+SU_S+'/>'+
      '<rect x="27" y="32" width="46" height="9" rx="4" fill="#f26d4d"'+SU_S+'/>'
    : '<path d="M50 12c8 0 13 6 12 13-8 2-16 2-24 0-1-7 4-13 12-13z" fill="'+a.top+'"'+SU_S+'/>'+
      '<circle cx="50" cy="13" r="4.4" fill="#e05260"'+SU_S+'/>';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+
    '<circle cx="50" cy="52" r="42" fill="'+a.bg+'" stroke="#ecd9bd" stroke-width="3"/>'+hat+
    '<ellipse cx="50" cy="62" rx="27" ry="24" fill="#fffdf6"'+SU_S+'/>'+
    suFace(50,60,1.05)+'</svg>';
}

var su=null;
function suDeck(){
  var d=[];
  function add(k,n){ for(var i=0;i<n;i++) d.push(k); }
  add('tempura',14); add('sashimi',14); add('dumpling',14);
  add('maki1',6); add('maki2',12); add('maki3',8);
  add('salmon',10); add('squid',5); add('egg',5);
  add('pudding',10); add('wasabi',6); add('chopsticks',4);
  return shuffle(d);
}
function suCount(table,k){ return table.filter(function(c){ return c===k; }).length; }
function suMakiIcons(table){
  return suCount(table,'maki1')+suCount(table,'maki2')*2+suCount(table,'maki3')*3;
}
function suMakiCards(table){
  return suCount(table,'maki1')+suCount(table,'maki2')+suCount(table,'maki3');
}
/* 와사비 결합 상태: 깐 순서대로 다음 초밥에 붙어 */
function suPairInfo(table){
  var waiting=0,paired={egg:0,salmon:0,squid:0},plain={egg:0,salmon:0,squid:0};
  table.forEach(function(c){
    if(c==='wasabi') waiting++;
    else if(c==='egg'||c==='salmon'||c==='squid'){
      if(waiting>0){ paired[c]++; waiting--; }
      else plain[c]++;
    }
  });
  return {waiting:waiting,paired:paired,plain:plain,
    pairedTotal:paired.egg+paired.salmon+paired.squid};
}
function suMakiPoints(players){
  var icons=players.map(function(p){ return suMakiIcons(p.table); });
  var sorted=icons.slice().sort(function(a,b){ return b-a; });
  return players.map(function(p,i){
    if(icons[i]<=0) return 0;
    if(icons[i]===sorted[0]){
      var tieTop=icons.filter(function(m){ return m===sorted[0]; }).length;
      return Math.floor(6/tieTop);
    }
    if(sorted[0]>sorted[1]&&icons[i]===sorted[1]){
      var tie2=icons.filter(function(m){ return m===sorted[1]; }).length;
      return Math.floor(3/tie2);
    }
    return 0;
  });
}
var SU_DUMPLING_PTS=[0,1,3,6,10,15];
/* 정산 내역. 합계가 곧 라운드 점수라 표시와 계산이 어긋나지 않아 */
function suBreakdown(p,makiPts,makiRank){
  var t=p.table,lines=[],pair=suPairInfo(t);
  function line(key,label,detail,pts){ lines.push({key:key,label:label,detail:detail,pts:pts}); }
  var nTemp=suCount(t,'tempura');
  if(nTemp) line('tempura','튀김 ×'+nTemp,
    Math.floor(nTemp/2)+'세트 완성'+(nTemp%2?' · 1장 남음 (0점)':''),
    Math.floor(nTemp/2)*5);
  var nSash=suCount(t,'sashimi');
  if(nSash) line('sashimi','사시미 ×'+nSash,
    Math.floor(nSash/3)+'세트 완성'+(nSash%3?' · '+(nSash%3)+'장 남음 (0점)':''),
    Math.floor(nSash/3)*10);
  var nDum=suCount(t,'dumpling');
  if(nDum) line('dumpling','만두 ×'+nDum,
    nDum>=5?'5장 이상은 15점이 상한이야':nDum+'장 누적 점수',
    SU_DUMPLING_PTS[Math.min(nDum,5)]);
  var icons=suMakiIcons(t);
  if(icons) line('maki2','김초밥 아이콘 '+icons+'개',
    makiPts>0?(makiRank===1?'가장 많아서':'두 번째로 많아서')+' 순위 점수':'순위 점수 없음',
    makiPts);
  ['egg','salmon','squid'].forEach(function(k){
    var total=suCount(t,k);
    if(!total) return;
    var base=SUSHI_DEFS[k].pts;
    var pts=pair.plain[k]*base+pair.paired[k]*base*3;
    line(k,SUSHI_DEFS[k].name+' ×'+total,
      pair.paired[k]?'와사비 결합 '+pair.paired[k]+'장 ('+base+'점→'+(base*3)+'점)':base+'점씩',
      pts);
  });
  var nWas=suCount(t,'wasabi');
  if(nWas&&pair.waiting>0) line('wasabi','와사비 ×'+nWas,
    '초밥과 결합 못 한 와사비 '+pair.waiting+'장',0);
  var nChop=suCount(t,'chopsticks');
  if(nChop) line('chopsticks','젓가락 ×'+nChop,'안 쓴 젓가락은 0점',0);
  if(!lines.length) line('pudding','깐 카드 없음','',0);
  return {lines:lines,total:lines.reduce(function(s,l){ return s+l.pts; },0)};
}
function suMakiRanks(players){
  var icons=players.map(function(p){ return suMakiIcons(p.table); });
  return icons.map(function(v){
    if(v<=0) return 0;
    return 1+icons.filter(function(x){ return x>v; }).length;
  });
}
function suRoundScores(players){
  var mp=suMakiPoints(players),mr=suMakiRanks(players);
  return players.map(function(p,i){ return suBreakdown(p,mp[i],mr[i]).total; });
}
function suPuddingSettlement(players){
  var pud=players.map(function(p){ return p.pudding; });
  var maxP=Math.max.apply(null,pud),minP=Math.min.apply(null,pud);
  var deltas=players.map(function(){ return 0; });
  if(maxP===minP) return {deltas:deltas,maxP:maxP,minP:minP,msg:'푸딩 개수가 모두 같아서 정산 없음.'};
  var topN=pud.filter(function(x){ return x===maxP; }).length;
  var botN=pud.filter(function(x){ return x===minP; }).length;
  players.forEach(function(p,i){
    if(p.pudding===maxP) deltas[i]+=Math.floor(6/topN);
    if(p.pudding===minP&&players.length>2) deltas[i]-=Math.floor(6/botN);
  });
  return {deltas:deltas,maxP:maxP,minP:minP,
    msg:'푸딩 정산: 최다 '+maxP+'개 +'+Math.floor(6/topN)+'점'+
      (players.length===2?' (2인전은 최하 감점 없음)':', 최소 '+minP+'개 -'+Math.floor(6/botN)+'점')+'.'};
}
/* ---------- AI : 공개된 한 상과 자기 손패만 봐 ---------- */
function suCardValue(p,card,handSize,playerIdx){
  var t=p.table,pair=suPairInfo(t);
  switch(card){
    case 'egg': return pair.waiting>0?3:1;
    case 'salmon': return pair.waiting>0?6:2;
    case 'squid': return pair.waiting>0?9:3;
    case 'wasabi': return handSize>4?2.6:handSize>2?1.4:0.4;
    case 'tempura': return suCount(t,'tempura')%2===1?4.4:1.7;
    case 'sashimi': { var r=suCount(t,'sashimi')%3; return r===2?6.8:r===1?2.7:1.3; }
    case 'dumpling': { var d=suCount(t,'dumpling'); return [1.1,2.1,3.1,4.1,5.1,0.3][Math.min(d,5)]; }
    case 'maki1': case 'maki2': case 'maki3': {
      var icons=SUSHI_DEFS[card].icons;
      var mine=suMakiIcons(t);
      var others=su.players.filter(function(q,j){ return j!==playerIdx; })
        .map(function(q){ return suMakiIcons(q.table); });
      var bestOther=others.length?Math.max.apply(null,others):0;
      var v=icons*1.05;
      if(mine+icons>bestOther) v+=1.1;            /* 1위 탈환 */
      else if(mine<=bestOther&&mine+icons>=bestOther) v+=0.6;
      if(handSize<=2) v*=0.75;                    /* 막판엔 순위 확정 쪽 */
      return v;
    }
    case 'pudding': {
      var othersP=su.players.filter(function(q,j){ return j!==playerIdx; })
        .map(function(q){ return q.pudding; });
      var maxOther=othersP.length?Math.max.apply(null,othersP):0;
      var v=su.round===3?2.6:1.5;
      if(p.pudding<=maxOther) v+=0.7;             /* 뒤처지면 챙겨 */
      if(su.count===2) v*=0.8;                    /* 2인전은 감점 없음 */
      return v;
    }
    case 'chopsticks': return handSize>5?2.1:handSize>3?1.2:0.3;
  }
  return 0;
}
function suDenyValue(card,playerIdx){
  /* 내 남은 손패를 받을 사람(앞 순서)이 세트를 완성할 카드면 살짝 견제 */
  var receiver=su.players[(playerIdx-1+su.count)%su.count];
  if(!receiver||receiver===su.players[playerIdx]) return 0;
  var t=receiver.table;
  if(card==='tempura'&&suCount(t,'tempura')%2===1) return 0.9;
  if(card==='sashimi'&&suCount(t,'sashimi')%3===2) return 1.2;
  if(card==='squid'&&suPairInfo(t).waiting>0) return 1.1;
  if(card==='salmon'&&suPairInfo(t).waiting>0) return 0.7;
  return 0;
}
function suAiPick(p,playerIdx){
  var hand=p.hand;
  var scored=hand.map(function(c,i){
    var v=suCardValue(p,c,hand.length,playerIdx);
    if(su.diff===2) v+=suDenyValue(c,playerIdx);
    v+=ngNoise(su.diff,2.4);
    return {i:i,v:v};
  }).sort(function(a,b){ return b.v-a.v; });
  var canChop=suCount(p.table,'chopsticks')>0&&hand.length>2;
  if(canChop&&scored.length>=2){
    var second=scored[1].v;
    var use=su.diff===0?Math.random()<0.45&&second>1.4
      :second>=2.2||scored[0].v+second>=7.5;
    if(use) return {idx:[scored[0].i,scored[1].i],chop:true};
  }
  return {idx:[scored[0].i],chop:false};
}

/* ---------- 화면 ---------- */
function suCardHtml(key,opts){
  opts=opts||{};
  var d=SUSHI_DEFS[key];
  var badge='';
  if(d.icons) badge='<span class="cbadge">아이콘 '+d.icons+'</span>';
  else if(d.pts) badge='<span class="cbadge">'+d.pts+'점</span>';
  var inner=badge+'<span class="cn">'+d.name+'</span>'+
    '<span class="cart">'+suArt(key)+'</span>'+
    '<span class="cds">'+d.ds+'</span>';
  var style='style="--bgc:'+d.bg+';--ac:'+d.ac+(opts.delay!=null?';--d:'+opts.delay+'ms':'')+'"';
  if(opts.button){
    return '<button type="button" class="su-card'+(opts.sel?' sel':'')+(opts.deal?' deal':'')+
      '" data-su="'+opts.idx+'" '+style+' aria-pressed="'+(opts.sel?'true':'false')+
      '" aria-label="'+d.name+', '+d.ds+'">'+inner+'</button>';
  }
  return '<div class="su-card mini" '+style+'>'+inner+'</div>';
}
function suPlatesHtml(p,playerIdx){
  var t=p.table,pair=suPairInfo(t),plates=[],mine=playerIdx===0;
  var popKeys=(su.lastAdded&&su.lastAdded[playerIdx])||[];
  function plate(pk,art,label,sub,cnt,done){
    plates.push({pk:pk,art:art,label:label,sub:sub,cnt:cnt,done:!!done,
      pop:popKeys.indexOf(pk)>-1});
  }
  var nTemp=suCount(t,'tempura');
  if(nTemp) plate('tempura','tempura','튀김',
    nTemp<2?(mine?nTemp+'/2 · 한 장 더':nTemp+'/2'):(nTemp%2===0?'<b>완성! '+(nTemp/2*5)+'점</b>':(mine?'완성 '+Math.floor(nTemp/2)+'세트 · 1/2':'완성 · 1/2')),
    nTemp,nTemp>=2);
  var nSash=suCount(t,'sashimi');
  if(nSash) plate('sashimi','sashimi','사시미',
    nSash<3?(mine?nSash+'/3 · '+(3-nSash)+'장 더':nSash+'/3'):(nSash%3===0?'<b>완성! '+(nSash/3*10)+'점</b>':(mine?'완성 '+Math.floor(nSash/3)+'세트 · '+(nSash%3)+'/3':'완성 · '+(nSash%3)+'/3')),
    nSash,nSash>=3);
  var nDum=suCount(t,'dumpling');
  if(nDum) plate('dumpling','dumpling','만두',
    SU_DUMPLING_PTS[Math.min(nDum,5)]+'점'+(mine?(nDum<5?' · 다음 장 +'+(SU_DUMPLING_PTS[nDum+1]-SU_DUMPLING_PTS[nDum]):' · 상한'):''),
    nDum,nDum>=3);
  var icons=suMakiIcons(t);
  if(icons){
    var rank=suMakiRanks(su.players)[playerIdx];
    plate('maki','maki2','김초밥',
      mine?'카드 '+suMakiCards(t)+'장 · '+(rank===1?'<b>현재 1위</b>':'현재 '+rank+'위'):(rank===1?'<b>현재 1위</b>':'현재 '+rank+'위'),
      icons,rank===1);
  }
  ['egg','salmon','squid'].forEach(function(k){
    var n=suCount(t,k);
    if(!n) return;
    plate(k,k,SUSHI_DEFS[k].name,
      pair.paired[k]?(mine?'<b>와사비 결합 ×3</b> ('+pair.paired[k]+'장)':'<b>와사비 ×3</b>'):SUSHI_DEFS[k].pts+'점씩',
      n,pair.paired[k]>0);
  });
  var nWas=suCount(t,'wasabi');
  if(nWas) plate('wasabi','wasabi','와사비',
    pair.waiting>0?'<b>대기 '+pair.waiting+'장</b>'+(mine?' · 다음 초밥 3배':''):(mine?'전부 결합 완료':'결합 완료'),
    nWas,pair.waiting>0);
  var nChop=suCount(t,'chopsticks');
  if(nChop) plate('chopsticks','chopsticks','젓가락',mine?'다음에 2장 고르기':'2장 고르기',nChop,true);
  if(p.pudding>0) plate('pudding','pudding','푸딩',mine?'누적 · 끝에 정산':'누적',p.pudding,false);
  if(!plates.length){
    return '<div class="su-empty"><span class="ring"></span>아직 빈 접시야</div>';
  }
  return '<div class="su-plates">'+plates.map(function(pl){
    return '<div class="su-plate'+(pl.done?' done':'')+(pl.pop?' pop':'')+'">'+
      '<div class="su-dish" style="--ac:'+SUSHI_DEFS[pl.art].ac+'">'+suArt(pl.art)+
      '<span class="su-cnt">×'+pl.cnt+'</span></div>'+
      '<div class="pl">'+pl.label+'</div><div class="ps">'+pl.sub+'</div></div>';
  }).join('')+'</div>';
}
function suTrayHtml(p,i,mine){
  var est=su._est?su._est[i]:0;
  var head=mine
    ? '<div class="su-tray-head"><span class="av">'+suAvatar(0)+'</span>'+
      '<span class="nm">내 한 상</span>'+
      '<span class="su-est">지금 기준 +'+est+'점</span></div>'
    : '<div class="su-tray-head"><span class="av">'+suAvatar(i)+'</span>'+
      '<span class="nm">'+esc(p.name)+'</span>'+
      '<span class="info">지금 <b>+'+est+'점</b></span></div>';
  return '<div class="su-tray'+(mine?' mine':'')+'"><div class="su-tray-in">'+head+
    suPlatesHtml(p,i)+'</div></div>';
}
function suPlayersHtml(){
  var status,cls;
  if(su.phase==='pick'){ status='고르는 중'; cls='thinking'; }
  else if(su.phase==='reveal'){ status='선택 완료!'; cls='done'; }
  else if(su.phase==='pass'){ status='손패 넘기는 중'; cls='thinking'; }
  else if(su.phase==='over'){ status='최종 결과'; cls='done'; }
  else { status='라운드 종료'; cls='done'; }
  return '<div class="su-players">'+su.players.map(function(p,i){
    return '<div class="su-pcard'+(i===0?' me':'')+'">'+
      '<div class="top"><span class="av">'+suAvatar(i)+'</span>'+
      '<span class="nm">'+esc(p.name)+'</span></div>'+
      '<div class="sc">'+p.score+'<small>점</small></div>'+
      '<div class="meta"><span class="mi">'+suArt('pudding')+p.pudding+'</span>'+
      '<span class="backs"><i></i>'+p.hand.length+'장</span></div>'+
      '<span class="su-status '+cls+'"><i></i>'+status+'</span></div>';
  }).join('')+'</div>';
}
function suHandHtml(){
  var me=su.players[0],need=su.useChop?2:1;
  var cols=me.hand.length>5?5:Math.max(me.hand.length,1);
  var canChop=suCount(me.table,'chopsticks')>0&&me.hand.length>1;
  var selNames=su.selected.map(function(i){ return SUSHI_DEFS[me.hand[i]].name; });
  var selTxt;
  if(!su.selected.length){
    selTxt=su.useChop?'젓가락 사용 중이야. 카드 <b>2장</b>을 골라.'
      :'카드를 눌러 골라. 다시 누르면 취소돼.';
  }else if(su.selected.length<need){
    selTxt='<b>'+esc(selNames.join(', '))+'</b> 선택 · 한 장 더 골라.';
  }else{
    selTxt='<b>'+esc(selNames.join(', '))+'</b> 낼까?';
  }
  var html='<div class="su-dock"><div class="su-dock-head">'+
    '<span class="t">내 손패 '+me.hand.length+'장</span>'+
    '<span class="su-pass-pill">남은 손패 <span class="arr">→</span> 옆으로</span>';
  if(canChop){
    html+='<button type="button" class="su-chop-btn'+(su.useChop?' on':'')+'" data-su-chop>'+
      suArt('chopsticks')+(su.useChop?'젓가락 사용 중':'젓가락 쓰기')+'</button>';
  }
  html+='</div><div class="su-hand" style="--cols:'+cols+'">';
  me.hand.forEach(function(c,i){
    html+=suCardHtml(c,{button:true,idx:i,sel:su.selected.indexOf(i)>-1,
      deal:su.dealAnim,delay:i*32});
  });
  html+='</div><div class="su-confirm"><div class="sel-txt">'+selTxt+'</div>'+
    '<button type="button" class="su-confirm-btn" data-su-confirm'+
    (su.selected.length<need?' disabled':'')+'>'+(need===2?'2장 내기':'이 카드 내기')+
    '</button></div></div>';
  return html;
}
function suRevealHtml(){
  return '<div class="su-stage"><h4>동시에 공개!<span class="sub">각자 고른 카드가 한 상에 올라가</span></h4>'+
    '<div class="su-reveal-row">'+su.players.map(function(p,i){
      var r=su.reveal[i];
      return '<div class="su-reveal-unit"><div class="who"><span class="av">'+suAvatar(i)+'</span>'+
        esc(p.name)+'</div><div class="su-reveal-cards">'+
        r.cards.map(function(c,j){
          return '<div class="su-flip"><div class="inner" style="--d:'+(i*130+j*110)+'ms">'+
            '<div class="face back"><div class="su-cardback">초밥왕</div></div>'+
            '<div class="face front">'+suCardHtml(c)+'</div></div></div>';
        }).join('')+'</div>'+
        (r.chop?'<span class="chop-tag">젓가락으로 2장!</span>':'')+'</div>';
    }).join('')+'</div></div>';
}
function suPassHtml(){
  return '<div class="su-stage"><h4>손패를 옆으로 넘기는 중…'+
    '<span class="sub">새 손패가 곧 도착해</span></h4>'+
    '<div class="su-pass-anim"><span class="pb"><span class="su-cardback" style="display:flex">초밥왕</span></span>'+
    '<span class="parr">→</span>'+
    '<span class="pb"><span class="su-cardback" style="display:flex">초밥왕</span></span>'+
    '<span class="parr">→</span>'+
    '<span class="pb"><span class="su-cardback" style="display:flex">초밥왕</span></span></div></div>';
}
function suSettleHtml(){
  var mp=suMakiPoints(su.players),mr=suMakiRanks(su.players);
  var scores=su.history[su.history.length-1]||[];
  var cap=su.phase==='over'
    ? esc(su.puddingMsg)
    : '푸딩은 그대로 들고 다음 라운드로 가. 지금 푸딩: '+
      su.players.map(function(p){ return esc(p.name)+' '+p.pudding+'개'; }).join(' · ');
  var html='<div class="su-settle"><h4>'+su.round+'라운드 정산</h4>'+
    '<div class="cap">'+cap+'</div>';
  su.players.forEach(function(p,i){
    var bd=suBreakdown(p,mp[i],mr[i]);
    html+='<div class="su-settle-player'+(i===0?' me':'')+'">'+
      '<div class="su-settle-head"><span class="av">'+suAvatar(i)+'</span>'+
      '<span class="nm">'+esc(p.name)+'</span>'+
      '<span class="pts"><span class="rp">+'+(scores[i]!=null?scores[i]:bd.total)+'점</span>'+
      '<span class="tp">누적 '+p.score+'점 · 푸딩 '+p.pudding+'개</span></span></div>'+
      bd.lines.map(function(l){
        return '<div class="su-bd-row"><span class="bic" style="--ac:'+SUSHI_DEFS[l.key].ac+'">'+
          suArt(l.key)+'</span><span class="bl">'+esc(l.label)+
          (l.detail?'<small>'+esc(l.detail)+'</small>':'')+'</span>'+
          '<span class="bp'+(l.pts?'':' zero')+'">'+(l.pts?'+'+l.pts:'0')+'점</span></div>';
      }).join('')+'</div>';
  });
  if(su.phase==='settle'){
    html+='<button type="button" class="su-next-btn" data-su-next>'+(su.round+1)+'라운드 시작</button>';
  }
  return html+'</div>';
}
function suRender(){
  su._est=suRoundScores(su.players);
  var html=suPlayersHtml();
  var opps=su.players.slice(1);
  if(opps.length){
    html+='<div class="su-trays">'+opps.map(function(p,j){
      return suTrayHtml(p,j+1,false);
    }).join('')+'</div>';
  }
  html+=suTrayHtml(su.players[0],0,true);
  if(su.phase==='pick') html+=suHandHtml();
  else if(su.phase==='reveal') html+=suRevealHtml();
  else if(su.phase==='pass') html+=suPassHtml();
  else html+=suSettleHtml();
  html+='<div class="su-foot"><button type="button" data-su-restart>다시 시작</button>'+
    '<button type="button" data-su-setup>설정으로</button></div>';
  ngArea(html);
  ngActions([]);
  var area=$('ngArea');
  area.querySelectorAll('[data-su]').forEach(function(b){
    b.addEventListener('click',function(){ suToggleCard(+b.dataset.su); });
  });
  var confirmBtn=area.querySelector('[data-su-confirm]');
  if(confirmBtn) confirmBtn.addEventListener('click',suConfirm);
  var chopBtn=area.querySelector('[data-su-chop]');
  if(chopBtn) chopBtn.addEventListener('click',function(){
    su.useChop=!su.useChop; su.selected=[]; suRender();
  });
  var nextBtn=area.querySelector('[data-su-next]');
  if(nextBtn) nextBtn.addEventListener('click',suStartRound);
  area.querySelector('[data-su-restart]').addEventListener('click',function(){
    suConfirmDialog('restart');
  });
  area.querySelector('[data-su-setup]').addEventListener('click',function(){
    suConfirmDialog('setup');
  });
}
function suConfirmDialog(kind){
  var isRestart=kind==='restart';
  showOverlay('<div class="su-pop"><div class="pop-art">'+suArt('maki2')+'</div>'+
    '<h3>'+(isRestart?'처음부터 다시 할까?':'설정으로 돌아갈까?')+'</h3>'+
    '<p>지금까지 모은 한 상과 점수는 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="suPopYes">'+
    (isRestart?'다시 시작':'설정으로')+'</button>'+
    '<button id="suPopNo">계속하기</button></div></div>');
  $('suPopNo').addEventListener('click',hideOverlay);
  $('suPopYes').addEventListener('click',function(){
    hideOverlay();
    if(isRestart){ ngStartCurrent(); }
    else{
      ngGameId++; ngClearTimers();
      $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
    }
  });
}
/* ---------- 진행 ---------- */
function suStartRound(){
  su.round++;
  su.selected=[]; su.useChop=false; su.reveal=null; su.lastAdded={};
  su.phase='pick';
  var handSize={2:10,3:9,4:8,5:7}[su.count];
  su.players.forEach(function(p){
    p.table=[]; p.hand=su.deck.splice(0,handSize);
  });
  su.dealAnim=true;
  ngMsg('<b>'+su.round+' / 3라운드</b> 시작! 손패에서 카드 1장을 골라. 남은 손패는 옆으로 넘어가.');
  ngLog(su.round+'라운드 시작 (손패 '+handSize+'장)');
  suRender();
  su.dealAnim=false;
}
function suToggleCard(i){
  if(!su||su.phase!=='pick') return;
  var need=su.useChop?2:1;
  var pos=su.selected.indexOf(i);
  if(pos>-1) su.selected.splice(pos,1);
  else{
    if(su.selected.length>=need) su.selected.shift();
    su.selected.push(i);
  }
  suRender();
}
function suConfirm(){
  if(!su||su.phase!=='pick') return;
  var need=su.useChop?2:1;
  if(su.selected.length<need) return;
  var picks=su.players.map(function(p,i){
    if(i===0) return {idx:su.selected.slice(),chop:su.useChop};
    return suAiPick(p,i);
  });
  su.reveal=su.players.map(function(p,i){
    var pick=picks[i];
    var cards=pick.idx.map(function(idx){ return p.hand[idx]; });
    pick.idx.slice().sort(function(a,b){ return b-a; }).forEach(function(idx){
      p.hand.splice(idx,1);
    });
    return {cards:cards,chop:pick.chop};
  });
  su.selected=[]; su.useChop=false; su.phase='reveal'; su.lastAdded={};
  ngMsg('다 골랐어. <b>동시에 공개!</b>');
  suRender();
  ngLater(suApplyReveal,1500);
}
function suApplyReveal(){
  if(!su||su.phase!=='reveal') return;
  var lines=[];
  su.players.forEach(function(p,i){
    var r=su.reveal[i],added=[];
    r.cards.forEach(function(c){
      if(c==='pudding'){ p.pudding++; added.push('pudding'); }
      else{
        p.table.push(c);
        added.push(c.indexOf('maki')===0?'maki':c);
      }
    });
    if(r.chop){
      var ci=p.table.indexOf('chopsticks');
      if(ci>-1){ p.table.splice(ci,1); p.hand.push('chopsticks'); }
    }
    su.lastAdded[i]=added;
    lines.push('<b>'+esc(p.name)+'</b> '+r.cards.map(function(c){
      return SUSHI_DEFS[c].name;
    }).join(', ')+(r.chop?' (젓가락)':''));
  });
  ngLog(lines.join(' · '));
  su.reveal=null;
  if(su.players[0].hand.length===0){ suEndRound(); return; }
  su.phase='pass';
  ngMsg('한 상에 올렸어. 남은 손패를 옆으로 넘겨…');
  suRender();
  ngLater(suPassHands,720);
}
function suPassHands(){
  if(!su||su.phase!=='pass') return;
  var hands=su.players.map(function(p){ return p.hand; });
  su.players.forEach(function(p,i){ p.hand=hands[(i+1)%su.count]; });
  su.phase='pick'; su.lastAdded={}; su.dealAnim=true;
  var me=su.players[0];
  var chopHint=suCount(me.table,'chopsticks')>0&&me.hand.length>1
    ? ' 젓가락이 있어. 원하면 이번에 <b>2장</b> 골라.' : '';
  ngMsg('새 손패 도착! 남은 손패 <b>'+me.hand.length+'장</b> 중 1장을 골라.'+chopHint);
  suRender();
  su.dealAnim=false;
}
function suEndRound(){
  if(su.scoredRound===su.round) return;
  su.scoredRound=su.round;
  var scores=suRoundScores(su.players);
  su.history.push(scores);
  su.players.forEach(function(p,i){ p.score+=scores[i]; });
  ngLog(su.round+'라운드 점수: '+su.players.map(function(p,i){
    return esc(p.name)+' +'+scores[i];
  }).join(', '));
  if(su.round<3){
    su.phase='settle';
    ngMsg('<b>'+su.round+'라운드 종료.</b> 카드별 정산을 확인해. 푸딩은 그대로 들고 가.');
    suRender();
    return;
  }
  var settle=suPuddingSettlement(su.players);
  su.puddingDelta=settle.deltas;
  su.puddingMsg=settle.msg;
  su.players.forEach(function(p,i){ p.score+=settle.deltas[i]; });
  su.over=true; su.phase='over';
  var rows=su.players.map(function(p,i){ return {p:p,i:i}; })
    .sort(function(a,b){ return b.p.score-a.p.score; });
  var winners=rows.filter(function(r){ return r.p.score===rows[0].p.score; });
  var winNames=winners.map(function(r){ return r.p.name; }).join(', ');
  ngMsg(esc(settle.msg)+' <b>'+esc(winNames)+'</b> 승리!');
  suRender();
  ngLater(function(){
    var table='<div class="su-final-table"><div class="frow2 head"><span>플레이어</span>'+
      '<span class="c">1R</span><span class="c">2R</span><span class="c">3R</span>'+
      '<span class="c">푸딩</span><span class="c">합계</span></div>'+
      rows.map(function(r){
        var rank=1+rows.filter(function(x){ return x.p.score>r.p.score; }).length;
        var d=su.puddingDelta[r.i];
        return '<div class="frow2"><span class="who"><span class="av">'+suAvatar(r.i)+'</span>'+
          rank+'위 '+esc(r.p.name)+'</span>'+
          su.history.map(function(h){ return '<span class="c">'+h[r.i]+'</span>'; }).join('')+
          '<span class="c">'+(d>0?'+'+d:d)+'</span>'+
          '<span class="c tot">'+r.p.score+'점</span></div>';
      }).join('')+'</div>';
    ngResult(esc(winNames)+' 승리!',
      '<div class="su-pop"><div class="pop-art">'+suArt('pudding')+'</div>'+
      '<p>'+esc(settle.msg)+'<br>푸딩 보유: '+
      su.players.map(function(p){ return esc(p.name)+' '+p.pudding+'개'; }).join(' · ')+
      '</p>'+table+'</div>');
  },950);
}
NG.sushi={
  name:'초밥왕',desc:'카드 한 장 고르고 나머지는 옆으로. 초밥 세트를 모아 점수를 내.',
  players:'2~5명',min:2,max:5,time:'한 판 15분',genreLabel:'카드 드래프트',genres:'카드',art:'a-sushi',
  svg:'<ellipse cx="60" cy="92" rx="44" ry="8" fill="rgba(107,74,47,.20)"/>'+
    '<g transform="translate(2,2) scale(.82)">'+SU_ART.salmon()+'</g>'+
    '<g transform="translate(56,24) scale(.64)">'+SU_ART.maki3()+'</g>',
  setupArt:function(){
    return '<div class="su-setup-art"><div class="su-noren"><i></i><i></i><i></i><i></i><i></i></div>'+
      '<div class="su-counter">'+
      ['salmon','tempura','pudding','maki3','egg'].map(function(k){
        return '<span class="fig">'+suArt(k)+'</span>';
      }).join('')+'</div>'+
      '<div class="su-setup-cap">맛있는 카드를 모아 나만의 한 상을 완성해</div></div>';
  },
  setup:[
    {key:'count',label:'인원 (나 포함)',def:'3',
     options:[['2','2명','손패 10장'],['3','3명','손패 9장'],['4','4명','손패 8장'],['5','5명','손패 7장']],
     hint:'3라운드 진행해. 푸딩은 라운드가 끝나도 그대로 들고 가.'},
    {key:'diff',label:'AI 난이도',def:'1',
     options:[['0','쉬움','가끔 엉뚱하게 골라'],['1','보통','세트와 순위를 챙겨'],['2','어려움','상대 한 상까지 견제해']]}
  ],
  rules:[
    '모두 동시에 손패에서 카드 1장을 골라 앞에 놓고, 남은 손패는 옆 사람에게 넘겨.',
    '튀김 2장 5점, 사시미 3장 10점, 만두는 1·3·6·10·15점으로 늘어나.',
    '초밥은 계란 1점, 연어 2점, 오징어 3점. 와사비를 먼저 깔면 다음 초밥이 3배야.',
    '김초밥 아이콘이 가장 많은 사람이 6점, 두 번째가 3점. 동점이면 나눠 가져.',
    '젓가락을 깔아두면 다음 차례에 카드 2장을 고를 수 있어. 젓가락은 손패로 돌아가.',
    '푸딩은 3라운드가 끝난 뒤 정산해. 가장 많으면 +6점, 가장 적으면 -6점.'
  ],
  rulesHtml:function(){
    var rows=[
      ['salmon','모두 동시에 손패에서 <b>카드 1장</b>을 골라 앞에 놓고, 남은 손패는 옆 사람에게 넘겨. 손패가 다 떨어지면 라운드 종료, 총 3라운드야.'],
      ['tempura','<b>튀김</b> 2장 5점, <b>사시미</b> 3장 10점, <b>만두</b>는 1·3·6·10·15점으로 늘어나. 세트를 못 채운 카드는 0점이야.'],
      ['egg','<b>초밥</b>은 계란 1점, 연어 2점, 오징어 3점. <b>와사비</b>를 먼저 깔아두면 그다음에 놓는 초밥 1장이 3배가 돼.'],
      ['maki3','<b>김초밥</b> 아이콘이 가장 많은 사람이 6점, 두 번째가 3점. 동점이면 점수를 나눠 가져(내림).'],
      ['chopsticks','<b>젓가락</b>을 깔아둔 다음 차례에는 카드 2장을 고를 수 있어. 쓴 젓가락은 남은 손패에 넣어 옆으로 넘겨.'],
      ['pudding','<b>푸딩</b>은 라운드가 끝나도 들고 가서 3라운드 뒤 정산해. 가장 많으면 +6점, 가장 적으면 -6점. 동점이면 나눠 갖고, 2인전은 최하 감점이 없어.']
    ];
    return rows.map(function(r){
      return '<li class="su-rule"><span class="ric">'+suArt(r[0])+'</span><span>'+r[1]+'</span></li>';
    }).join('');
  },
  start:function(opts){
    var count=+opts.count;
    su={count:count,diff:+opts.diff,round:0,deck:suDeck(),over:false,
        phase:'pick',selected:[],useChop:false,reveal:null,lastAdded:{},
        history:[],puddingDelta:[],puddingMsg:'',scoredRound:0,dealAnim:false,
        players:ngPlayerNames(count).map(function(n,i){
          return {name:n,isAI:i>0,score:0,pudding:0,table:[],hand:[]};
        })};
    suStartRound();
  }
};


ngOpenGame('sushi');
