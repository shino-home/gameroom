/* ================= 쿠 : 르네상스 비밀 권력회의 ================= */
var cp=null;
var CP_ROLES={
  duke:{name:'공작',ds:'세금 +3 · 해외원조 막기',act:'세금 +3',def:'해외원조 막기',value:5,color:'#5b4a9e'},
  assassin:{name:'암살자',ds:'3코인 내고 암살',act:'암살 −3',def:'없음',value:4,color:'#2e3138'},
  captain:{name:'선장',ds:'2코인 강탈 · 강탈 막기',act:'강탈 2코인',def:'강탈 막기',value:4,color:'#274b7a'},
  ambassador:{name:'대사',ds:'카드 교환 · 강탈 막기',act:'카드 교환',def:'강탈 막기',value:3,color:'#2e5e4e'},
  contessa:{name:'백작부인',ds:'암살 막기',act:'행동 없음',def:'암살 막기',value:3,color:'#7c2438'}
};
var CP_ORDER=['duke','assassin','captain','ambassador','contessa'];
function cpPortrait(role){
  var P={
  duke:'<rect width="120" height="140" fill="#2c2757"/>'+
    '<circle cx="60" cy="58" r="46" fill="#3d3578"/>'+
    '<path d="M14 140c2-30 20-44 46-44s44 14 46 44z" fill="#43348a"/>'+
    '<path d="M46 98l14 30 14-30-14 8z" fill="#e8c87a"/>'+
    '<path d="M46 98l14 30 14-30" fill="none" stroke="#c9a44a" stroke-width="3"/>'+
    '<circle cx="60" cy="118" r="7" fill="#9c3049" stroke="#e8c87a" stroke-width="2.5"/>'+
    '<rect x="52" y="76" width="16" height="18" rx="6" fill="#d99e72"/>'+
    '<ellipse cx="60" cy="60" rx="24" ry="27" fill="#e8b48c"/>'+
    '<path d="M36 52c-3 20 2 34 10 42-2-14-2-28 0-42zM84 52c3 20-2 34-10 42 2-14 2-28 0-42z" fill="#cfd2d8"/>'+
    '<path d="M40 74c3 16 11 24 20 24s17-8 20-24c-6 5-13 7-20 7s-14-2-20-7z" fill="#e3e6ec"/>'+
    '<path d="M44 54l11 3M76 54l-11 3" stroke="#5a4632" stroke-width="3.4" stroke-linecap="round"/>'+
    '<circle cx="50" cy="62" r="2.6" fill="#2b2118"/><circle cx="70" cy="62" r="2.6" fill="#2b2118"/>'+
    '<path d="M60 63v8l-3 3" fill="none" stroke="#c98a5e" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M38 38l-4-22 15 9 11-17 11 17 15-9-4 22z" fill="#e8c87a" stroke="#9c7c2e" stroke-width="2.4" stroke-linejoin="round"/>'+
    '<rect x="37" y="36" width="46" height="8" rx="3" fill="#c9a44a"/>'+
    '<circle cx="48" cy="40" r="2.6" fill="#9c3049"/><circle cx="60" cy="40" r="3" fill="#274b7a"/><circle cx="72" cy="40" r="2.6" fill="#2e5e4e"/>',
  assassin:'<rect width="120" height="140" fill="#171a20"/>'+
    '<circle cx="60" cy="58" r="46" fill="#23262e"/>'+
    '<path d="M10 140c4-32 24-46 50-46s46 14 50 46z" fill="#2e3138"/>'+
    '<path d="M60 94l-16 46h32z" fill="#23262e"/>'+
    '<path d="M28 66c0-30 14-48 32-48s32 18 32 48c0 22-8 34-16 40H44c-8-6-16-18-16-40z" fill="#23262e"/>'+
    '<path d="M28 66c0-30 14-48 32-48-14 8-22 24-22 48 0 18 4 30 10 38-10-6-20-18-20-38z" fill="#31353f"/>'+
    '<ellipse cx="60" cy="64" rx="21" ry="25" fill="#c99a76"/>'+
    '<path d="M39 60c6-8 36-8 42 0v6H39z" fill="#171a20" opacity=".55"/>'+
    '<path d="M43 58l10 3M77 58l-10 3" stroke="#171a20" stroke-width="3.6" stroke-linecap="round"/>'+
    '<circle cx="49" cy="64" r="2.7" fill="#171a20"/><circle cx="71" cy="64" r="2.7" fill="#171a20"/>'+
    '<path d="M40 74c7-4 33-4 40 0-2 13-10 21-20 21s-18-8-20-21z" fill="#3a3f4a"/>'+
    '<path d="M40 74c7-4 33-4 40 0" fill="none" stroke="#565d6b" stroke-width="2.4"/>'+
    '<path d="M88 140l14-34 6 3-10 31z" fill="#c7ccd6"/>'+
    '<path d="M102 106l6 3-3 7-6-3z" fill="#e8c87a"/><rect x="92" y="122" width="7" height="16" rx="3" transform="rotate(18 95 130)" fill="#4a2f1d"/>',
  captain:'<rect width="120" height="140" fill="#1d3557"/>'+
    '<circle cx="60" cy="58" r="46" fill="#274b7a"/>'+
    '<path d="M12 140c2-30 22-44 48-44s46 14 48 44z" fill="#274b7a"/>'+
    '<path d="M47 97l13 30 13-30-13 7z" fill="#f4e7c9"/>'+
    '<path d="M47 97l13 30 13-30" fill="none" stroke="#e8c87a" stroke-width="3"/>'+
    '<path d="M14 112c8-8 18-12 28-13l2 10c-10 1-19 5-26 11zM106 112c-8-8-18-12-28-13l-2 10c10 1 19 5 26 11z" fill="#e8c87a"/>'+
    '<path d="M18 116v8M26 111v9M34 107v9M102 116v8M94 111v9M86 107v9" stroke="#c9a44a" stroke-width="2.6" stroke-linecap="round"/>'+
    '<circle cx="60" cy="122" r="6" fill="#e8c87a"/><path d="M60 117v10M55 121c0 4 10 4 10 0" stroke="#274b7a" stroke-width="2" fill="none" stroke-linecap="round"/>'+
    '<rect x="52" y="76" width="16" height="18" rx="6" fill="#b97e52"/>'+
    '<ellipse cx="60" cy="60" rx="24" ry="27" fill="#c98a5e"/>'+
    '<path d="M38 72c4 12 12 18 22 18s18-6 22-18c-7 4-14 6-22 6s-15-2-22-6z" fill="#4a3220"/>'+
    '<path d="M45 55c3-2 8-2 11 0M64 55c3-2 8-2 11 0" stroke="#3a2817" stroke-width="3.2" fill="none" stroke-linecap="round"/>'+
    '<circle cx="50" cy="62" r="2.6" fill="#241708"/><circle cx="70" cy="62" r="2.6" fill="#241708"/>'+
    '<path d="M60 63v8l-3 3" fill="none" stroke="#a96f42" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M52 79c5 3 11 3 16 0" stroke="#f4e7c9" stroke-width="3" fill="none" stroke-linecap="round"/>'+
    '<path d="M24 44c8-14 64-14 72 0-10 7-24 10-36 10S34 51 24 44z" fill="#23262e"/>'+
    '<path d="M38 40c2-13 10-20 22-20s20 7 22 20c-14-4-30-4-44 0z" fill="#2e3138"/>'+
    '<path d="M24 44c8-14 64-14 72 0" fill="none" stroke="#e8c87a" stroke-width="2.6"/>'+
    '<path d="M80 24c8-10 16-12 22-10-4 8-12 13-20 14z" fill="#9c3049"/>',
  ambassador:'<rect width="120" height="140" fill="#1e4034"/>'+
    '<circle cx="60" cy="58" r="46" fill="#2e5e4e"/>'+
    '<path d="M14 140c2-30 20-44 46-44s44 14 46 44z" fill="#2e5e4e"/>'+
    '<path d="M46 98l14 28 14-28-14 7z" fill="#f4e7c9"/>'+
    '<path d="M46 98l14 28 14-28" fill="none" stroke="#e8c87a" stroke-width="3"/>'+
    '<rect x="52" y="76" width="16" height="18" rx="6" fill="#d99e72"/>'+
    '<ellipse cx="60" cy="60" rx="23" ry="27" fill="#f0c8a0"/>'+
    '<path d="M37 58c-2-20 8-30 23-30s25 10 23 30c-3-12-8-18-14-21 2 5 2 8 1 11-6-8-16-11-25-7-4 3-7 8-8 17z" fill="#5a4632"/>'+
    '<path d="M45 56c3-2 8-2 11 0M64 56c3-2 8-2 11 0" stroke="#5a4632" stroke-width="3" fill="none" stroke-linecap="round"/>'+
    '<circle cx="50" cy="63" r="2.5" fill="#2b2118"/><circle cx="70" cy="63" r="2.5" fill="#2b2118"/>'+
    '<circle cx="70" cy="63" r="8" fill="rgba(244,231,201,.18)" stroke="#e8c87a" stroke-width="2.4"/>'+
    '<path d="M76 70l6 16" stroke="#e8c87a" stroke-width="1.8"/>'+
    '<path d="M60 64v8l-3 3" fill="none" stroke="#d99e72" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M53 80c4 3 10 3 14 0" stroke="#a96f42" stroke-width="2.8" fill="none" stroke-linecap="round"/>'+
    '<path d="M30 44c-4-8-2-16 4-22M90 44c4-8 2-16-4-22" stroke="#7fae5a" stroke-width="3" fill="none" stroke-linecap="round"/>'+
    '<path d="M28 34l-8-3 5 8zM31 25l-8-5 3 9zM92 34l8-3-5 8zM89 25l8-5-3 9z" fill="#8fbf6a"/>'+
    '<rect x="34" y="118" width="52" height="15" rx="7.5" fill="#f4e7c9" stroke="#c9a44a" stroke-width="2.2"/>'+
    '<path d="M60 118v15" stroke="#9c3049" stroke-width="5"/>',
  contessa:'<rect width="120" height="140" fill="#4a1424"/>'+
    '<circle cx="60" cy="58" r="46" fill="#6e1f33"/>'+
    '<path d="M16 140c2-28 20-42 44-42s42 14 44 42z" fill="#7c2438"/>'+
    '<path d="M44 100c5 9 27 9 32 0l-6 22H50z" fill="#9c3049"/>'+
    '<path d="M44 100c5 9 27 9 32 0" fill="none" stroke="#e8c87a" stroke-width="3"/>'+
    '<circle cx="60" cy="112" r="5" fill="#e8c87a"/><circle cx="60" cy="112" r="2.4" fill="#9c3049"/>'+
    '<rect x="53" y="74" width="14" height="20" rx="6" fill="#e0aa80"/>'+
    '<ellipse cx="60" cy="58" rx="22" ry="26" fill="#f2c9a8"/>'+
    '<circle cx="60" cy="24" r="11" fill="#3a2418"/>'+
    '<path d="M38 56c-3-20 7-31 22-31s25 11 22 31c-2-13-7-20-13-23 1 4 1 7 0 10-7-7-17-9-24-4-4 3-6 9-7 17z" fill="#3a2418"/>'+
    '<path d="M38 54c-1 14 2 24 7 31-1-11-1-22 1-32zM82 54c1 14-2 24-7 31 1-11 1-22-1-32z" fill="#3a2418"/>'+
    '<path d="M45 34l4-11 6 7 5-10 5 10 6-7 4 11z" fill="#e8c87a" stroke="#9c7c2e" stroke-width="2" stroke-linejoin="round"/>'+
    '<circle cx="60" cy="30" r="2.6" fill="#9c3049"/>'+
    '<path d="M45 55c3-2 8-2 11 0M64 55c3-2 8-2 11 0" stroke="#3a2418" stroke-width="2.8" fill="none" stroke-linecap="round"/>'+
    '<circle cx="50" cy="62" r="2.5" fill="#2b2118"/><circle cx="70" cy="62" r="2.5" fill="#2b2118"/>'+
    '<path d="M44 60l-3-2M76 60l3-2" stroke="#2b2118" stroke-width="2" stroke-linecap="round"/>'+
    '<circle cx="71" cy="72" r="1.7" fill="#5a3a28"/>'+
    '<path d="M53 78c4 3 10 3 14 0" stroke="#b03a52" stroke-width="3.2" fill="none" stroke-linecap="round"/>'+
    '<circle cx="37" cy="70" r="3" fill="#e8c87a"/><circle cx="83" cy="70" r="3" fill="#e8c87a"/>'+
    '<path d="M34 140l26-24 26 24z" fill="#f4e7c9"/>'+
    '<path d="M60 116L42 140M60 116v24M60 116l18 24" stroke="#c9a44a" stroke-width="2.2"/>'+
    '<circle cx="60" cy="118" r="3.4" fill="#9c3049"/>'
  };
  return '<svg viewBox="0 0 120 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+P[role]+'</svg>';
}
function cpCardHtml(role,cls,opts){
  opts=opts||{};
  var inner='<span class="band" style="background:'+CP_ROLES[role].color+'"></span>'+
    '<span class="port">'+cpPortrait(role)+'</span>'+
    '<span class="rname">'+CP_ROLES[role].name+'</span>'+
    '<span class="rab">'+CP_ROLES[role].act+'<br>'+CP_ROLES[role].def+'</span>';
  var style=opts.delay!=null?' style="--d:'+opts.delay+'ms"':'';
  if(opts.button){
    return '<button type="button" class="cp-card '+cls+(opts.extra?' '+opts.extra:'')+'"'+
      (opts.data?' '+opts.data:'')+style+' aria-label="'+CP_ROLES[role].name+'">'+inner+'</button>';
  }
  return '<span class="cp-card '+cls+(opts.extra?' '+opts.extra:'')+'"'+style+'>'+inner+'</span>';
}
function cpBackHtml(cls,opts){
  opts=opts||{};
  var style=opts.delay!=null?' style="--d:'+opts.delay+'ms"':'';
  return '<span class="cp-card back '+cls+(opts.extra?' '+opts.extra:'')+'"'+style+
    ' aria-label="숨긴 카드"><span class="crest">♛</span><span class="bname">COUP</span></span>';
}
function cpCoinHtml(n,lg){
  return '<span class="cp-coin'+(lg?' lg':'')+'" aria-hidden="true">♛</span>';
}
function cpIcon(kind){
  var paths={
    coin:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 15l-1-6 3 2.4L12 7l1.5 4.4 3-2.4-1 6z"/>',
    ship:'<path d="M12 3v11M12 4l6 7h-6M12 7L7 12h5M4 16h16l-2.4 4H6.4z"/>',
    crown:'<path d="M4 17l-1.4-9L8 12l4-7 4 7 5.4-4L20 17zM4.5 20h15"/>',
    scroll:'<path d="M7 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7M7 4a2 2 0 0 0-2 2v1h4M7 20a2 2 0 0 1-2-2v-1h4M10 9h6M10 13h6"/>',
    anchor:'<circle cx="12" cy="5" r="2.2"/><path d="M12 7.2V20M5 13H2.8M21.2 13H19M5 13a7 7 0 0 0 14 0M5 13l-1.6 3M5 13l3 1.6M19 13l1.6 3M19 13l-3 1.6"/>',
    dagger:'<path d="M5 19l9.5-9.5M14 4l6 6-8.5 2.5L9 10zM5 15l4 4M3.5 20.5l1-1"/>',
    swords:'<path d="M4 4l11 11M20 4L9 15M14.5 14.5L20 20M9.5 14.5L4 20M17 13l3 3M7 13l-3 3"/>',
    shield:'<path d="M12 3l7 2.6V11c0 4.8-3 8-7 10-4-2-7-5.2-7-10V5.6zM9 11.5l2.2 2.2L15.5 9.4"/>',
    eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
    check:'<path d="M4.5 12.5l5 5L19.5 7"/>',
    pass:'<path d="M5 5l7 7-7 7M12.5 5l7 7-7 7"/>'
  };
  return '<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+paths[kind]+'</svg></span>';
}
NG.coup={
  name:'쿠',desc:'없는 캐릭터인 척 능력을 써. 들키면 카드 한 장을 잃어.',
  players:'2~6명',min:2,max:6,time:'한 판 15분',genreLabel:'블러핑',genres:'블러핑 카드',art:'a-coup',
  setup:[ngCountField(2,6,4,'각자 카드 2장과 코인 2개로 시작해.'),ngDiffField()],
  setupArt:function(){
    return '<div class="cp-setup-art"><div class="cp-setup-fan">'+
      CP_ORDER.map(function(r){ return cpCardHtml(r,'mid'); }).join('')+
      '</div><div class="cp-setup-cap">비밀 권력회의'+
      '<small>없는 캐릭터인 척 선언해. 도전받으면 카드를 공개해야 해.</small></div></div>';
  },
  rulesHtml:function(){
    function row(cards,text){
      return '<li class="cp-rule"><span class="ric">'+cards+'</span><span>'+text+'</span></li>';
    }
    return row(cpBackHtml('mini')+cpBackHtml('mini'),
        '각자 캐릭터 카드 <b>2장</b>을 숨겨 들고 코인 <b>2개</b>로 시작해. 카드 2장을 다 잃으면 탈락이야.')+
      row(cpCardHtml('duke','mini'),
        '내 차례 행동: <b>소득</b> +1, <b>해외원조</b> +2(공작이 막음), <b>쿠데타</b> 7코인으로 상대 카드 1장 제거(막을 수 없음). 코인 10개 이상이면 쿠데타만 가능해.')+
      row(cpCardHtml('assassin','mini')+cpCardHtml('captain','mini'),
        '캐릭터 능력: <b>공작</b> 세금 +3, <b>암살자</b> 3코인 암살(백작부인이 막음), <b>선장</b> 2코인 강탈(선장·대사가 막음), <b>대사</b> 카드 교환.')+
      row(cpCardHtml('contessa','mini'),
        '캐릭터가 없어도 <b>있는 척</b> 능력을 쓸 수 있어. 상대가 <b>도전</b>하면 공개해야 해. 거짓말이면 내가, 진짜면 도전한 사람이 카드 1장을 잃어.')+
      row(cpCardHtml('ambassador','mini'),
        '막는 선언에도 도전할 수 있어. 진짜로 증명한 카드는 덱에 섞고 새 카드를 받아. 마지막까지 살아남으면 승리!');
  },
  rules:[],
  start:function(opts){
    var count=+opts.count;
    var deck=[];
    CP_ORDER.forEach(function(r){ deck.push(r,r,r); });
    shuffle(deck);
    cp={count:count,diff:+opts.diff,over:false,turn:0,deck:deck,
        banner:null,bannerSeq:0,shownBanner:0,lastAct:{},pickType:null,
        exchange:null,losePick:false,prevCoins:null,dealAnim:true,
        players:(function(){
          var ids=BangProfile.assign(count);
          return ngPlayerNames(count).map(function(n,i){
            return {name:n,isAI:i>0,profileId:ids[i],coins:2,cards:[deck.pop(),deck.pop()],dead:[false,false]};
          });
        })()};
    ngMsg('비밀 권력회의가 시작됐어. 내 카드를 확인하고 행동을 골라. <b>없는 캐릭터인 척</b>해도 돼.');
    cpRender();
    cpTurn(0);
  }
};
function cpRoleJosa(role){ return CP_ROLES[role].name+(role==='ambassador'?'로':'으로'); }
function cpAlive(p){ return p.dead.filter(function(d){ return !d; }).length; }
function cpAlivePlayers(){ return cp.players.filter(function(p){ return cpAlive(p)>0; }); }
function cpHasRole(p,role){
  return p.cards.some(function(c,i){ return c===role&&!p.dead[i]; });
}
function cpKnownCount(role,exceptIdx){
  var n=0;
  cp.players.forEach(function(p,i){
    p.cards.forEach(function(c,j){
      if(c===role&&(p.dead[j]||i===exceptIdx)) n++;
    });
  });
  return n;
}
function cpSetBanner(title,sub,cls){
  cp.banner={title:title,sub:sub||'',cls:cls||''};
  cp.bannerSeq++;
}
function cpTurn(idx){
  if(cp.over) return;
  if(cpAlivePlayers().length<=1){ cpEnd(); return; }
  cp.turn=idx;
  cp.action=null;
  cp.advancing=false;
  var p=cp.players[idx];
  if(cpAlive(p)===0){ cpTurn((idx+1)%cp.count); return; }
  cpRender();
  if(idx===0) cpHumanMenu();
  else{
    ngMsg('<b>'+esc(p.name)+'</b> 차례야… 무엇을 선언할까?');
    ngActions([]);
    ngLater(function(){ cpAiAction(idx); },950);
  }
}
function cpNextTurn(){
  if(cp.advancing||cp.over) return;
  cp.advancing=true;
  ngLater(function(){ cpTurn((cp.turn+1)%cp.count); },650);
}
function cpHumanMenu(){
  var me=cp.players[0];
  cp.pickType=null;
  if(cpAlive(me)===0){ ngActions([]); return; }
  ngMsg('당신의 차례. 코인 <b>'+me.coins+'개</b>. 어떤 권력을 행사할까?');
  if(me.coins>=10){
    ngActions([{label:cpIcon('swords')+'쿠데타 · 7코인',cls:'danger',sub:'코인 10개 이상이라 쿠데타만 가능',
      fn:function(){ cpPickTarget('coup'); }}]);
    cpRender();
    return;
  }
  var acts=[
    {label:cpIcon('coin')+'소득 +1',sub:'막을 수 없음',fn:function(){ cpDoAction({type:'income',actor:0}); }},
    {label:cpIcon('ship')+'해외원조 +2',sub:'공작이 막을 수 있음',fn:function(){ cpDoAction({type:'foreign',actor:0}); }},
    {label:cpIcon('crown')+'세금 +3',sub:'공작 선언 · 도전 가능',fn:function(){ cpDoAction({type:'tax',actor:0,claim:'duke'}); }},
    {label:cpIcon('scroll')+'카드 교환',sub:'대사 선언 · 도전 가능',fn:function(){ cpDoAction({type:'exchange',actor:0,claim:'ambassador'}); }},
    {label:cpIcon('anchor')+'강탈 2코인',sub:'선장 선언 · 선장/대사가 막음',fn:function(){ cpPickTarget('steal'); }},
    {label:cpIcon('dagger')+'암살 · 3코인',sub:'암살자 선언 · 백작부인이 막음',disabled:me.coins<3,
      fn:function(){ cpPickTarget('assassinate'); }},
    {label:cpIcon('swords')+'쿠데타 · 7코인',sub:'막을 수 없음',disabled:me.coins<7,
      fn:function(){ cpPickTarget('coup'); }}
  ];
  ngActions(acts);
  cpRender();
}
function cpPickTarget(type){
  cp.pickType=type;
  var names={steal:'강탈할',assassinate:'암살할',coup:'쿠데타로 제거할'};
  ngMsg('<b>'+names[type]+' 상대</b>를 테이블에서 눌러 골라.');
  cpRender();
  ngActions([{label:'취소',fn:function(){ cp.pickType=null; cpHumanMenu(); }}]);
}
function cpTargetChosen(i){
  var type=cp.pickType;
  if(!type) return;
  cp.pickType=null;
  var action={type:type,actor:0,target:i};
  if(type==='steal') action.claim='captain';
  if(type==='assassinate') action.claim='assassin';
  cpDoAction(action);
}
function cpActionDesc(a){
  var actor=esc(cp.players[a.actor].name);
  var target=a.target!=null?esc(cp.players[a.target].name):'';
  switch(a.type){
    case 'income': return actor+'가 소득으로 코인 1개를 가져가.';
    case 'foreign': return actor+'가 해외원조로 코인 2개를 가져가려 해.';
    case 'tax': return actor+'가 <b>공작</b>이라고 선언하고 세금 3코인을 가져가려 해.';
    case 'exchange': return actor+'가 <b>대사</b>라고 선언하고 카드를 교환하려 해.';
    case 'steal': return actor+'가 <b>선장</b>이라고 선언하고 '+target+'의 코인 2개를 강탈하려 해.';
    case 'assassinate': return actor+'가 <b>암살자</b>라고 선언하고 '+target+'을 암살하려 해.';
    case 'coup': return actor+'가 쿠데타로 '+target+'의 카드를 제거해.';
  }
  return '';
}
function cpActionShort(a){
  switch(a.type){
    case 'income': return '소득 +1';
    case 'foreign': return '해외원조 +2';
    case 'tax': return '공작 선언 · 세금';
    case 'exchange': return '대사 선언 · 교환';
    case 'steal': return '선장 선언 · 강탈';
    case 'assassinate': return '암살자 선언 · 암살';
    case 'coup': return '쿠데타';
  }
  return '';
}
function cpBlockRoles(a){
  if(a.type==='foreign') return ['duke'];
  if(a.type==='assassinate') return ['contessa'];
  if(a.type==='steal') return ['captain','ambassador'];
  return [];
}
function cpDoAction(a){
  if(cp.over||cp.action||cp.turn!==a.actor) return;
  cp.action=a;
  var actor=cp.players[a.actor];
  if(a.type==='assassinate') actor.coins-=3;
  if(a.type==='coup') actor.coins-=7;
  cp.lastAct[a.actor]=cpActionShort(a);
  if(a.claim) cpSetBanner(CP_ROLES[a.claim].name+' 선언',esc(actor.name)+' · '+cpActionShort(a),'');
  else if(a.type==='coup') cpSetBanner('쿠데타!',esc(actor.name)+' → '+esc(cp.players[a.target].name),'');
  else if(a.type==='foreign') cpSetBanner('해외원조',esc(actor.name)+' · 코인 +2','navy');
  else cp.banner=null;
  ngLog(cpActionDesc(a).replace(/<[^>]+>/g,''));
  ngMsg(cpActionDesc(a));
  cpRender();
  ngActions([]);
  if(a.type==='income'||a.type==='coup'){
    ngLater(function(){ cpResolve(a); },750);
    return;
  }
  var responders=[];
  for(var i=1;i<cp.count;i++){
    var idx=(a.actor+i)%cp.count;
    if(cpAlive(cp.players[idx])>0) responders.push(idx);
  }
  ngLater(function(){ cpRespond(a,responders); },800);
}
function cpRespond(a,responders){
  if(!responders.length){ cpResolve(a); return; }
  var idx=responders[0];
  var rest=responders.slice(1);
  var blockRoles=cpBlockRoles(a);
  var canBlock=blockRoles.length>0&&(a.type==='foreign'||idx===a.target);
  if(idx===0){
    ngMsg(cpActionDesc(a)+' 어떻게 대응할까?');
    var acts=[];
    if(a.claim){
      acts.push({label:cpIcon('eye')+'도전!',cls:'danger',
        sub:CP_ROLES[a.claim].name+'이 진짜인지 확인',fn:function(){
          cpChallengeClaim(a,0,function(proceed){
            if(proceed) cpRespond(a,rest); else cpNextTurn();
          });
        }});
    }
    if(canBlock){
      blockRoles.forEach(function(role){
        acts.push({label:cpIcon('shield')+cpRoleJosa(role)+' 막기',
          sub:cpHasRole(cp.players[0],role)?'내 카드에 진짜 있어':'블러핑이야 · 도전받을 수 있어',
          fn:function(){ cpBlock(a,0,role); }});
      });
    }
    acts.push({label:cpIcon('pass')+'통과',cls:'primary',sub:'선언을 인정해',fn:function(){ cpRespond(a,rest); }});
    // 통과, 도전, 막기 중 하나만 이 응답을 소비한다.
    const pending={};
    a.pending=pending;
    for(const choice of acts){
      const respond=choice.fn;
      choice.fn=function(){
        if(cp.action!==a||a.pending!==pending||a.resolved) return;
        a.pending=null;
        ngActions([]);
        respond();
      };
    }
    ngActions(acts);
    return;
  }
  var p=cp.players[idx];
  var decision='pass',blockRole=null;
  if(a.claim){
    var known=cpKnownCount(a.claim,idx);
    var challengeP=known>=3?1:known===2?0.55:known===1?0.1:0.05;
    if(idx===a.target&&(a.type==='assassinate'||a.type==='steal')) challengeP+=0.14;
    if(cp.diff===0) challengeP*=0.55;
    if(cp.diff===2) challengeP=Math.min(0.92,challengeP*1.35);
    if(Math.random()<challengeP) decision='challenge';
  }
  if(decision==='pass'&&canBlock){
    var realRole=blockRoles.filter(function(r){ return cpHasRole(p,r); })[0];
    if(realRole&&Math.random()<0.88){ decision='block'; blockRole=realRole; }
    else if(a.type==='assassinate'&&idx===a.target&&Math.random()<(cp.diff===2?0.3:0.16)){
      decision='block'; blockRole='contessa';
    }else if(a.type==='foreign'&&Math.random()<0.07){
      decision='block'; blockRole='duke';
    }
  }
  if(decision==='challenge'){
    cp.lastAct[idx]='도전!';
    cpSetBanner('도전!',esc(p.name)+' → '+esc(cp.players[a.actor].name),'gold');
    ngMsg('<b>'+esc(p.name)+'</b>가 도전했어! 진짜 '+CP_ROLES[a.claim].name+'인지 공개해.');
    cpRender();
    ngLater(function(){
      cpChallengeClaim(a,idx,function(proceed){
        if(proceed) cpRespond(a,rest); else cpNextTurn();
      });
    },850);
  }else if(decision==='block'){
    ngLater(function(){ cpBlock(a,idx,blockRole); },650);
  }else{
    ngLater(function(){ cpRespond(a,rest); },330);
  }
}
function cpProveRole(p,role){
  var slot=p.cards.findIndex(function(c,i){ return c===role&&!p.dead[i]; });
  cp.deck.push(p.cards[slot]);
  shuffle(cp.deck);
  p.cards[slot]=cp.deck.pop();
}
function cpChallengeClaim(a,challengerIdx,cb){
  var actor=cp.players[a.actor];
  ngActions([]);
  if(cpHasRole(actor,a.claim)){
    cpSetBanner('진짜 '+CP_ROLES[a.claim].name+'!',esc(actor.name)+' 증명 성공','gold');
    ngMsg('<b>'+esc(actor.name)+'</b>는 진짜 '+CP_ROLES[a.claim].name+'이었어! 도전한 <b>'+
      esc(cp.players[challengerIdx].name)+'</b>가 카드 1장을 잃어.');
    ngLog(esc(actor.name)+' 진짜 '+CP_ROLES[a.claim].name+' · '+esc(cp.players[challengerIdx].name)+' 카드 상실');
    cpProveRole(actor,a.claim);
    cpRender();
    ngLater(function(){
      cpLoseInfluence(challengerIdx,function(){ cb(true); });
    },950);
  }else{
    cpSetBanner('거짓말 적발!',esc(actor.name)+' · '+CP_ROLES[a.claim].name+' 아님','');
    ngMsg('<b>'+esc(actor.name)+'</b>는 '+CP_ROLES[a.claim].name+'이 아니었어! 거짓말이 들켜 카드 1장을 잃어.');
    ngLog(esc(actor.name)+' 블러핑 적발 · 카드 상실');
    cpRender();
    ngLater(function(){
      cpLoseInfluence(a.actor,function(){ cb(false); });
    },950);
  }
}
function cpBlock(a,blockerIdx,role){
  cp.lastAct[blockerIdx]=CP_ROLES[role].name+' 선언 · 막기';
  cpSetBanner(CP_ROLES[role].name+' 선언',esc(cp.players[blockerIdx].name)+' · 막기','navy');
  ngMsg('<b>'+esc(cp.players[blockerIdx].name)+'</b>가 <b>'+CP_ROLES[role].name+'</b>이라고 선언하고 막았어.');
  ngLog(esc(cp.players[blockerIdx].name)+' '+cpRoleJosa(role)+' 막기 선언');
  cpRender();
  ngActions([]);
  if(a.actor===0){
    ngLater(function(){
      ngMsg('막기 선언에 도전할까? 거짓말이면 행동이 그대로 진행돼.');
      ngActions([
        {label:cpIcon('eye')+'도전!',cls:'danger',sub:CP_ROLES[role].name+'이 진짜인지 확인',
          fn:function(){ cpChallengeBlock(a,blockerIdx,role); }},
        {label:cpIcon('check')+'인정하기',cls:'primary',sub:'행동이 막혀',fn:function(){
          cp.banner=null;
          ngMsg('막혔어. 다음 차례로 넘어가.');
          cpRender();
          cpNextTurn();
        }}
      ]);
    },700);
    return;
  }
  var actor=cp.players[a.actor];
  var known=cpKnownCount(role,a.actor);
  var challengeP=known>=3?1:known===2?0.6:known===1?0.12:0.06;
  if(cp.diff===0) challengeP*=0.55;
  if(cp.diff===2) challengeP=Math.min(0.92,challengeP*1.35);
  ngLater(function(){
    if(Math.random()<challengeP){
      cp.lastAct[a.actor]='막기에 도전!';
      cpSetBanner('도전!',esc(actor.name)+' → '+esc(cp.players[blockerIdx].name),'gold');
      ngMsg('<b>'+esc(actor.name)+'</b>가 막기 선언에 도전했어!');
      cpRender();
      ngLater(function(){ cpChallengeBlock(a,blockerIdx,role); },800);
    }else{
      cp.banner=null;
      ngMsg('<b>'+esc(actor.name)+'</b>가 막힌 걸 인정했어.');
      cpRender();
      cpNextTurn();
    }
  },850);
}
function cpChallengeBlock(a,blockerIdx,role){
  var blocker=cp.players[blockerIdx];
  ngActions([]);
  if(cpHasRole(blocker,role)){
    cpSetBanner('진짜 '+CP_ROLES[role].name+'!',esc(blocker.name)+' 증명 성공 · 행동 막힘','gold');
    ngMsg('<b>'+esc(blocker.name)+'</b>는 진짜 '+CP_ROLES[role].name+'이었어! 도전한 <b>'+
      esc(cp.players[a.actor].name)+'</b>가 카드 1장을 잃고, 행동은 막혀.');
    cpProveRole(blocker,role);
    cpRender();
    ngLater(function(){ cpLoseInfluence(a.actor,cpNextTurn); },950);
  }else{
    cpSetBanner('거짓말 적발!',esc(blocker.name)+' · '+CP_ROLES[role].name+' 아님','');
    ngMsg('<b>'+esc(blocker.name)+'</b>는 '+CP_ROLES[role].name+'이 아니었어! 카드 1장을 잃고, 행동은 그대로 진행돼.');
    cpRender();
    ngLater(function(){
      cpLoseInfluence(blockerIdx,function(){
        if(cpAlive(cp.players[a.actor])>0&&(a.target==null||cpAlive(cp.players[a.target])>0||a.type==='steal')){
          cpResolve(a);
        }else cpNextTurn();
      });
    },950);
  }
}
function cpResolve(a){
  if(cp.action!==a||a.resolved) return;
  a.resolved=true;
  var actor=cp.players[a.actor];
  ngActions([]);
  if(cpAlive(actor)===0){ cpNextTurn(); return; }
  switch(a.type){
    case 'income': actor.coins+=1; cp.banner=null;
      ngMsg('<b>'+esc(actor.name)+'</b> 코인 +1 (총 '+actor.coins+'개)'); break;
    case 'foreign': actor.coins+=2; cp.banner=null;
      ngMsg('<b>'+esc(actor.name)+'</b> 해외원조 +2 (총 '+actor.coins+'개)'); break;
    case 'tax': actor.coins+=3; cp.banner=null;
      ngMsg('<b>'+esc(actor.name)+'</b> 세금 +3 (총 '+actor.coins+'개)'); break;
    case 'steal': {
      var target=cp.players[a.target];
      var amt=cpAlive(target)>0?Math.min(2,target.coins):0;
      target.coins-=amt; actor.coins+=amt; cp.banner=null;
      ngMsg('<b>'+esc(actor.name)+'</b>가 '+esc(target.name)+'에게서 '+amt+'코인을 강탈했어.');
      break;
    }
    case 'assassinate':
      ngMsg('<b>'+esc(cp.players[a.target].name)+'</b>가 암살당했어. 카드 1장을 잃어.');
      cpRender();
      ngLater(function(){ cpLoseInfluence(a.target,cpNextTurn); },800);
      return;
    case 'coup':
      ngMsg('쿠데타! <b>'+esc(cp.players[a.target].name)+'</b>가 카드 1장을 잃어.');
      cpRender();
      ngLater(function(){ cpLoseInfluence(a.target,cpNextTurn); },800);
      return;
    case 'exchange':
      cpExchange(a.actor);
      return;
  }
  cpRender();
  cpNextTurn();
}
function cpExchange(idx){
  var p=cp.players[idx];
  var drawn=[cp.deck.pop(),cp.deck.pop()];
  var aliveSlots=p.cards.map(function(c,i){ return i; }).filter(function(i){ return !p.dead[i]; });
  var pool=aliveSlots.map(function(i){ return p.cards[i]; }).concat(drawn);
  if(idx!==0){
    pool.sort(function(x,y){ return CP_ROLES[y].value-CP_ROLES[x].value; });
    var keep=pool.slice(0,aliveSlots.length);
    var back=pool.slice(aliveSlots.length);
    aliveSlots.forEach(function(slot,i){ p.cards[slot]=keep[i]; });
    back.forEach(function(c){ cp.deck.push(c); });
    shuffle(cp.deck);
    cp.banner=null;
    ngMsg('<b>'+esc(p.name)+'</b>가 카드를 교환했어.');
    cpRender();
    cpNextTurn();
    return;
  }
  cp.banner=null;
  cp.exchange={pool:pool,selected:[],keep:aliveSlots.length,slots:aliveSlots};
  ngMsg('덱에서 카드 2장을 뽑았어. <b>'+aliveSlots.length+'장</b>을 골라서 가져.');
  ngActions([]);
  cpRender();
}
function cpExchangeToggle(i){
  if(!cp.exchange) return;
  var sel=cp.exchange.selected;
  var pos=sel.indexOf(i);
  if(pos>-1) sel.splice(pos,1);
  else if(sel.length<cp.exchange.keep) sel.push(i);
  cpRender();
  if(sel.length===cp.exchange.keep){
    ngActions([{label:cpIcon('check')+'이 카드로 교환',cls:'primary',
      sub:'나머지는 덱에 섞어 넣어',fn:cpExchangeConfirm}]);
  }else ngActions([]);
}
function cpExchangeConfirm(){
  if(!cp.exchange) return;
  var p=cp.players[0];
  var ex=cp.exchange;
  var keep=ex.selected.map(function(i){ return ex.pool[i]; });
  var back=ex.pool.filter(function(_,i){ return ex.selected.indexOf(i)===-1; });
  ex.slots.forEach(function(slot,i){ p.cards[slot]=keep[i]; });
  back.forEach(function(c){ cp.deck.push(c); });
  shuffle(cp.deck);
  cp.exchange=null;
  ngActions([]);
  ngMsg('카드를 교환했어. 이제 아무도 내 정체를 몰라.');
  cpRender();
  cpNextTurn();
}
function cpLoseInfluence(idx,cb){
  var p=cp.players[idx];
  if(cpAlive(p)===0){ cb(); return; }
  if(idx===0&&cpAlive(p)>1){
    cp.losePick=true;
    cp._loseCb=cb;
    ngMsg('영향력을 잃어야 해. <b>공개할 카드</b>를 눌러 골라.');
    ngActions([]);
    cpRender();
    return;
  }
  var aliveSlots=p.cards.map(function(c,i){ return i; }).filter(function(i){ return !p.dead[i]; });
  aliveSlots.sort(function(x,y){ return CP_ROLES[p.cards[x]].value-CP_ROLES[p.cards[y]].value; });
  var slot=aliveSlots[0];
  p.dead[slot]=true;
  ngLog(esc(p.name)+' '+CP_ROLES[p.cards[slot]].name+' 상실'+(cpAlive(p)===0?' · 탈락':''));
  if(cpAlive(p)===0){
    cp.lastAct[idx]='탈락';
    ngMsg('<b>'+esc(p.name)+'</b> 탈락! 마지막 카드는 '+CP_ROLES[p.cards[slot]].name+'이었어.');
  }
  cpRender();
  ngLater(function(){
    if(cpAlivePlayers().length<=1){ cpEnd(); return; }
    cb();
  },650);
}
function cpLoseChosen(slot){
  if(!cp.losePick) return;
  var p=cp.players[0];
  if(p.dead[slot]) return;
  cp.losePick=false;
  p.dead[slot]=true;
  ngLog('나 '+CP_ROLES[p.cards[slot]].name+' 상실');
  cpRender();
  if(cpAlivePlayers().length<=1){ cpEnd(); return; }
  var cb=cp._loseCb; cp._loseCb=null;
  if(cb) cb();
}
function cpAiAction(idx){
  if(cp.over||cp.turn!==idx) return;
  var p=cp.players[idx];
  var opponents=cp.players.map(function(q,i){ return {p:q,i:i}; })
    .filter(function(x){ return x.i!==idx&&cpAlive(x.p)>0; });
  var richest=opponents.slice().sort(function(a,b){ return b.p.coins-a.p.coins; })[0];
  var weakest=opponents.slice().sort(function(a,b){
    return cpAlive(a.p)-cpAlive(b.p)||b.p.coins-a.p.coins;
  })[0];
  var bluffRate=cp.diff===0?0.1:cp.diff===1?0.2:0.3;
  if(p.coins>=10||(p.coins>=7&&Math.random()<0.75)){
    cpDoAction({type:'coup',actor:idx,target:weakest.i});
    return;
  }
  if(cpHasRole(p,'duke')||Math.random()<bluffRate*0.7){
    if(cpHasRole(p,'duke')||p.coins<5){ cpDoAction({type:'tax',actor:idx,claim:'duke'}); return; }
  }
  if(p.coins>=3&&(cpHasRole(p,'assassin')||Math.random()<bluffRate*0.45)){
    cpDoAction({type:'assassinate',actor:idx,target:weakest.i,claim:'assassin'});
    return;
  }
  if(richest.p.coins>=2&&(cpHasRole(p,'captain')||Math.random()<bluffRate*0.55)){
    cpDoAction({type:'steal',actor:idx,target:richest.i,claim:'captain'});
    return;
  }
  if(cpHasRole(p,'ambassador')&&Math.random()<0.6){
    cpDoAction({type:'exchange',actor:idx,claim:'ambassador'});
    return;
  }
  if(Math.random()<0.55) cpDoAction({type:'foreign',actor:idx});
  else cpDoAction({type:'income',actor:idx});
}
function cpEnd(){
  if(cp.over) return;
  cp.over=true;
  cp.banner=null; cp.pickType=null; cp.exchange=null; cp.losePick=false;
  var winner=cpAlivePlayers()[0];
  var wi=cp.players.indexOf(winner);
  cp.lastAct[wi]='최후의 승자';
  cpRender();
  ngMsg('<b>'+esc(winner.name)+'</b> 승리! 비밀 권력회의의 주인이 됐어.');
  ngActions([]);
  ngLater(function(){
    var rows=cp.players.map(function(p,i){
      return {p:p,i:i,alive:cpAlive(p)};
    }).sort(function(x,y){ return y.alive-x.alive||y.p.coins-x.p.coins; });
    var rank='<div class="cp-rank">'+rows.map(function(r,pos){
      return '<div class="rrow'+(r.i===wi?' first':'')+'"><span class="rk">'+(pos+1)+'위</span>'+
        BangProfile.avatarHtml(r.p.profileId,'cp-ava')+
        '<span>'+esc(r.p.name)+(r.i===0&&r.p.name!=='나'?' (나)':'')+
        ' <small style="color:#8a7558">'+(r.alive>0?'카드 '+r.alive+'장 생존':'탈락')+'</small></span>'+
        '<span class="sc">'+r.p.coins+'<small>코인</small></span></div>';
    }).join('')+'</div>';
    if(window.BangSnd) BangSnd.play('win');
    showOverlay('<div class="cp-pop"><div class="crown">♛</div>'+
      '<h3>'+esc(winner.name)+' 승리!</h3>'+
      '<p style="text-align:center">'+(wi===0
        ?'거짓말과 심리전 끝에 권력을 손에 넣었어.'
        :'마지막까지 살아남은 건 '+esc(winner.name)+'이었어. 다음 회의에서 되갚아 줘.')+'</p>'+
      rank+
      '<div class="row-btns"><button class="primary" id="cpWinAgain">한 판 더</button>'+
      '<button id="cpWinSetup">설정으로</button>'+
      '<button id="cpWinHub">보드방앗간으로</button></div></div>');
    $('cpWinAgain').addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
    $('cpWinSetup').addEventListener('click',function(){ hideOverlay(); cpToSetup(); });
    $('cpWinHub').addEventListener('click',function(){ hideOverlay(); cpLeave(); });
  },800);
}
function cpSeatHtml(p,i){
  var alive=cpAlive(p);
  var bump=cp.prevCoins&&cp.prevCoins[i]!=null&&cp.prevCoins[i]!==p.coins;
  var targetable=cp.pickType&&i!==0&&alive>0;
  var cards=p.cards.map(function(role,j){
    if(p.dead[j]) return cpCardHtml(role,'mini',{extra:'dead flip'});
    return cpBackHtml('mini',{extra:cp.dealAnim?'deal':'',delay:cp.dealAnim?(i*90+j*60):null});
  }).join('');
  var tag=alive===0?'<em>탈락</em>':(cp.turn===i&&!cp.over?'<span class="turntag">차례</span>':'');
  return '<div class="cp-seat'+(cp.turn===i&&!cp.over?' active':'')+(alive===0?' out':'')+
    (targetable?' targetable':'')+'"'+(targetable?' data-cp-target="'+i+'" role="button" tabindex="0" aria-label="'+esc(p.name)+' 선택"':'')+'>'+
    '<span class="nm">'+BangProfile.avatarHtml(p.profileId,'cp-ava')+
      '<span class="nm-txt">'+esc(p.name)+'</span> <em>AI</em>'+tag+'</span>'+
    '<span class="cards">'+cards+'</span>'+
    '<span class="coins'+(bump?' bump':'')+'">'+cpCoinHtml()+'<b>'+p.coins+'</b>코인 · 카드 '+alive+'장</span>'+
    (cp.lastAct[i]?'<span class="lastact">'+esc(cp.lastAct[i])+'</span>':'')+
    '</div>';
}
function cpRender(){
  if(!cp) return;
  var me=cp.players[0];
  var myAlive=cpAlive(me);
  var myBump=cp.prevCoins&&cp.prevCoins[0]!=null&&cp.prevCoins[0]!==me.coins;
  var opps='';
  for(var i=1;i<cp.count;i++) opps+=cpSeatHtml(cp.players[i],i);
  var bannerHtml='';
  if(cp.banner){
    var isNew=cp.shownBanner!==cp.bannerSeq;
    bannerHtml='<div class="cp-banner '+cp.banner.cls+(isNew?' new':'')+'">'+esc(cp.banner.title)+
      (cp.banner.sub?'<small>'+esc(cp.banner.sub)+'</small>':'')+'</div>';
  }
  var turnName=cp.over?'게임 종료':(cp.turn===0?'당신의 차례':esc(cp.players[cp.turn].name)+' 차례');
  var center='<div class="cp-center">'+
    '<div class="cp-deck"><span class="stack">'+cpBackHtml('mini')+'</span>'+
    '<span class="lab">덱 <b>'+cp.deck.length+'장</b></span></div>'+
    '<div class="cp-center-info"><div class="cap">비밀 권력회의</div>'+
    '<div class="sub"><b>'+turnName+'</b> · 생존 '+cpAlivePlayers().length+'명<br>선언은 거짓말일 수 있어</div></div>'+
    '<div class="cp-bank"><span class="pile">'+cpCoinHtml(0,1)+cpCoinHtml(0,1)+cpCoinHtml(0,1)+'</span>'+
    '<span class="lab">코인 은행</span></div>'+
    bannerHtml+'</div>';
  var myCards=me.cards.map(function(role,j){
    if(me.dead[j]) return cpCardHtml(role,'big',{extra:'dead flip'});
    if(cp.losePick){
      return cpCardHtml(role,'big',{button:true,extra:'pickable',data:'data-cp-lose="'+j+'"'});
    }
    return cpCardHtml(role,'big',{extra:cp.dealAnim?'deal':'',delay:cp.dealAnim?(j*120):null});
  }).join('');
  var hint=myAlive===0?'탈락했어. 남은 귀족들의 암투를 지켜봐.'
    :cp.losePick?'공개할 카드를 눌러. 공개된 카드는 더 이상 쓸 수 없어.'
    :cp.pickType?'대상을 눌러 선택해. 선언은 도전받을 수 있어.'
    :'내 카드와 상관없이 어떤 역할이든 선언할 수 있어.';
  var myHtml='<div class="cp-me'+(cp.turn===0&&!cp.over?' active':'')+(myAlive===0?' out':'')+'">'+
    '<div class="head"><span class="nm">'+BangProfile.avatarHtml(me.profileId,'cp-ava big')+
      '<span class="nm-txt">'+esc(me.name)+'</span></span>'+
    (cp.turn===0&&!cp.over&&myAlive>0?'<span class="turntag" style="font-size:10px;font-weight:900;padding:3.5px 9px;border-radius:999px;background:#c9a44a;color:#4a3205">내 차례</span>':'')+
    '<span class="coins'+(myBump?' bump':'')+'">'+cpCoinHtml(0,1)+'<b>'+me.coins+'</b>코인</span>'+
    (cp.lastAct[0]?'<span class="lastact" style="font-size:10.5px;font-weight:900;color:#f7ead0;background:rgba(247,234,208,.14);border:1px solid rgba(236,210,143,.45);border-radius:999px;padding:2.5px 9px">'+esc(cp.lastAct[0])+'</span>':'')+
    '</div>'+
    '<div class="cards">'+myCards+'</div>'+
    '<div class="hintline">'+hint+'</div></div>';
  var html='<div class="cp-tools">'+
    '<button type="button" class="cp-tool" id="cpHelpBtn">역할 · 행동표</button></div>'+
    '<div class="cp-table"><div class="cp-felt">'+
    '<div class="cp-opps n'+(cp.count-1)+'">'+opps+'</div>'+
    center+myHtml+
    '</div></div>';
  if(cp.exchange){
    var ex=cp.exchange;
    html+='<div class="cp-pick"><h4>교환할 카드 고르기'+
      '<span class="hint">'+ex.selected.length+' / '+ex.keep+'장 선택 · 뽑은 카드와 내 카드를 섞어 골라</span></h4>'+
      '<div class="row">'+ex.pool.map(function(role,k){
        return cpCardHtml(role,'mid',{button:true,
          extra:ex.selected.indexOf(k)>-1?'sel':'pickable',
          data:'data-cp-pick="'+k+'"'});
      }).join('')+'</div></div>';
  }
  html+='<div class="cp-foot" id="cpFoot">'+
    '<button type="button" id="cpRestartBtn">다시 시작</button>'+
    '<button type="button" id="cpSetupBtn">설정으로</button>'+
    '<button type="button" id="cpHubBtn">보드방앗간으로</button></div>';
  ngArea(html);
  document.querySelectorAll('#cpFoot').forEach(function(el){
    if(!$('ngArea').contains(el)) el.remove();
  });
  var foot=$('cpFoot');
  if(foot&&$('ngLog')) $('ngLog').before(foot);
  cp.prevCoins=cp.players.map(function(p){ return p.coins; });
  cp.shownBanner=cp.bannerSeq;
  cp.dealAnim=false;
  $('cpHelpBtn').addEventListener('click',cpHelpOverlay);
  $('cpRestartBtn').addEventListener('click',function(){ cpConfirmDialog('restart'); });
  $('cpSetupBtn').addEventListener('click',function(){ cpConfirmDialog('setup'); });
  $('cpHubBtn').addEventListener('click',function(){ cpConfirmDialog('leave'); });
  $('ngArea').querySelectorAll('[data-cp-target]').forEach(function(el){
    el.addEventListener('click',function(){ cpTargetChosen(+el.dataset.cpTarget); });
    el.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); cpTargetChosen(+el.dataset.cpTarget); }
    });
  });
  $('ngArea').querySelectorAll('[data-cp-pick]').forEach(function(el){
    el.addEventListener('click',function(){ cpExchangeToggle(+el.dataset.cpPick); });
  });
  $('ngArea').querySelectorAll('[data-cp-lose]').forEach(function(el){
    el.addEventListener('click',function(){ cpLoseChosen(+el.dataset.cpLose); });
  });
}
function cpHelpOverlay(){
  function row(cards,text){
    return '<div class="cp-help-row"><span class="ric">'+cards+'</span><span>'+text+'</span></div>';
  }
  var html='<div class="cp-pop"><h3>역할 · 행동표</h3>'+
    '<div class="cp-help-sec">역할 카드 (각 3장)</div>'+
    CP_ORDER.map(function(r){
      return row(cpCardHtml(r,'mini'),
        '<b>'+CP_ROLES[r].name+'</b> · 행동 '+CP_ROLES[r].act+' · 방어 '+CP_ROLES[r].def);
    }).join('')+
    '<div class="cp-help-sec">누구나 할 수 있는 행동</div>'+
    row(cpBackHtml('mini'),'<b>소득</b> 코인 +1 · 막을 수 없음')+
    row(cpBackHtml('mini'),'<b>해외원조</b> 코인 +2 · 공작이 막을 수 있음')+
    row(cpBackHtml('mini'),'<b>쿠데타</b> 7코인 · 상대 카드 1장 제거 · 막을 수 없음 · 코인 10개 이상이면 강제')+
    '<div class="cp-help-sec">도전과 블러핑</div>'+
    '<p style="line-height:1.6">역할이 없어도 <b>있는 척</b> 선언할 수 있어. 도전받으면 카드를 공개해야 하고, 거짓말이면 카드 1장을 잃어. 진짜면 도전한 사람이 잃고, 증명한 카드는 덱에 섞어 새 카드로 바꿔. 막는 선언에도 똑같이 도전할 수 있어.</p>'+
    '<div class="row-btns"><button class="primary" id="cpHelpClose">닫기</button></div></div>';
  showOverlay(html);
  $('cpHelpClose').addEventListener('click',hideOverlay);
}
function cpToSetup(){
  ngGameId++; ngClearTimers(); hideOverlay();
  $('ngGame').hidden=true; $('ngSetup').hidden=false; window.scrollTo(0,0);
}
function cpLeave(){
  ngGameId++; ngClearTimers(); hideOverlay(); showView('hub');
}
function cpConfirmDialog(kind){
  if(cp&&cp.over){
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') cpToSetup();
    else cpLeave();
    return;
  }
  var titles={restart:'처음부터 다시 시작할까?',setup:'설정으로 돌아갈까?',leave:'보드방앗간으로 나갈까?'};
  var labels={restart:'다시 시작',setup:'설정으로',leave:'나가기'};
  showOverlay('<div class="cp-pop"><div class="pop-fan">'+
    cpCardHtml('duke','mini')+cpBackHtml('mini')+cpCardHtml('contessa','mini')+'</div>'+
    '<h3>'+titles[kind]+'</h3>'+
    '<p style="text-align:center">진행 중인 권력회의가 끝나고 카드가 사라져.</p>'+
    '<div class="row-btns"><button class="primary" id="cpConfirmYes">'+labels[kind]+'</button>'+
    '<button id="cpConfirmNo">계속하기</button></div></div>');
  $('cpConfirmNo').addEventListener('click',hideOverlay);
  $('cpConfirmYes').addEventListener('click',function(){
    hideOverlay();
    if(kind==='restart') ngStartCurrent();
    else if(kind==='setup') cpToSetup();
    else cpLeave();
  });
}
document.addEventListener('click',function(e){
  var btn=e.target.closest?e.target.closest('[data-back]'):null;
  if(!btn||$('viewNg').hidden) return;
  if(!$('viewNg').classList.contains('cp-mode')) return;
  if(!cp||cp.over||$('ngGame').hidden) return;
  e.preventDefault();
  e.stopPropagation();
  cpConfirmDialog('leave');
},true);


ngOpenGame('coup');
