function $(id){ return document.getElementById(id); }

/* ---------- 내 프로필 (공통 캐릭터 12종 + 닉네임) ---------- */
function paintProfile(){
  var p=BangProfile.get();
  $('profileImg').src=p.faceImg;
  $('profileName').textContent=p.nickname;
  $('profilePopImg').src=p.faceImg;
  document.querySelectorAll('#profileGrid .profile-opt').forEach(function(b){
    b.setAttribute('aria-pressed',b.dataset.profileId===p.id?'true':'false');
  });
}
(function buildProfilePicker(){
  var grid=$('profileGrid');
  BangProfile.list().forEach(function(item,i){
    var b=document.createElement('button');
    b.type='button';
    b.className='profile-opt';
    b.dataset.profileId=item.id;
    b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-label','프로필 캐릭터 '+(i+1));
    var img=document.createElement('img');
    img.src=item.img; img.alt=''; img.draggable=false; img.loading='lazy';
    b.appendChild(img);
    b.addEventListener('click',function(){
      BangProfile.set({id:item.id});
      paintProfile();
    });
    grid.appendChild(b);
  });
  var overlay=$('profileOverlay'), nick=$('profileNick');
  function openProfile(){
    nick.value=BangProfile.get().savedNickname;
    paintProfile();
    overlay.hidden=false;
    var sel=grid.querySelector('[aria-pressed="true"]');
    if(sel) sel.focus();
  }
  function closeProfile(){
    overlay.hidden=true;
    $('profileBtn').focus();
  }
  $('profileBtn').addEventListener('click',openProfile);
  $('profileClose').addEventListener('click',closeProfile);
  $('profileDone').addEventListener('click',closeProfile);
  overlay.addEventListener('click',function(e){ if(e.target===overlay) closeProfile(); });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!overlay.hidden) closeProfile();
  });
  /* 닉네임은 입력하는 대로 저장되고 맨 위 표시에 바로 반영된다 */
  nick.addEventListener('input',function(){
    BangProfile.set({nickname:nick.value});
    paintProfile();
  });
  nick.addEventListener('keydown',function(e){
    if(e.key==='Enter'){ e.preventDefault(); closeProfile(); }
  });
  paintProfile();
})();

var playerFilter='all', genreFilter='all';
var gameById={}; /* id -> {game, card} */

/* ---------- 최근 플레이 (브라우저에 저장) ---------- */
var RECENT_KEY='bangatgan:recent';
function readRecent(){
  try{
    var v=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');
    return Array.isArray(v)?v.filter(function(x){ return typeof x==='string'; }):[];
  }catch(e){ return []; }
}
function recordRecent(id){
  try{
    var list=readRecent().filter(function(x){ return x!==id; });
    list.unshift(id);
    localStorage.setItem(RECENT_KEY,JSON.stringify(list.slice(0,8)));
  }catch(e){ /* 저장이 막힌 환경이면 그냥 넘어간다 */ }
}
function entryUrl(g){
  return g.entry+(g.status==='beta'&&!/^https?:/.test(g.entry)?'?lab':'');
}
function renderRecent(){
  var ids=readRecent().filter(function(id){ return gameById[id]; }).slice(0,4);
  var sec=$('secRecent'), row=$('recentRow');
  if(!ids.length){ sec.hidden=true; row.replaceChildren(); return; }
  sec.hidden=false;
  row.replaceChildren.apply(row,ids.map(function(id){
    var g=gameById[id].game, url=entryUrl(g);
    var el=document.createElement('a');
    el.className='recent-item';
    el.href=url;
    if(/^https?:/.test(url)){ el.target='_blank'; el.rel='noopener'; }
    var art=gameById[id].card.querySelector('.art').cloneNode(true);
    var rib=art.querySelector('.ribbon');
    if(rib) rib.remove();
    var name=document.createElement('span');
    name.className='recent-name';
    name.textContent=g.name;
    el.append(art,name);
    el.addEventListener('click',function(){ recordRecent(id); });
    return el;
  }));
}

/* ---------- 필터 ---------- */
function applyFilters(){
  var counts={};
  ['gridPlayable','gridLab'].forEach(function(gridId){
    var visible=0;
    document.querySelectorAll('#'+gridId+' .card').forEach(function(card){
      var min=+card.dataset.min, max=+card.dataset.max, showP=true;
      if(playerFilter==='solo') showP=card.dataset.solo==='1';
      else if(playerFilter==='5plus') showP=max>=5;
      else if(playerFilter!=='all'){ var n=+playerFilter; showP=n>=min&&n<=max; }
      var showG=genreFilter==='all'||(' '+card.dataset.genres+' ').indexOf(' '+genreFilter+' ')>-1;
      var show=showP&&showG;
      card.classList.toggle('hidden',!show);
      if(show) visible++;
    });
    counts[gridId]=visible;
  });
  $('labCount').textContent='개발 중인 게임 '+counts.gridLab+'개';
  /* 메인에 맞는 게임이 없고 실험실에만 있으면 실험실을 펼쳐서 보여준다 */
  if(counts.gridPlayable===0&&counts.gridLab>0) setLab(true);
  $('empty').classList.toggle('show',counts.gridPlayable===0&&counts.gridLab===0);
}
function wireChips(id,attr,setter){
  var box=$(id);
  box.addEventListener('click',function(e){
    var chip=e.target.closest('.chip'); if(!chip) return;
    box.querySelectorAll('.chip').forEach(function(c){ c.setAttribute('aria-pressed','false'); });
    chip.setAttribute('aria-pressed','true');
    setter(chip.dataset[attr]); applyFilters();
  });
}
wireChips('playerChips','player',function(v){ playerFilter=v; });
wireChips('genreChips','genre',function(v){ genreFilter=v; });

/* ---------- 실험실 접기/펼치기 ---------- */
var labOpen=false;
function setLab(open){
  labOpen=open;
  $('labBody').hidden=!open;
  $('labToggle').setAttribute('aria-expanded',open?'true':'false');
}
$('labToggle').addEventListener('click',function(){ setLab(!labOpen); });

/* ---------- 목록 불러오기 ---------- */
async function loadLobby(){
  const games=await fetch('/config/games.json').then(r=>r.json());
  /* 보관(archived)·숨김 게임은 계속 숨긴다 */
  const visible=games
    .filter(g=>g.visible&&(g.status==='active'||g.status==='beta'))
    .sort((a,b)=>a.order-b.order);
  const cards=await Promise.all(visible.map(async g=>{
    const response=await fetch('/games/'+g.id+'/card.html');
    if(!response.ok) throw Error(g.id);
    const template=document.createElement('template');
    template.innerHTML=await response.text();
    const card=template.content.firstElementChild;
    card.dataset.id=g.id;
    card.querySelector('h3').textContent=g.name;
    const ribbon=card.querySelector('.ribbon');
    if(ribbon&&card.dataset.solo==='1') ribbon.textContent='혼자 가능';
    const url=entryUrl(g);
    if(card.tagName==='A'){ card.href=url; if(/^https?:/.test(url)){ card.target='_blank'; card.rel='noopener'; } }
    else card.onclick=()=>location.assign(url);
    card.addEventListener('click',()=>recordRecent(g.id));
    gameById[g.id]={game:g,card:card};
    return {game:g,card:card};
  }));
  $('gridPlayable').replaceChildren(...cards.filter(c=>c.game.status==='active').map(c=>c.card));
  $('gridLab').replaceChildren(...cards.filter(c=>c.game.status==='beta').map(c=>c.card));
  renderRecent();
  applyFilters();
  /* 실험실 게임에서 돌아온 경우(?lab) 실험실을 펼친 채로 보여준다 */
  if(location.search==='?lab'){
    setLab(true);
    $('secLab').scrollIntoView();
  }
}
loadLobby().catch(e=>{
  console.error(e);
  $('gridPlayable').textContent='게임 목록을 불러오지 못했어요. 새로고침해 주세요.';
});
/* 게임에서 뒤로 돌아왔을 때 최근 플레이 순서를 새로 맞춘다 */
window.addEventListener('pageshow',function(e){ if(e.persisted) renderRecent(); });
