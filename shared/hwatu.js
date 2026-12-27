/* ================= 화투 공통 ================= */
var HW_PLANTS=['','솔','매조','벚꽃','흑싸리','난초','모란','홍싸리','공산','국화','단풍','오동','비'];
var HW_ICONS=['','🌲','🐦','🌸','🐦','🌿','🦋','🐗','🌕','🍶','🦌','🐦‍🔥','☔'];
function hwDeck(){
  var deck=[],id=0;
  function add(m,type,sub,piVal){
    deck.push({id:id++,m:m,type:type,sub:sub||'',piVal:piVal||(type==='피'?1:0)});
  }
  // month: [광/열/띠 구성]
  add(1,'광'); add(1,'띠','홍단'); add(1,'피'); add(1,'피');
  add(2,'열','고도리'); add(2,'띠','홍단'); add(2,'피'); add(2,'피');
  add(3,'광'); add(3,'띠','홍단'); add(3,'피'); add(3,'피');
  add(4,'열','고도리'); add(4,'띠','초단'); add(4,'피'); add(4,'피');
  add(5,'열'); add(5,'띠','초단'); add(5,'피'); add(5,'피');
  add(6,'열'); add(6,'띠','청단'); add(6,'피'); add(6,'피');
  add(7,'열'); add(7,'띠','초단'); add(7,'피'); add(7,'피');
  add(8,'광'); add(8,'열','고도리'); add(8,'피'); add(8,'피');
  add(9,'열','국진'); add(9,'띠','청단'); add(9,'피'); add(9,'피');
  add(10,'열'); add(10,'띠','청단'); add(10,'피'); add(10,'피');
  add(11,'광'); add(11,'피','쌍피',2); add(11,'피'); add(11,'피');
  add(12,'광','비광'); add(12,'열'); add(12,'띠','비띠'); add(12,'피','쌍피',2);
  return deck;
}
function hwCardHtml(card,opts){
  opts=opts||{};
  var tpCls=card.type==='광'?'gwang':card.type==='열'?'yeol':card.type==='띠'?'tti':'pi';
  var label=card.type+(card.sub?'·'+card.sub:'');
  var inner='<span class="mo">'+card.m+'월</span>'+
    '<span class="pl">'+HW_PLANTS[card.m]+'</span>'+
    '<span class="ic">'+HW_ICONS[card.m]+'</span>'+
    '<span class="tp '+tpCls+'">'+label+'</span>';
  var cls='hw'+(opts.pickable?' pickable':'')+(opts.sel?' sel':'')+(opts.dim?' dim':'');
  if(opts.button){
    return '<button type="button" class="'+cls+'" data-hw="'+opts.data+'" aria-label="'+
      card.m+'월 '+HW_PLANTS[card.m]+' '+label+'">'+inner+'</button>';
  }
  return '<span class="'+cls+'" style="display:inline-flex">'+inner+'</span>';
}
function hwBackHtml(label){
  return '<span class="hw back" style="display:inline-flex">'+(label||'화투')+'</span>';
}

/* ================= 고스톱 (맞고) : 화투패 그래픽 =================
   전통 화투 도상을 바탕으로 직접 그린 SVG 일러스트.
   패 구성은 hwDeck() 데이터와 1:1 대응 (광5·열9·띠10·피24, 쌍피 11·12월). */
var GS_MONTHS=['','소나무','매화','벚꽃','흑싸리','난초','모란','홍싸리','공산','국화','단풍','오동','비'];
var GS_BG=['','#fdf3d0','#fdeef0','#fdeef3','#f3ecdc','#eef4e2','#fdf0e4','#fdeee6','#232c52','#fdf3d0','#fbeed9','#eef0e4','#39415e'];
var gsUid=0;
function gsFlower(cx,cy,r,petal,center,n){
  n=n||5; var s='';
  for(var i=0;i<n;i++){
    var a=(360/n)*i;
    s+='<ellipse cx="'+cx+'" cy="'+(cy-r*0.62)+'" rx="'+(r*0.52)+'" ry="'+(r*0.72)+
      '" fill="'+petal+'" transform="rotate('+a+' '+cx+' '+cy+')"/>';
  }
  return s+'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*0.42)+'" fill="'+center+'"/>';
}
function gsLeaf(cx,cy,len,ang,color){
  return '<path d="M0 0Q'+(len*0.32)+' '+(-len*0.30)+' '+len+' 0Q'+(len*0.32)+' '+(len*0.30)+' 0 0Z" fill="'+color+
    '" transform="translate('+cx+' '+cy+') rotate('+ang+')"/>';
}
function gsGrass(x,y,color,h){
  h=h||16;
  return '<g stroke="'+color+'" stroke-width="2.2" stroke-linecap="round" fill="none">'+
    '<path d="M'+x+' '+y+'q-4 '+(-h*0.6)+' -7 '+(-h)+'"/>'+
    '<path d="M'+(x+5)+' '+y+'q-1 '+(-h*0.7)+' -2 '+(-h*1.15)+'"/>'+
    '<path d="M'+(x+10)+' '+y+'q3 '+(-h*0.6)+' 6 '+(-h*0.95)+'"/></g>';
}
function gsBanner(x,color,kind){
  // vertical ribbon (tti) hanging from top; kind: hong|cheong|cho|bi
  var marks='';
  if(kind==='hong'||kind==='cheong'){
    marks='<g fill="#fff8ea"><circle cx="'+(x+6)+'" cy="26" r="2.6"/><circle cx="'+(x+6)+'" cy="37" r="2.6"/>'+
      '<rect x="'+(x+3.4)+'" y="45" width="5.2" height="2.4" rx="1.2"/></g>';
  }else if(kind==='cho'){
    marks='<path d="M'+(x+6)+' 22q-4 8 0 15q4-7 0-15z" fill="#fff8ea" opacity=".9"/>';
  }else{
    marks='<g stroke="#fff8ea" stroke-width="2" stroke-linecap="round"><path d="M'+(x+3)+' 24l6 6M'+(x+9)+' 24l-6 6"/></g>';
  }
  return '<g><path d="M'+x+' 4h12v52l-6-6-6 6z" fill="'+color+'" stroke="rgba(90,40,20,.35)" stroke-width="1.4"/>'+
    '<rect x="'+x+'" y="4" width="12" height="5" fill="rgba(0,0,0,.18)"/>'+marks+'</g>';
}
function gsBird(cx,cy,s,body,wing,belly){
  return '<g transform="translate('+cx+' '+cy+') scale('+s+')">'+
    '<path d="M-13 3l-13 9 4 3 12-4z" fill="'+wing+'"/>'+
    '<ellipse cx="0" cy="0" rx="15" ry="10.5" fill="'+body+'" transform="rotate(-14)"/>'+
    '<ellipse cx="3" cy="4" rx="9" ry="6" fill="'+(belly||'#fff8ea')+'" transform="rotate(-14)"/>'+
    '<path d="M-8 -4q9-7 17-2q-4 8-13 8q-5-1-4-6z" fill="'+wing+'"/>'+
    '<circle cx="13" cy="-8" r="7" fill="'+body+'"/>'+
    '<path d="M19 -9l8 2.4-8 3z" fill="#e8a13a"/>'+
    '<circle cx="14.5" cy="-9.5" r="1.7" fill="#2b2118"/>'+
    '<path d="M-2 10v6M4 10v6" stroke="#8a5a2b" stroke-width="1.8" stroke-linecap="round"/></g>';
}
function gsPine(x,y,s){
  return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
    '<path d="M0 34q3-16 1-30l5 0q1 15 3 30z" fill="#7a4a26"/>'+
    '<path d="M2 12q-13-3-20-12M4 8q12-5 17-15" stroke="#7a4a26" stroke-width="3.4" fill="none" stroke-linecap="round"/>'+
    '<g fill="#2e6b3e"><ellipse cx="-17" cy="-8" rx="14" ry="8"/><ellipse cx="18" cy="-13" rx="14" ry="8"/>'+
    '<ellipse cx="1" cy="-19" rx="16" ry="9"/></g>'+
    '<g fill="#3d8a52"><ellipse cx="-19" cy="-11" rx="9" ry="5"/><ellipse cx="16" cy="-16" rx="9" ry="5"/>'+
    '<ellipse cx="-1" cy="-22" rx="10" ry="5.5"/></g></g>';
}
function gsBlossomBranch(flower,center,bud){
  return '<path d="M6 88q8-30 24-46q12-12 26-16" stroke="#6b4226" stroke-width="4" fill="none" stroke-linecap="round"/>'+
    '<path d="M22 62q-10-2-15-10M36 46q2-10 9-15" stroke="#6b4226" stroke-width="3" fill="none" stroke-linecap="round"/>'+
    gsFlower(14,44,8,flower,center)+gsFlower(30,52,9.5,flower,center)+
    gsFlower(46,32,9,flower,center)+gsFlower(52,52,7,flower,center)+
    '<circle cx="20" cy="28" r="3.6" fill="'+bud+'"/><circle cx="42" cy="64" r="3.4" fill="'+bud+'"/>';
}
function gsBush(color,dark,dot){
  return '<g><ellipse cx="30" cy="66" rx="25" ry="20" fill="'+color+'"/>'+
    '<ellipse cx="16" cy="52" rx="14" ry="12" fill="'+dark+'"/>'+
    '<ellipse cx="44" cy="50" rx="15" ry="13" fill="'+dark+'"/>'+
    '<ellipse cx="30" cy="42" rx="15" ry="12" fill="'+color+'"/>'+
    '<g fill="'+dot+'"><circle cx="18" cy="58" r="2.6"/><circle cx="30" cy="48" r="2.8"/>'+
    '<circle cx="42" cy="60" r="2.6"/><circle cx="25" cy="70" r="2.6"/><circle cx="38" cy="74" r="2.4"/>'+
    '<circle cx="13" cy="70" r="2.3"/><circle cx="47" cy="46" r="2.3"/></g></g>';
}
function gsMapleLeaf(cx,cy,s,color,ang){
  return '<path d="M0-13l3 7 7-5-3 8 8-1-7 5 6 5-9-1 2 8-6-5-1 9-3-8-6 5 2-8-9 1 6-5-7-5 8 1-3-8 7 5z" fill="'+color+
    '" transform="translate('+cx+' '+cy+') rotate('+(ang||0)+') scale('+s+')"/>';
}
function gsRainLines(){
  var s='<g stroke="#cfe0f4" stroke-width="2.2" stroke-linecap="round" opacity=".85">';
  [[12,10],[24,6],[36,12],[48,7],[18,26],[42,28],[54,22],[8,40],[52,44]].forEach(function(p){
    s+='<path d="M'+p[0]+' '+p[1]+'l-4 11"/>';
  });
  return s+'</g>';
}
function gsArt(card){
  var m=card.m,type=card.type,sub=card.sub;
  var s='<rect x="0" y="0" width="60" height="90" fill="'+GS_BG[m]+'"/>';
  var flip=(type==='피'&&card.id%2===1);
  var art='';
  if(m===1){
    art='<circle cx="17" cy="17" r="10" fill="#d84a3a"/><circle cx="17" cy="17" r="10" fill="none" stroke="#f0cd7e" stroke-width="2"/>';
    if(type==='광'){
      art+=gsPine(36,48,1.05)+
        '<g transform="translate(24 62)"><ellipse cx="0" cy="8" rx="13" ry="7.5" fill="#fffdf6"/>'+
        '<path d="M-11 6q-9 1-13 7l11 2z" fill="#3a3a3a"/>'+
        '<path d="M9 4q7-9 6-17" stroke="#fffdf6" stroke-width="5" fill="none" stroke-linecap="round"/>'+
        '<circle cx="15" cy="-14" r="4.6" fill="#fffdf6"/><circle cx="15" cy="-16.5" r="2.4" fill="#d84a3a"/>'+
        '<path d="M19 -14l8 1.6-8 2.6z" fill="#3a3a3a"/><circle cx="16" cy="-14.5" r="1.2" fill="#2b2118"/>'+
        '<path d="M-3 15v9M3 15v9" stroke="#3a3a3a" stroke-width="2" stroke-linecap="round"/></g>'+
        gsGrass(6,86,'#2e6b3e',13)+gsGrass(42,86,'#2e6b3e',11);
    }else if(type==='띠'){
      art+=gsPine(24,52,1.15)+gsBanner(42,'#c0392b','hong')+gsGrass(4,86,'#2e6b3e',12);
    }else{
      art+=gsPine(30,54,1.25)+gsGrass(4,86,'#2e6b3e',13)+gsGrass(40,86,'#3d8a52',11);
    }
  }else if(m===2){
    if(type==='열'){
      art=gsBlossomBranch('#f7a8b8','#d84a6b','#e87a92')+gsBird(33,30,0.95,'#8a6a48','#6b4e30','#f3e3c2');
    }else if(type==='띠'){
      art=gsBlossomBranch('#f7a8b8','#d84a6b','#e87a92')+gsBanner(42,'#c0392b','hong');
    }else{
      art=gsBlossomBranch('#f9bcc8','#d84a6b','#e87a92');
    }
  }else if(m===3){
    if(type==='광'){
      art='<path d="M4 34q13-16 26-4q13-12 26 4v14q-13-9-26 0q-13-9-26 0z" fill="#f9c5d5"/>'+
        gsFlower(15,22,9,'#f78fb0','#fff3d6')+gsFlower(45,20,9,'#f78fb0','#fff3d6')+gsFlower(30,13,8,'#f9a8c0','#fff3d6')+
        '<g><rect x="6" y="52" width="48" height="30" fill="#c0392b"/>'+
        '<g fill="#fff8ea"><rect x="12" y="52" width="6" height="30"/><rect x="27" y="52" width="6" height="30"/><rect x="42" y="52" width="6" height="30"/></g>'+
        '<rect x="6" y="52" width="48" height="5" fill="#96281b"/><rect x="6" y="77" width="48" height="5" fill="#96281b"/></g>';
    }else if(type==='띠'){
      art=gsBlossomBranch('#f78fb0','#fff3d6','#e87a92')+gsBanner(42,'#c0392b','hong');
    }else{
      art=gsBlossomBranch('#f9a8c0','#fff3d6','#e87a92');
    }
  }else if(m===4){
    if(type==='열'){
      art=gsBush('#4a3b5c','#372a47','#c9a8e0')+gsBird(31,26,0.95,'#5c6b7a','#42505e','#eef2f5')+
        '<circle cx="50" cy="13" r="6.5" fill="#f0cd7e"/>';
    }else if(type==='띠'){
      art=gsBush('#4a3b5c','#372a47','#c9a8e0')+gsBanner(42,'#d3543a','cho');
    }else{
      art=gsBush('#55466b','#423456','#c9a8e0');
    }
  }else if(m===5){
    var iris=function(x,y,s2){
      return '<g transform="translate('+x+' '+y+') scale('+s2+')">'+
        '<path d="M0 26q-2-16 0-26" stroke="#3d7a4a" stroke-width="3" fill="none"/>'+
        '<path d="M0 26q-10-8-13-20M0 26q10-8 13-20" stroke="#4c9459" stroke-width="3" fill="none" stroke-linecap="round"/>'+
        '<path d="M0-14q6 7 3 14q-3 3-6 0q-3-7 3-14z" fill="#7a5fb0"/>'+
        '<path d="M-11-6q8 1 11 8q-6 4-11-1q-2-4 0-7zM11-6q-8 1-11 8q6 4 11-1q2-4 0-7z" fill="#9378c4"/>'+
        '<circle cx="0" cy="-2" r="3" fill="#f0cd7e"/></g>';
    };
    if(type==='열'){
      art='<path d="M2 66q28-16 56 0v8q-28-14-56 0z" fill="#b07a45"/>'+
        '<path d="M2 66q28-16 56 0" stroke="#8a5a2b" stroke-width="3" fill="none"/>'+
        '<g stroke="#8a5a2b" stroke-width="2.6"><path d="M14 62v10M30 57v11M46 62v10"/></g>'+
        iris(16,44,0.95)+iris(44,42,1.05)+
        '<path d="M0 84q15-6 30 0t30 0v6H0z" fill="#a8c8e0"/>';
    }else if(type==='띠'){
      art=iris(20,50,1.25)+iris(40,58,0.95)+gsBanner(44,'#d3543a','cho');
    }else{
      art=iris(18,54,1.2)+iris(42,60,1.0);
    }
  }else if(m===6){
    var peony=function(x,y,r){
      return gsFlower(x,y,r,'#f28bb4','#f0cd7e',6)+gsFlower(x,y,r*0.62,'#f7a8c4','#d84a6b',6);
    };
    if(type==='열'){
      art=peony(24,58,17)+gsLeaf(8,80,20,-24,'#3d8a52')+gsLeaf(34,82,18,196,'#2e6b3e')+
        '<g transform="translate(42 26)"><ellipse cx="-8" cy="-4" rx="9" ry="6" fill="#5b8fd4" transform="rotate(-32)"/>'+
        '<ellipse cx="8" cy="-4" rx="9" ry="6" fill="#7aa8e0" transform="rotate(32)"/>'+
        '<ellipse cx="-7" cy="6" rx="7" ry="5" fill="#9378c4" transform="rotate(28)"/>'+
        '<ellipse cx="7" cy="6" rx="7" ry="5" fill="#b39ddb" transform="rotate(-28)"/>'+
        '<ellipse cx="0" cy="1" rx="2.6" ry="8" fill="#3a2c4a"/>'+
        '<path d="M0-6q-5-7-9-8M0-6q5-7 9-8" stroke="#3a2c4a" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>';
    }else if(type==='띠'){
      art=peony(22,56,16)+gsLeaf(6,80,19,-24,'#3d8a52')+gsBanner(42,'#2e5fa3','cheong');
    }else{
      art=peony(30,52,18)+gsLeaf(6,80,20,-24,'#3d8a52')+gsLeaf(36,82,18,196,'#2e6b3e');
    }
  }else if(m===7){
    if(type==='열'){
      art=gsBush('#b03a4b','#8e2c3c','#f2a0a8')+
        '<g transform="translate(30 40)"><ellipse cx="0" cy="4" rx="17" ry="12" fill="#6b4e30"/>'+
        '<path d="M-16 0q-6 2-7 8q5 4 10 2z" fill="#7d5c3a"/>'+
        '<ellipse cx="-20" cy="8" rx="4.5" ry="4" fill="#a87a52"/>'+
        '<path d="M-14 12q-3 4 1 6" stroke="#fff8ea" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+
        '<path d="M8-6l4-7 4 6z" fill="#5c4028"/><circle cx="-8" cy="0" r="2" fill="#241a10"/>'+
        '<g stroke="#4a3421" stroke-width="2" stroke-linecap="round"><path d="M-6-8l-3-5M2-9l-1-6M10-8l2-5"/></g>'+
        '<path d="M-9 15v7M9 15v7" stroke="#5c4028" stroke-width="4" stroke-linecap="round"/></g>';
    }else if(type==='띠'){
      art=gsBush('#b03a4b','#8e2c3c','#f2a0a8')+gsBanner(42,'#d3543a','cho');
    }else{
      art=gsBush('#c04a5a','#9e3646','#f2a0a8');
    }
  }else if(m===8){
    art='<g fill="#f0cd7e"><circle cx="10" cy="12" r="1.8"/><circle cx="50" cy="9" r="1.6"/>'+
      '<circle cx="42" cy="20" r="1.4"/><circle cx="16" cy="26" r="1.3"/></g>';
    if(type==='광'){
      art+='<circle cx="30" cy="30" r="17" fill="#f7e3a1"/><circle cx="30" cy="30" r="17" fill="none" stroke="#e8c96a" stroke-width="2.5"/>'+
        '<g fill="#ecd28a"><circle cx="24" cy="25" r="3.4"/><circle cx="36" cy="35" r="2.6"/><circle cx="33" cy="22" r="2"/></g>'+
        '<path d="M0 78q16-20 34-12q14 6 26-2v26H0z" fill="#2e4a3a"/>'+
        '<path d="M0 86q20-12 38-6q12 4 22-1v11H0z" fill="#1f3a2c"/>'+
        '<g stroke="#f3e3c2" stroke-width="2.4" fill="none" stroke-linecap="round">'+
        '<path d="M12 52q5-5 10 0q5-5 10 0"/><path d="M30 60q4-4 8 0q4-4 8 0"/></g>';
    }else if(type==='열'){
      art+='<circle cx="46" cy="18" r="10" fill="#f7e3a1"/>'+
        gsBird(26,42,1.0,'#e8e2d4','#b8b0a0','#fffdf6')+gsBird(40,64,0.8,'#d8d0c0','#a89e8c','#fffdf6')+
        '<path d="M0 84q18-10 34-4q14 5 26-1v11H0z" fill="#2e4a3a"/>';
    }else{
      art+='<circle cx="44" cy="16" r="9" fill="#f7e3a1"/>'+
        '<path d="M0 72q16-22 34-13q14 7 26-2v33H0z" fill="#2e4a3a"/>'+
        gsGrass(8,86,'#7fae90',14)+gsGrass(38,86,'#7fae90',12);
    }
  }else if(m===9){
    var chrys=function(x,y,r){
      var t='';
      for(var i=0;i<10;i++){
        t+='<ellipse cx="'+x+'" cy="'+(y-r*0.66)+'" rx="'+(r*0.30)+'" ry="'+(r*0.68)+
          '" fill="#f2b93a" transform="rotate('+(i*36)+' '+x+' '+y+')"/>';
      }
      return t+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*0.4)+'" fill="#d98a1e"/>';
    };
    if(type==='열'){
      art=chrys(18,30,13)+chrys(44,22,10)+
        '<g transform="translate(30 62)"><path d="M-17-8h34q-2 13-17 13t-17-13z" fill="#fffdf6" stroke="#b8a888" stroke-width="2"/>'+
        '<ellipse cx="0" cy="-8" rx="17" ry="4.6" fill="#f7e3c2"/>'+
        '<path d="M-3 5h6l2 8h-10z" fill="#e8dcc4"/><rect x="-9" y="13" width="18" height="3.6" rx="1.8" fill="#b8a888"/>'+
        '<path d="M-6-16q3-5 0-9M4-16q3-5 0-9" stroke="#c9b896" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>'+
        gsLeaf(4,82,18,-20,'#3d8a52');
    }else if(type==='띠'){
      art=chrys(22,44,16)+chrys(14,70,11)+gsLeaf(30,84,17,190,'#3d8a52')+gsBanner(42,'#2e5fa3','cheong');
    }else{
      art=chrys(24,42,16)+chrys(42,68,12)+gsLeaf(4,84,18,-20,'#3d8a52');
    }
  }else if(m===10){
    if(type==='열'){
      art=gsMapleLeaf(14,20,1.0,'#d84a3a',-14)+gsMapleLeaf(46,16,0.9,'#e87a3a',18)+gsMapleLeaf(30,34,0.8,'#c0392b',6)+
        '<g transform="translate(30 62)"><ellipse cx="0" cy="6" rx="16" ry="11" fill="#a87a52"/>'+
        '<g fill="#f3e3c2"><circle cx="-6" cy="2" r="2.4"/><circle cx="4" cy="8" r="2.4"/><circle cx="9" cy="0" r="2"/></g>'+
        '<path d="M12 0q6-8 5-16" stroke="#a87a52" stroke-width="6" fill="none" stroke-linecap="round"/>'+
        '<ellipse cx="18" cy="-18" rx="6.5" ry="5" fill="#b8895c" transform="rotate(-18 18 -18)"/>'+
        '<path d="M15-22q-4-9-10-12M15-22q-1-10 3-15M10-30l-6-2M17-34l5-4" stroke="#7a5a38" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
        '<circle cx="19" cy="-19" r="1.6" fill="#241a10"/><ellipse cx="23.5" cy="-15.5" rx="2.6" ry="2" fill="#6b4e30"/>'+
        '<path d="M-10 15v9M10 15v9" stroke="#8a6238" stroke-width="4" stroke-linecap="round"/></g>';
    }else if(type==='띠'){
      art=gsMapleLeaf(18,30,1.25,'#d84a3a',-12)+gsMapleLeaf(20,62,1.1,'#e87a3a',16)+
        gsMapleLeaf(8,80,0.8,'#c0392b',30)+gsBanner(42,'#2e5fa3','cheong');
    }else{
      art=gsMapleLeaf(20,30,1.3,'#d84a3a',-12)+gsMapleLeaf(42,56,1.15,'#e87a3a',18)+gsMapleLeaf(16,74,0.95,'#c0392b',8);
    }
  }else if(m===11){
    var paul=function(x,y,s2){
      return '<g transform="translate('+x+' '+y+') scale('+s2+')">'+
        '<path d="M0 0q-16-4-20-18q14-4 20 6q6-10 20-6q-4 14-20 18z" fill="#4c9459"/>'+
        '<path d="M0 0v22" stroke="#3d7a4a" stroke-width="3" stroke-linecap="round"/>'+
        '<g fill="#9378c4"><circle cx="-9" cy="-16" r="4"/><circle cx="0" cy="-20" r="4.4"/><circle cx="9" cy="-16" r="4"/></g></g>';
    };
    if(type==='광'){
      art=paul(14,30,0.9)+paul(48,26,0.8)+
        '<g transform="translate(30 52)"><path d="M-4 12q-16 10-24 26q14-2 22-12q-2 12 3 20q5-10 4-20q8 10 22 12q-8-16-24-26z" fill="#e87a3a"/>'+
        '<path d="M-2 14q-10 12-12 24M2 14q10 12 12 24" stroke="#d84a3a" stroke-width="2.6" fill="none"/>'+
        '<ellipse cx="0" cy="2" rx="10" ry="13" fill="#d84a3a"/>'+
        '<path d="M-9-2q-13-6-17-18q12 0 18 8M9-2q13-6 17-18q-12 0-18 8" fill="#f2b93a"/>'+
        '<path d="M0-11q1-9 7-14" stroke="#d84a3a" stroke-width="5" fill="none" stroke-linecap="round"/>'+
        '<circle cx="8" cy="-26" r="5" fill="#e87a3a"/>'+
        '<path d="M8-31q-2-7-7-9M10-31q1-7 6-10" stroke="#f2b93a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
        '<circle cx="8" cy="-40" r="2.6" fill="#f2b93a"/><circle cx="16" cy="-41" r="2.6" fill="#d84a3a"/>'+
        '<path d="M13-26l7 2-7 3z" fill="#f2b93a"/><circle cx="9" cy="-27" r="1.5" fill="#241a10"/></g>';
    }else if(sub==='쌍피'){
      art=paul(30,36,1.5)+paul(16,72,0.95)+paul(46,74,0.85);
    }else{
      art=paul(22,40,1.3)+paul(44,68,1.0);
    }
  }else if(m===12){
    art=gsRainLines();
    if(type==='광'){
      art+='<g transform="translate(30 46)"><path d="M-24 2q24-26 48 0q-8-4-12 1q-5-6-12-6t-12 6q-4-5-12-1z" fill="#d84a3a"/>'+
        '<path d="M0-20v34" stroke="#7a4a26" stroke-width="3" stroke-linecap="round"/>'+
        '<circle cx="3" cy="12" r="6" fill="#f3d3ae"/>'+
        '<path d="M-3 18q6-3 12 0l4 24h-20z" fill="#2e5fa3"/>'+
        '<path d="M-7 42h20l2 8h-24z" fill="#234a80"/>'+
        '<path d="M9 22q8-4 10-12" stroke="#2e5fa3" stroke-width="5" fill="none" stroke-linecap="round"/>'+
        '<path d="M-4 50v10M8 50v10" stroke="#3a3a3a" stroke-width="4" stroke-linecap="round"/></g>'+
        '<path d="M0 86q15-5 30 0t30 0v4H0z" fill="#5b7fa6"/>';
    }else if(type==='열'){
      art+='<g transform="translate(30 44)"><path d="M-4 0q-18-14-26-26q16 2 24 12q-2-12 4-20q4 10 2 18q10-8 24-8q-10 12-24 18z" fill="#33415e"/>'+
        '<ellipse cx="0" cy="4" rx="11" ry="8" fill="#42557a" transform="rotate(-12)"/>'+
        '<ellipse cx="3" cy="8" rx="7" ry="4.6" fill="#f3e3c2" transform="rotate(-12)"/>'+
        '<circle cx="11" cy="-3" r="5.6" fill="#33415e"/><path d="M8 1q4 3 8 1q-3 4-8 3z" fill="#d84a3a"/>'+
        '<path d="M16-4l7 1.6-7 2.6z" fill="#2b2118"/><circle cx="12" cy="-4.5" r="1.4" fill="#fff"/></g>'+
        '<path d="M6 78q10-14 24-16M54 78q-8-12-20-15" stroke="#7fae90" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }else if(type==='띠'){
      art+='<path d="M14 88q2-34 12-52M26 36q-12-4-18-16M26 40q12-6 16-18" stroke="#4c7a52" stroke-width="3.4" fill="none" stroke-linecap="round"/>'+
        '<g stroke="#7fae90" stroke-width="2.4" stroke-linecap="round"><path d="M10 26q-2 12 2 22M24 22q0 14 4 24M40 26q2 12-1 22"/></g>'+
        gsBanner(44,'#c0392b','bi');
    }else{
      art+='<path d="M16 88q2-36 13-54M29 34q-13-4-19-17M29 38q13-6 17-19" stroke="#4c7a52" stroke-width="3.6" fill="none" stroke-linecap="round"/>'+
        '<g stroke="#7fae90" stroke-width="2.6" stroke-linecap="round"><path d="M12 24q-2 14 2 26M27 20q0 16 4 28M44 24q2 14-1 26"/></g>'+
        (sub==='쌍피'?'<circle cx="46" cy="66" r="9" fill="#f0cd7e" opacity=".9"/>':'');
    }
  }
  if(flip) art='<g transform="translate(60 0) scale(-1 1)">'+art+'</g>';
  return s+art;
}
function gsTagOf(card){
  if(card.type==='광') return card.sub==='비광'?['비광','t-gwang']:['광','t-gwang'];
  if(card.type==='열') return card.sub?[card.sub,'t-yeol']:['열끗','t-yeol'];
  if(card.type==='띠'){
    if(card.sub==='홍단') return ['홍단','t-hong'];
    if(card.sub==='청단') return ['청단','t-cheong'];
    if(card.sub==='초단') return ['초단','t-cho'];
    return [card.sub||'띠','t-hong'];
  }
  return card.sub==='쌍피'?['쌍피','t-ssang']:['피','t-pi'];
}
function gsCardName(card){
  var t=gsTagOf(card)[0];
  return card.m+'월 '+GS_MONTHS[card.m]+' '+t;
}
function gsCardSvg(card){
  var uid='gsc'+(++gsUid);
  return '<svg viewBox="0 0 60 90" aria-hidden="true">'+
    '<defs><clipPath id="'+uid+'"><rect x="3" y="3" width="54" height="84" rx="5"/></clipPath></defs>'+
    '<rect x="1" y="1" width="58" height="88" rx="7" fill="#fff8ea"/>'+
    '<g clip-path="url(#'+uid+')">'+gsArt(card)+'</g>'+
    '<rect x="2.2" y="2.2" width="55.6" height="85.6" rx="6" fill="none" stroke="#b03a2e" stroke-width="3.4"/>'+
    '<rect x="6" y="6" width="48" height="78" rx="4" fill="none" stroke="rgba(217,164,65,.75)" stroke-width="1.3"/>'+
    '</svg>';
}
function gsCardHtml(card,opts){
  opts=opts||{};
  var tag=gsTagOf(card);
  var cls='gs-card'+(opts.cls?' '+opts.cls:'')+(opts.hl?' hl':'')+(opts.deal?' deal':'');
  var style=opts.style?' style="'+opts.style+'"':'';
  return '<span class="'+cls+'"'+style+' role="img" aria-label="'+gsCardName(card)+'">'+
    gsCardSvg(card)+
    '<span class="gs-mo">'+card.m+'</span>'+
    '<span class="gs-tag '+tag[1]+'">'+tag[0]+'</span></span>';
}
function gsBackSvg(){
  return '<svg viewBox="0 0 60 90" aria-hidden="true">'+
    '<rect x="1" y="1" width="58" height="88" rx="7" fill="#b03024"/>'+
    '<rect x="5" y="5" width="50" height="80" rx="5" fill="none" stroke="rgba(240,205,126,.8)" stroke-width="1.6"/>'+
    '<g fill="rgba(255,243,214,.5)"><circle cx="13" cy="13" r="1.7"/><circle cx="47" cy="13" r="1.7"/>'+
    '<circle cx="13" cy="77" r="1.7"/><circle cx="47" cy="77" r="1.7"/></g>'+
    '<circle cx="30" cy="45" r="16" fill="none" stroke="#f0cd7e" stroke-width="2.4"/>'+
    gsFlower(30,45,10.5,'#f7e3a1','#d84a3a')+
    '</svg>';
}
function gsBackHtml(cls,style){
  return '<span class="gs-back'+(cls?' '+cls:'')+'"'+(style?' style="'+style+'"':'')+' aria-hidden="true">'+gsBackSvg()+'</span>';
}
function gsAvatar(who,mood){
  // who: 0 = 나, 1 = AI(갓 쓴 상대)
  var mouth=mood==='happy'?'<path d="M42 62q8 8 16 0" fill="none" stroke="#6b4226" stroke-width="3.4" stroke-linecap="round"/>'
    :mood==='sad'?'<path d="M43 66q7-6 14 0" fill="none" stroke="#6b4226" stroke-width="3.4" stroke-linecap="round"/>'
    :'<path d="M44 63q6 5 12 0" fill="none" stroke="#6b4226" stroke-width="3.2" stroke-linecap="round"/>';
  var hat=who===1
    ?'<path d="M22 34q28-14 56 0l4 7q-32-10-64 0z" fill="#2b2118"/>'+
     '<path d="M36 30q2-16 14-18q12 2 14 18q-14-6-28 0z" fill="#3a2c1e"/>'+
     '<circle cx="50" cy="20" r="3.4" fill="#d9a441"/>'
    :'<path d="M26 40q4-20 24-20t24 20q-12-9-24-9t-24 9z" fill="#4a3421"/>'+
     '<circle cx="50" cy="17" r="6" fill="#4a3421"/>';
  var clothes=who===1
    ?'<path d="M24 100q4-22 26-22t26 22z" fill="#2e5fa3"/><path d="M42 80l8 12 8-12-8-3z" fill="#fff8ea"/>'
    :'<path d="M24 100q4-22 26-22t26 22z" fill="#c0392b"/><path d="M42 80l8 12 8-12-8-3z" fill="#fff8ea"/>';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+
    '<circle cx="50" cy="50" r="47" fill="'+(who===1?'#dce9f5':'#fde8d8')+'"/>'+
    clothes+
    '<circle cx="50" cy="52" r="25" fill="#f7d9b8"/>'+
    hat+
    '<circle cx="41" cy="53" r="3" fill="#2b2118"/><circle cx="59" cy="53" r="3" fill="#2b2118"/>'+
    '<ellipse cx="34" cy="61" rx="5" ry="3.2" fill="#f2a0a8" opacity=".8"/>'+
    '<ellipse cx="66" cy="61" rx="5" ry="3.2" fill="#f2a0a8" opacity=".8"/>'+
    mouth+'</svg>';
}
function gsFakeCard(m,type,sub){
  return {id:900+m*10+(type==='광'?0:type==='열'?1:type==='띠'?2:3),m:m,type:type,sub:sub||'',
          piVal:sub==='쌍피'?2:(type==='피'?1:0)};
}
