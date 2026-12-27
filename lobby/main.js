function $(id){ return document.getElementById(id); }
var playerFilter='all', genreFilter='all';
function applyFilters(){
  var total=0;
  [['gridPlayable','secPlayable','cntPlayable']].forEach(function(ids){
    var visible=0;
    document.querySelectorAll('#'+ids[0]+' .card').forEach(function(card){
      var min=+card.dataset.min, max=+card.dataset.max, showP=true;
      if(playerFilter==='solo') showP=card.dataset.solo==='1';
      else if(playerFilter==='5plus') showP=max>=5;
      else if(playerFilter!=='all'){ var n=+playerFilter; showP=n>=min&&n<=max; }
      var showG=genreFilter==='all'||(' '+card.dataset.genres+' ').indexOf(' '+genreFilter+' ')>-1;
      var show=showP&&showG;
      card.classList.toggle('hidden',!show);
      if(show) visible++;
    });
    $(ids[1]).classList.toggle('hidden',visible===0);
    $(ids[2]).textContent=visible+'개';
    total+=visible;
  });
  $('empty').classList.toggle('show',total===0);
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


async function loadLobby(){
  const lab=location.search==='?lab';
  if(lab){
    document.querySelector('h2').textContent='방앗간 실험실';
    document.querySelector('.intro').textContent='개발 중인 게임을 먼저 만나보세요.';
    const link=document.querySelector('.lab-link');
    link.href='/';
    link.textContent='← 메인 로비';
  }
  const games=await fetch('/config/games.json').then(r=>r.json());
  const visible=games.filter(g=>g.visible && g.status===(lab?'beta':'active')).sort((a,b)=>a.order-b.order);
  const cards=await Promise.all(visible.map(async g=>{
    const response=await fetch('/games/'+g.id+'/card.html');
    if(!response.ok) throw Error(g.id);
    const template=document.createElement('template');
    template.innerHTML=await response.text();
    const card=template.content.firstElementChild;
    card.dataset.id=g.id;
    card.querySelector('h3').textContent=g.name;
    const url=g.entry+(lab?'?lab':'');
    if(card.tagName==='A') card.href=url;
    else card.onclick=()=>location.assign(url);
    return card;
  }));
  $('gridPlayable').replaceChildren(...cards);
  $('statPlayable').textContent=cards.length;
  $('statSolo').textContent=cards.filter(c=>c.dataset.solo==='1').length;
  applyFilters();
}
loadLobby().catch(e=>{
  console.error(e);
  $('gridPlayable').textContent='게임 목록을 불러오지 못했어요. 새로고침해 주세요.';
});
