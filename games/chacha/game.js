/* ================= chacha : storybook garden ================= */
var CC_CHARS=[
  {name:'치이카와',body:'#fff6e8',ear:'#fff6e8',cheek:'#ffb3c1'},
  {name:'하치와레',body:'#ffffff',ear:'#7ec8e3',cheek:'#ffb3c1'},
  {name:'우사기',body:'#ffe9a8',ear:'#ffe9a8',cheek:'#ffb3c1'},
  {name:'모몽가',body:'#ffffff',ear:'#ffffff',cheek:'#ff9ec4'}
];
var CC_OUT='#6b4a36';
function ccFigure(i){
  var c=CC_CHARS[i], ears='', tail='', patch='', mouth='', brows='';
  if(i===2){
    ears='<ellipse cx="35" cy="17" rx="8.5" ry="17" transform="rotate(-8 35 17)" fill="'+c.ear+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
         '<ellipse cx="65" cy="17" rx="8.5" ry="17" transform="rotate(8 65 17)" fill="'+c.ear+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
         '<ellipse cx="35" cy="19" rx="3.6" ry="10" transform="rotate(-8 35 19)" fill="#ffb3c1"/>'+
         '<ellipse cx="65" cy="19" rx="3.6" ry="10" transform="rotate(8 65 19)" fill="#ffb3c1"/>';
    mouth='<ellipse cx="50" cy="65" rx="5" ry="6.5" fill="#b3543f" stroke="'+CC_OUT+'" stroke-width="2.6"/>'+
          '<path d="M46 68.5q4 3 8 0q-1 3.5-4 3.5t-4-3.5z" fill="#ff9ec4"/>';
  }else if(i===3){
    tail='<ellipse cx="84" cy="86" rx="15" ry="25" transform="rotate(-18 84 86)" fill="#ffffff" stroke="'+CC_OUT+'" stroke-width="3"/>'+
          '<ellipse cx="84" cy="86" rx="7" ry="16" transform="rotate(-18 84 86)" fill="#ffd9e8"/>';
    ears='<circle cx="19" cy="42" r="14" fill="#ffffff" stroke="'+CC_OUT+'" stroke-width="3"/>'+
         '<circle cx="81" cy="42" r="14" fill="#ffffff" stroke="'+CC_OUT+'" stroke-width="3"/>'+
         '<circle cx="19" cy="42" r="7" fill="#ffc7dd"/><circle cx="81" cy="42" r="7" fill="#ffc7dd"/>';
    mouth='<path d="M44 62q6 5 12 0" fill="none" stroke="'+CC_OUT+'" stroke-width="3" stroke-linecap="round"/>'+
          '<path d="M53 64.5l2.4 4 2.4-4z" fill="#ffffff" stroke="'+CC_OUT+'" stroke-width="1.8" stroke-linejoin="round"/>';
  }else{
    ears='<circle cx="29" cy="27" r="11" fill="'+c.ear+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
         '<circle cx="71" cy="27" r="11" fill="'+c.ear+'" stroke="'+CC_OUT+'" stroke-width="3"/>';
    if(i===0){
      brows='<path d="M33 45q5-3 10-1M57 44q5-2 10 1" fill="none" stroke="'+CC_OUT+'" stroke-width="2.6" stroke-linecap="round"/>';
      mouth='<ellipse cx="50" cy="64" rx="3.2" ry="4" fill="none" stroke="'+CC_OUT+'" stroke-width="2.8"/>';
    }else{
      patch='<path d="M21 44a31 31 0 0 1 58 0c-10 6-19 2-29 2s-19 4-29-2z" fill="#7ec8e3"/>';
      mouth='<path d="M43 61q7 6 14 0" fill="none" stroke="'+CC_OUT+'" stroke-width="3" stroke-linecap="round"/>'+
            '<path d="M46 63.5l2.4 4.4 2.4-4.4z" fill="#ffffff" stroke="'+CC_OUT+'" stroke-width="1.8" stroke-linejoin="round"/>';
    }
  }
  return '<svg viewBox="0 0 100 118" aria-hidden="true">'+tail+ears+
    '<ellipse cx="37" cy="110" rx="11" ry="6" fill="'+c.body+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
    '<ellipse cx="63" cy="110" rx="11" ry="6" fill="'+c.body+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
    '<ellipse cx="26" cy="90" rx="7" ry="11" transform="rotate(22 26 90)" fill="'+c.body+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
    '<ellipse cx="74" cy="90" rx="7" ry="11" transform="rotate(-22 74 90)" fill="'+c.body+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
    '<ellipse cx="50" cy="92" rx="24" ry="20" fill="'+c.body+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
    '<ellipse cx="50" cy="96" rx="13" ry="12" fill="#ffffff" opacity=".55"/>'+
    '<circle cx="50" cy="52" r="31" fill="'+c.body+'" stroke="'+CC_OUT+'" stroke-width="3"/>'+
    patch+
    brows+
    '<circle cx="39" cy="54" r="3.5" fill="'+CC_OUT+'"/><circle cx="61" cy="54" r="3.5" fill="'+CC_OUT+'"/>'+
    '<circle cx="40.2" cy="52.8" r="1.1" fill="#fff"/><circle cx="62.2" cy="52.8" r="1.1" fill="#fff"/>'+
    mouth+
    '<ellipse cx="30" cy="64" rx="6.5" ry="4.6" fill="'+c.cheek+'" opacity=".85"/>'+
    '<ellipse cx="70" cy="64" rx="6.5" ry="4.6" fill="'+c.cheek+'" opacity=".85"/></svg>';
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
/* custom storybook icons, one shared outline style */
var CC_S=' stroke="'+CC_OUT+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
var CC_ICONS=[
  /* 사과 */ '<path d="M32 23c-3-4.5-10.5-6.5-15.5-2.5C10 26 11 41 17.5 50.5c3.8 5.6 8.8 7.6 12.7 4.8 1-.7 2.6-.7 3.6 0 3.9 2.8 8.9.8 12.7-4.8C53 41 54 26 47.5 20.5 42.5 16.5 35 18.5 32 23z" fill="#ff6b6b"'+CC_S+'/>'+
    '<path d="M32 21c0-5 2-8.5 6-10.5" fill="none"'+CC_S+'/>'+
    '<path d="M38 10.5c5.5-3.2 11.5-.6 13 .6-1 5.8-6.2 9.6-13 8.6z" fill="#7fb069"'+CC_S+'/>'+
    '<ellipse cx="22.5" cy="34" rx="3.4" ry="6" transform="rotate(-14 22.5 34)" fill="#ffffff" opacity=".55"/>',
  /* 딸기 */ '<path d="M32 57C20.5 47 14.5 37 16.5 27.5 18 20.5 25 18 32 18s14 2.5 15.5 9.5C49.5 37 43.5 47 32 57z" fill="#ff5d73"'+CC_S+'/>'+
    '<path d="M17 21c4.5 2 8 .8 10-3.4 1 4 3 6 5 6s4-2 5-6c2 4.2 5.5 5.4 10 3.4-1.2 6-6.5 9-15 9s-13.8-3-15-9z" fill="#6ab04c"'+CC_S+'/>'+
    '<g fill="#ffe3ec"><ellipse cx="24" cy="34" rx="1.8" ry="2.6"/><ellipse cx="32" cy="31" rx="1.8" ry="2.6"/><ellipse cx="40" cy="34" rx="1.8" ry="2.6"/><ellipse cx="27" cy="43" rx="1.8" ry="2.6"/><ellipse cx="37" cy="43" rx="1.8" ry="2.6"/><ellipse cx="32" cy="50" rx="1.8" ry="2.6"/></g>',
  /* 포도 */ '<path d="M32 16c1-4 4-6.5 8-7.5" fill="none"'+CC_S+'/>'+
    '<path d="M33 15c-6-4.5-13-2.5-14.5-1.5C20 19.5 26 22 32 20z" fill="#7fb069"'+CC_S+'/>'+
    '<g fill="#9b7ede"'+CC_S+'><circle cx="21" cy="27" r="8.5"/><circle cx="43" cy="27" r="8.5"/><circle cx="32" cy="24" r="8.5"/><circle cx="26" cy="39" r="8.5"/><circle cx="38" cy="39" r="8.5"/><circle cx="32" cy="51" r="8.5"/></g>'+
    '<g fill="#ffffff" opacity=".5"><circle cx="29" cy="21" r="2.4"/><circle cx="23" cy="36" r="2.2"/><circle cx="29" cy="48" r="2.2"/></g>',
  /* 바나나 */ '<path d="M13 13c1.5 21 14 34 35 38.5 4.2.9 7.5-2.2 6.2-6.2C39 41.5 26.5 30.5 22 13.5c-1.2-4.5-9.4-5-9-.5z" fill="#ffd93d"'+CC_S+'/>'+
    '<path d="M20 19c3 14.5 12.5 23.5 27 27.5" fill="none" stroke="#e0a800" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M14 9.5l3.5 4.5" fill="none"'+CC_S+'/>',
  /* 당근 */ '<path d="M25 25c7.5-2.4 15.5 1.8 14.6 8-.9 8.4-9 18.6-17.2 24.6-2.2 1.6-5.2.1-4.7-2.6C20 45.4 21.4 33 25 25z" fill="#ff9f43"'+CC_S+'/>'+
    '<path d="M27 24c-2-6-6.5-9.5-12-10.5 1 5.5 4.5 10 10 11.5M30 23c0-6.5 3-11.5 8-14.5 1.8 5.5.2 11.5-4.5 15M28.5 23.5c-4.5-4.5-10.5-5.5-16-3.5 3 4.8 8.5 7.3 14.5 6" fill="#6ab04c"'+CC_S+'/>'+
    '<path d="M26 36l7 1.5M23.5 45l6 1.2" fill="none" stroke="#d97a1f" stroke-width="3" stroke-linecap="round"/>',
  /* 버섯 */ '<path d="M24 38h16l2.2 12.5c.6 4.2-3.2 7.5-10.2 7.5s-10.8-3.3-10.2-7.5z" fill="#fff3e0"'+CC_S+'/>'+
    '<path d="M9 35c0-12.5 10.3-21 23-21s23 8.5 23 21c0 3.2-3.2 5.2-7.5 5.2h-31C12.2 40.2 9 38.2 9 35z" fill="#ff6b6b"'+CC_S+'/>'+
    '<g fill="#ffffff"><circle cx="22" cy="26" r="4.2"/><circle cx="38" cy="20" r="3.4"/><circle cx="45" cy="31" r="3"/><circle cx="31" cy="32" r="2.6"/></g>',
  /* 꽃 */ '<path d="M32 42v14" fill="none" stroke="#5d9c59" stroke-width="3.5" stroke-linecap="round"/>'+
    '<path d="M32 50c-6 .5-10.5-2.5-12-8 5.5-1 10.5 1.5 12 8z" fill="#7fb069"'+CC_S+'/>'+
    '<g fill="#ffb3c1"'+CC_S+'><circle cx="32" cy="14" r="9"/><circle cx="45" cy="23" r="9"/><circle cx="40" cy="37" r="9"/><circle cx="24" cy="37" r="9"/><circle cx="19" cy="23" r="9"/></g>'+
    '<circle cx="32" cy="26" r="8" fill="#ffd93d"'+CC_S+'/>'+
    '<g fill="#e0a800"><circle cx="29" cy="24" r="1.4"/><circle cx="35" cy="24" r="1.4"/><circle cx="32" cy="29" r="1.4"/></g>',
  /* 나비 */ '<ellipse cx="19" cy="24" rx="13" ry="10" transform="rotate(-28 19 24)" fill="#ffb3c1"'+CC_S+'/>'+
    '<ellipse cx="45" cy="24" rx="13" ry="10" transform="rotate(28 45 24)" fill="#ffb3c1"'+CC_S+'/>'+
    '<ellipse cx="21" cy="42" rx="11" ry="8.5" transform="rotate(24 21 42)" fill="#c3a6e8"'+CC_S+'/>'+
    '<ellipse cx="43" cy="42" rx="11" ry="8.5" transform="rotate(-24 43 42)" fill="#c3a6e8"'+CC_S+'/>'+
    '<g fill="#ffffff" opacity=".75"><circle cx="18" cy="22" r="3.4"/><circle cx="46" cy="22" r="3.4"/><circle cx="22" cy="42" r="2.6"/><circle cx="42" cy="42" r="2.6"/></g>'+
    '<ellipse cx="32" cy="34" rx="4.6" ry="15" fill="#8a6a4f"'+CC_S+'/>'+
    '<path d="M29 20c-3-6-8-9-13-9.5M35 20c3-6 8-9 13-9.5" fill="none"'+CC_S+'/>'+
    '<circle cx="15.5" cy="10.5" r="2.6" fill="#ffd93d"'+CC_S+'/><circle cx="48.5" cy="10.5" r="2.6" fill="#ffd93d"'+CC_S+'/>',
  /* 벌 */ '<ellipse cx="23" cy="20" rx="11" ry="7" transform="rotate(-24 23 20)" fill="#ffffff" opacity=".9"'+CC_S+'/>'+
    '<ellipse cx="42" cy="19" rx="11" ry="7" transform="rotate(24 42 19)" fill="#ffffff" opacity=".9"'+CC_S+'/>'+
    '<path d="M48 40l9 3.5-8.5 4z" fill="#8a6a4f"'+CC_S+'/>'+
    '<ellipse cx="31" cy="39" rx="19" ry="15" fill="#ffd93d"'+CC_S+'/>'+
    '<path d="M27 25.5c3 8.5 3 18.5 0 27M38 26.5c2.6 8 2.6 17 0 25" fill="none" stroke="'+CC_OUT+'" stroke-width="5" stroke-linecap="round"/>'+
    '<circle cx="19" cy="36" r="2.8" fill="'+CC_OUT+'"/><path d="M15 43q3.5 3 7 .5" fill="none"'+CC_S+'/>'+
    '<ellipse cx="15" cy="42" rx="3.6" ry="2.6" fill="#ffb3c1"/>',
  /* 달 */ '<path d="M45 7a25 25 0 1 0 12.5 39.5A28.5 28.5 0 0 1 45 7z" fill="#ffd93d"'+CC_S+'/>'+
    '<path d="M47 12l2.2 5 5.3.6-3.9 3.6 1 5.2-4.6-2.7-4.6 2.7 1-5.2-3.9-3.6 5.3-.6z" fill="#ffb3c1"'+CC_S+'/>'+
    '<circle cx="24" cy="30" r="2.6" fill="'+CC_OUT+'"/><path d="M19 38q3.5 3 7 .5" fill="none"'+CC_S+'/>'+
    '<ellipse cx="18" cy="37" rx="3.8" ry="2.7" fill="#ffb3c1"/>',
  /* 별 */ '<path d="M32 7l6.8 15.4 16.7 1.8-12.4 11.3 3.4 16.4L32 43.6 17.5 51.9l3.4-16.4L8.5 24.2l16.7-1.8z" fill="#ffd93d"'+CC_S+'/>'+
    '<circle cx="27" cy="31" r="2.5" fill="'+CC_OUT+'"/><circle cx="37" cy="31" r="2.5" fill="'+CC_OUT+'"/>'+
    '<path d="M28.5 37q3.5 3 7 0" fill="none"'+CC_S+'/>'+
    '<ellipse cx="22" cy="36" rx="3.6" ry="2.5" fill="#ffb3c1"/><ellipse cx="42" cy="36" rx="3.6" ry="2.5" fill="#ffb3c1"/>',
  /* 무지개 */ '<path d="M12 46a20 20 0 0 1 40 0" fill="none" stroke="#ff6b6b" stroke-width="6.5" stroke-linecap="round"/>'+
    '<path d="M18.5 46a13.5 13.5 0 0 1 27 0" fill="none" stroke="#ffb84d" stroke-width="6.5" stroke-linecap="round"/>'+
    '<path d="M25 46a7 7 0 0 1 14 0" fill="none" stroke="#7fb069" stroke-width="6.5" stroke-linecap="round"/>'+
    '<g fill="#ffffff"'+CC_S+'><ellipse cx="13" cy="48" rx="10" ry="7"/><ellipse cx="51" cy="48" rx="10" ry="7"/></g>'+
    '<circle cx="10" cy="47" r="1.7" fill="'+CC_OUT+'"/><circle cx="54" cy="47" r="1.7" fill="'+CC_OUT+'"/>'
];
var CC_ITEMS=['사과','딸기','포도','바나나','당근','버섯','꽃','나비','벌','달','별','무지개'];
function ccIcon(i){ return '<svg viewBox="0 0 64 64" aria-hidden="true">'+CC_ICONS[i]+'</svg>'; }
function ccDeco(kind){
  if(kind===0) return '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#ffb3c1" stroke="'+CC_OUT+'" stroke-width="2"><circle cx="20" cy="10" r="6.5"/><circle cx="29" cy="17" r="6.5"/><circle cx="25.5" cy="27" r="6.5"/><circle cx="14.5" cy="27" r="6.5"/><circle cx="11" cy="17" r="6.5"/></g><circle cx="20" cy="19" r="5" fill="#ffd93d" stroke="'+CC_OUT+'" stroke-width="2"/></svg>';
  if(kind===1) return '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#5d9c59" stroke-width="3" stroke-linecap="round"><path d="M20 36C20 26 18 16 12 8"/><path d="M20 36c0-11 1-20 2-28"/><path d="M20 36c1-10 4-19 10-26"/></g></svg>';
  if(kind===2) return '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#8fce82" stroke="'+CC_OUT+'" stroke-width="2"><circle cx="14" cy="15" r="7"/><circle cx="26" cy="15" r="7"/><circle cx="20" cy="25" r="7"/></g><path d="M20 30q1 5-3 8" fill="none" stroke="#5d9c59" stroke-width="3" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 32C8 16 20 7 34 7c0 15-9 26-24 26z" fill="#a9dc9f" stroke="'+CC_OUT+'" stroke-width="2" stroke-linejoin="round"/><path d="M11 30C17 21 24 14 32 9" fill="none" stroke="#5d9c59" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
var ccGameId=0, cc=null, ccMyChar=0;
var CC_RIMS=[['#ffb3c1','#e56b9c'],['#a9dc9f','#6fae5f'],['#ffd93d','#d9a91f'],['#a8d8f0','#6aa8cc']];
function ccReduced(){ return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

(function buildCcSetup(){
  var art=$('ccSetupArt');
  art.innerHTML=
    '<span class="deco" style="right:5%;top:6%;width:52px">'+ccIcon(11)+'</span>'+
    '<span class="deco" style="left:4%;top:10%;width:30px">'+ccDeco(0)+'</span>'+
    '<span class="deco" style="left:47%;top:4%;width:24px">'+ccDeco(0)+'</span>'+
    '<span class="deco" style="right:22%;bottom:6%;width:26px">'+ccDeco(1)+'</span>'+
    '<span class="deco" style="left:30%;bottom:4%;width:24px">'+ccDeco(2)+'</span>'+
    '<span class="fig" style="left:9%">'+ccFigure(1)+'</span>'+
    '<span class="fig" style="left:40%;width:84px;z-index:2">'+ccFigure(0)+'</span>'+
    '<span class="fig" style="right:9%">'+ccFigure(2)+'</span>';
  var box=$('ccCharPick');
  CC_CHARS.forEach(function(c,i){
    var b=document.createElement('button');
    b.type='button'; b.setAttribute('aria-pressed',i===0?'true':'false');
    b.innerHTML=ccFigure(i)+'<span>'+c.name+'</span>';
    b.addEventListener('click',function(){
      ccMyChar=i;
      box.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed','false'); });
      b.setAttribute('aria-pressed','true');
    });
    box.appendChild(b);
  });
})();
wireSeg('ccModeSeg',function(v){
  $('ccDiffField').hidden=v!=='solo';
  $('ccCharField').hidden=v!=='solo';
  $('ccCountLabel').textContent=v==='solo'?'인원 (나 포함)':'인원';
});
wireSeg('ccCountSeg',function(){});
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
  ccGameId++;
  var mode=segVal('ccModeSeg'), count=+segVal('ccCountSeg'), diff=+segVal('ccDiffSeg');
  var order;
  if(mode==='solo'){
    order=[ccMyChar].concat([0,1,2,3].filter(function(i){ return i!==ccMyChar; }));
  }else order=[0,1,2,3];
  var spacing=Math.floor(24/count);
  var players=[];
  for(var i=0;i<count;i++){
    players.push({
      charIdx:order[i], name:CC_CHARS[order[i]].name,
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
    pawn.innerHTML='<div class="fig-wrap">'+ccFigure(p.charIdx)+'</div>'+
      '<span class="rib-badge" id="ccRib'+idx+'"></span>';
    board.appendChild(pawn);
  });
  var center=$('ccCenter'); center.innerHTML='';
  cc.center.forEach(function(item,idx){
    var b=document.createElement('button');
    b.type='button'; b.className='cc-oct'; b.id='ccOct'+idx;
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
    d.innerHTML='<span class="fig">'+ccFigure(p.charIdx)+'</span>'+
      '<span class="who"><span class="nm">'+esc(p.name)+'</span>'+
      '<span class="sub2">'+(p.isAI?'AI':(cc.mode==='solo'?'나':'플레이어'))+' · '+ccRibbonsHtml(p.ribbons)+'</span></span>';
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
    $('ccTarget').innerHTML='<span class="fig">'+ccFigure(cur.charIdx)+'</span>'+
      '<div class="txt"><b>'+esc(cur.name)+'</b>'+(cur.isAI?' (AI)':'')+' 차례'+jumpTxt+'</div>'+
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
  var cur=cc.players[cc.turn];
  cc.busy=true;
  var item=cc.center[idx];
  ccRecord(item,idx);
  var land=ccLanding(cc.turn);
  var target=cc.path[land.pos];
  var btn=$('ccOct'+idx);
  btn.querySelector('.back').innerHTML=ccIcon(item);
  btn.classList.add('up');
  btn.setAttribute('aria-label',CC_ITEMS[item]+' 타일');
  var gid=ccGameId;
  ccRender();
  if(item===target){
    setTimeout(function(){
      if(gid!==ccGameId) return;
      btn.classList.add('good');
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
    '<div class="win-fig">'+ccFigure(cur.charIdx)+'</div>'+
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
function ccGoHub(){ ccGameId++; hideOverlay(); showView('hub'); }
function ccConfirm(title,body,okLabel,onOk){
  var fig=cc&&cc.players[cc.turn]?ccFigure(cc.players[cc.turn].charIdx):ccFigure(0);
  showOverlay('<div class="cc-confirm"><div class="cc-confirm-fig">'+fig+'</div>'+
    '<h3>'+title+'</h3><p>'+body+'</p>'+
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
  var go=function(){ ccGameId++; $('ccGame').hidden=true; $('ccSetup').hidden=false; window.scrollTo(0,0); };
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
