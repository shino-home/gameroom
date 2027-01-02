/* ================= new games framework ================= */
var NG={};               // id -> {name,desc,...,setup:[],rules:[],start:fn,online:{min,max,getOptions,onView}}
var ngSession=null;      /* 온라인 멀티 세션 (게임이 online 설정을 주면 만든다) */
function ngReadOpts(){
  var opts={};
  var panel=$('ngSetupPanel');
  if(panel) panel.querySelectorAll('[data-ngfield]').forEach(function(seg){
    var b=seg.querySelector('[aria-pressed="true"]');
    opts[seg.dataset.ngfield]=b?b.dataset.v:null;
  });
  return opts;
}
function ngOnlineMode(){ return ngReadOpts().mode==='online'; }
function ngSyncOnlineUI(){
  var online=ngOnlineMode();
  var panel=$('ngSetupPanel'); if(!panel) return;
  panel.querySelectorAll('[data-ngfield]').forEach(function(seg){
    var key=seg.dataset.ngfield;
    var field=seg.closest('.field');
    if(!field) return;
    if(key==='diff'||key==='first') field.hidden=online;
    if(key==='count'){
      var label=field.querySelector('span');
      if(label) label.textContent=online?'최대 인원':'인원 (나 포함)';
    }
  });
  var startBtn=$('ngStartBtn');
  if(startBtn) startBtn.hidden=online;
  var room=$('ngRoom');
  if(room) room.hidden=!online;
}
var ngId=null, ngOpts={}, ngGameId=0, ngTimers=[];
var AI_NAMES=['민트','코코','두부','모찌','라떼'];
function ngPlayerNames(count){
  /* 첫 번째가 나: 로비에서 정한 닉네임을 쓴다 (없으면 '나') */
  var mine=(typeof BangProfile!=='undefined')?BangProfile.get().nickname:'나';
  var names=[mine];
  for(var i=1;i<count;i++) names.push(AI_NAMES[i-1]);
  return names;
}
function ngClearTimers(){ ngTimers.forEach(function(t){ clearTimeout(t); }); ngTimers=[]; }
function ngLater(fn,ms){
  var gid=ngGameId;
  var t=setTimeout(function(){ if(gid===ngGameId) fn(); },ms||700);
  ngTimers.push(t); return t;
}
/* 멀티 연동 시 점검: 이름·기록을 넣는 innerHTML 출력부 */
function ngMsg(html){ var m=$('ngMsg'); if(m) m.innerHTML=html; }
function ngLog(html){
  var box=$('ngLog'); if(!box) return;
  var d=document.createElement('div'); d.innerHTML=html;
  box.insertBefore(d,box.firstChild);
  while(box.children.length>7) box.removeChild(box.lastChild);
}
function ngClearLog(){ var b=$('ngLog'); if(b) b.innerHTML=''; }
function ngArea(html){ var a=$('ngArea'); if(a) a.innerHTML=html; }
function ngActions(list){
  var box=$('ngActions'); if(!box) return; box.innerHTML='';
  (list||[]).forEach(function(a){
    var b=document.createElement('button');
    b.type='button'; b.className=a.cls||'';
    b.innerHTML=a.label+(a.sub?'<small>'+a.sub+'</small>':'');
    b.disabled=!!a.disabled;
    b.addEventListener('click',function(){ if(!b.disabled) a.fn(); });
    box.appendChild(b);
  });
}
function ngPlayersHtml(players){
  return '<div class="ng-players">'+players.map(function(p){
    var tag=p.tag||'';
    var mine=(typeof BangProfile!=='undefined')?BangProfile.get().nickname:'나';
    if(p.name==='나'||p.name===mine) tag=tag.replace(/\s*나\s*$/,'').trim();
    return '<div class="ng-pcard'+(p.active?' active':'')+(p.out?' out':'')+'">'+
      '<div class="nm">'+esc(p.name)+(tag?' <span style="color:var(--coral);font-size:11px">'+esc(tag)+'</span>':'')+'</div>'+
      '<div class="main">'+p.main+'</div>'+
      (p.sub?'<div class="sub">'+p.sub+'</div>':'')+'</div>';
  }).join('')+'</div>';
}
function ngRankHtml(rows){
  // rows: [{name,score,unit,sub}] sorted desc
  return '<div class="ng-rank">'+rows.map(function(r){
    var rank=1+rows.filter(function(x){ return x.score>r.score; }).length;
    return '<div class="'+(rank===1?'first':'')+'"><span class="rk">'+rank+'위</span>'+
      '<span>'+esc(r.name)+(r.sub?' <span style="color:var(--sub);font-size:12px">'+esc(r.sub)+'</span>':'')+'</span>'+
      '<span class="sc">'+r.score+(r.unit||'점')+'</span></div>';
  }).join('')+'</div>';
}
function ngResult(title,bodyHtml,againLabel){
  if(window.BangSnd) BangSnd.play('win');
  showOverlay('<h3>'+title+'</h3>'+bodyHtml+
    '<div class="row-btns"><button class="primary" id="ngWinAgain">'+(againLabel||'한 판 더')+'</button>'+
    '<button id="ngWinHub">보드방앗간으로</button></div>');
  var again=$('ngWinAgain'),hub=$('ngWinHub');
  if(again) again.addEventListener('click',function(){ hideOverlay(); ngStartCurrent(); });
  if(hub) hub.addEventListener('click',function(){ if(ngSession&&ngSession.isActive()) ngSession.leave(); ngGameId++; ngClearTimers(); showView('hub'); });
}
function ngOpenGame(id){
  ngId=id;
  document.querySelectorAll('.sd-foot,.vg-foot,.ip-foot,.ce-foot,.om-foot,.cp-foot,.jg-foot,.ch-foot').forEach(function(el){ el.remove(); });
  var _act=$('ngActions');
  if(_act&&$('ngArea')&&$('ngArea').contains(_act)&&$('ngLog')) $('ngLog').before(_act);
  var _msg=$('ngMsg');
  if(_msg&&$('ngArea')&&$('ngArea').contains(_msg)) $('ngGame').insertBefore(_msg,$('ngArea'));
  var g=NG[id]; if(!g||!$('viewNg')||!$('ngTitle')||!$('ngSub')||!$('ngSetupPanel')||!$('ngRulesList')) return;
  $('viewNg').classList.toggle('su-mode',id==='sushi');
  $('viewNg').classList.toggle('mj-mode',id==='sparrow');
  $('viewNg').classList.toggle('gs-mode',id==='gostop');
  $('viewNg').classList.toggle('sd-mode',id==='seotda');
  $('viewNg').classList.toggle('vg-mode',id==='vegas');
  $('viewNg').classList.toggle('ip-mode',id==='indian');
  $('viewNg').classList.toggle('ce-mode',id==='celestia');
  $('viewNg').classList.toggle('om-mode',id==='omok');
  $('viewNg').classList.toggle('cp-mode',id==='coup');
  $('viewNg').classList.toggle('ch-mode',id==='chess');
  $('viewNg').classList.toggle('jg-mode',id==='janggi');
  $('ngTitle').textContent=g.name;
  $('ngSub').textContent=g.genreLabel+' · '+g.players;
  // 플레이 방식은 전 게임 통일: 맨 앞에 싱글, 온라인 되는 게임만 멀티 추가
  var setupFields=(g.setup||[]).slice();
  var canOnline=!!(g.online&&typeof BangMulti!=='undefined');
  var modeField=null;
  setupFields=setupFields.map(function(f){
    if(f.key!=='mode') return f;
    modeField={key:'mode',label:'플레이 방식',def:f.def,
      options:canOnline?f.options.concat([['online','멀티']]):f.options};
    return modeField;
  });
  if(!modeField){
    setupFields.unshift({key:'mode',label:'플레이 방식',def:'solo',options:
      canOnline?[['solo','싱글'],['online','멀티']]:[['solo','싱글']]});
  }
  // build setup
  var html=g.setupArt?g.setupArt():'';
  setupFields.forEach(function(f){
    html+='<div class="field"><span>'+f.label+'</span><div class="seg" data-ngfield="'+f.key+'">';
    f.options.forEach(function(o){
      var pressed=String(o[0])===String(f.def)?'true':'false';
      html+='<button type="button" data-v="'+o[0]+'" aria-pressed="'+pressed+'">'+o[1]+
        (o[2]?'<small>'+o[2]+'</small>':'')+'</button>';
    });
    html+='</div>'+(f.hint?'<div class="hint">'+f.hint+'</div>':'')+'</div>';
  });
  html+='<button class="start-btn" id="ngStartBtn">게임 시작</button>';
  if(g.online&&typeof BangMulti!=='undefined') html+='<div id="ngRoom" hidden></div>';
  $('ngSetupPanel').innerHTML=html;
  $('ngSetupPanel').querySelectorAll('[data-ngfield]').forEach(function(seg){
    seg.addEventListener('click',function(e){
      var btn=e.target.closest('button'); if(!btn) return;
      seg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed','false'); });
      btn.setAttribute('aria-pressed','true');
      ngSyncOnlineUI();
      if(ngSession) ngSession.syncSettings();
    });
  });
  var startBtn=$('ngStartBtn'); if(!startBtn) return;
  startBtn.addEventListener('click',function(){
    ngOpts={};
    $('ngSetupPanel').querySelectorAll('[data-ngfield]').forEach(function(seg){
      var b=seg.querySelector('[aria-pressed="true"]');
      ngOpts[seg.dataset.ngfield]=b?b.dataset.v:null;
    });
    ngStartCurrent();
  });
  $('ngRulesList').innerHTML=g.rulesHtml?g.rulesHtml()
    :(g.rules||[]).map(function(r){ return '<li>'+r+'</li>'; }).join('');
  if(g.online&&typeof BangMulti!=='undefined'&&!ngSession){
    ngSession=BangMulti.createSession({
      game:id,title:g.name,min:g.online.min,max:g.online.max,mount:'ngRoom',
      getOptions:function(){
        var opts=ngReadOpts();
        return g.online.getOptions?g.online.getOptions(opts)
          :{totalPlayers:+(opts.count||g.online.max),options:{}};
      },
      onView:function(view){
        ngGameId++; ngClearTimers();
        if($('ngSetup')) $('ngSetup').hidden=true;
        if($('ngGame')) $('ngGame').hidden=false;
        g.online.onView(view);
      },
      onLeave:function(){
        ngGameId++; ngClearTimers(); hideOverlay();
        if($('ngGame')) $('ngGame').hidden=true;
        if($('ngSetup')) $('ngSetup').hidden=false;
        window.scrollTo(0,0);
      }
    });
    window.ngSession=ngSession;
  }
  ngSyncOnlineUI();
  if($('ngSetup')) $('ngSetup').hidden=false; if($('ngGame')) $('ngGame').hidden=true;
  showView('ng');
}
function ngStartCurrent(){
  if(ngSession&&ngSession.isActive()){
    ngSession.rematch();
    return;
  }
  ngGameId++; ngClearTimers(); hideOverlay();
  if($('ngSetup')) $('ngSetup').hidden=true; if($('ngGame')) $('ngGame').hidden=false;
  ngClearLog(); ngActions([]);
  window.scrollTo(0,0);
  NG[ngId].start(ngOpts);
}
var ngRestart=$('ngRestartBtn'),ngToSetup=$('ngToSetupBtn');
if(ngRestart) ngRestart.addEventListener('click',function(){ ngStartCurrent(); });
if(ngToSetup) ngToSetup.addEventListener('click',function(){
  if(ngSession&&ngSession.isActive()) ngSession.leave();
  ngGameId++; ngClearTimers(); hideOverlay();
  if($('ngGame')) $('ngGame').hidden=true; if($('ngSetup')) $('ngSetup').hidden=false; window.scrollTo(0,0);
});
function ngDiffField(){
  return {key:'diff',label:'AI 난이도',def:'1',options:[
    ['0','쉬움','실수가 잦아'],['1','보통','적당히 잘해'],['2','어려움','최적에 가깝게']]};
}
function ngCountField(min,max,def,hint){
  var opts=[];
  for(var i=min;i<=max;i++) opts.push([String(i),i+'명']);
  return {key:'count',label:'인원 (나 포함)',def:String(def),options:opts,hint:hint||''};
}
function ngNoise(diff,scale){
  var s=diff===0?scale:diff===1?scale*0.35:scale*0.08;
  return (Math.random()*2-1)*s;
}


