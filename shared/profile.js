/* ================= 공통 프로필 =================
   내 프로필 캐릭터(12종)와 닉네임을 한곳에서 읽고 쓴다.
   로비에서 고르면 브라우저에 저장되고, 게임은 BangProfile.get()으로
   {id, nickname, img, faceImg}를 받아 내 자리 표시에 쓴다.
   전신(img)은 말처럼 전신이 필요한 곳에, 얼굴(faceImg)은 동그란 칸에 쓴다.
   얼굴 파일은 캐릭터마다 귀 포함 얼굴이 원 안에 여유 있게 들어가도록
   따로 잘라 둔 것이라 화면에서 확대·이동으로 다시 맞추지 않는다.
   나중에 멀티를 붙일 때는 id와 nickname만 서버로 보내면 된다. */
var BangProfile=(function(){
  var KEY='bangatgan:profile';
  var IDS=['p01','p02','p03','p04','p05','p06','p07','p08','p09','p10','p11','p12'];
  var DEFAULT_ID='p01';
  var DEFAULT_NAME='나';
  /* 이 파일 위치를 기준으로 캐릭터 폴더를 찾는다 (로비/게임 어느 깊이에서 불러도 동작) */
  var base=(function(){
    var s=document.currentScript&&document.currentScript.src;
    if(s&&/profile\.js/.test(s)) return s.replace(/profile\.js(?:\?.*)?$/,'characters/');
    return '/shared/characters/';
  })();
  function validId(id){ return IDS.indexOf(id)>-1?id:DEFAULT_ID; }
  function cleanName(v){
    return String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,12);
  }
  function readRaw(){
    try{
      var v=JSON.parse(localStorage.getItem(KEY)||'null');
      if(v&&typeof v==='object') return v;
    }catch(e){ /* 저장이 막힌 환경이면 기본 프로필로 */ }
    return {};
  }
  function imgUrl(id){ return base+validId(id)+'.webp'; }
  function faceImgUrl(id){ return base+'face/'+validId(id)+'.webp'; }
  function get(){
    var raw=readRaw();
    var id=validId(raw.id);
    var saved=cleanName(raw.nickname);
    return {
      id:id,
      nickname:saved||DEFAULT_NAME, /* 화면에 보여줄 이름 */
      savedNickname:saved,          /* 직접 정한 닉네임 (없으면 '') */
      img:imgUrl(id),               /* 전신 */
      faceImg:faceImgUrl(id)        /* 동그란 칸용 얼굴 */
    };
  }
  function set(patch){
    var cur=get();
    var next={
      id:patch&&patch.id!==undefined?validId(patch.id):cur.id,
      nickname:patch&&patch.nickname!==undefined?cleanName(patch.nickname):cur.savedNickname
    };
    try{ localStorage.setItem(KEY,JSON.stringify(next)); }catch(e){ /* 이번 화면에서만 유지 */ }
    var p=get();
    try{ window.dispatchEvent(new CustomEvent('bangprofilechange',{detail:p})); }catch(e){}
    return p;
  }
  /* 내 캐릭터를 뺀 나머지 중에서 무작위로 n개 (AI 말·상대 돌용) */
  function others(n){
    var mine=get().id;
    var pool=IDS.filter(function(id){ return id!==mine; });
    for(var i=pool.length-1;i>0;i--){
      var j=Math.floor(Math.random()*(i+1));
      var t=pool[i]; pool[i]=pool[j]; pool[j]=t;
    }
    return pool.slice(0,n||1);
  }
  function list(){
    return IDS.map(function(id){ return {id:id,img:imgUrl(id),faceImg:faceImgUrl(id)}; });
  }
  /* count명 프로필 배정: [내 것, 겹치지 않는 나머지...] */
  function assign(count){
    return [get().id].concat(others(Math.max(0,count-1)));
  }
  /* 동그란 얼굴 표시. cls에 게임 쪽 크기 클래스를 함께 넘긴다 */
  function avatarHtml(id,cls){
    return '<span class="bp-avatar'+(cls?' '+cls:'')+'">'+
      '<img src="'+faceImgUrl(id)+'" alt="" draggable="false" loading="lazy" decoding="async"></span>';
  }
  /* 전신 표시 (말 등) */
  function figureHtml(id,cls){
    return '<img class="bp-figure'+(cls?' '+cls:'')+'" src="'+imgUrl(id)+
      '" alt="" draggable="false" loading="lazy" decoding="async">';
  }
  return {
    KEY:KEY, IDS:IDS.slice(), DEFAULT_NAME:DEFAULT_NAME,
    get:get, set:set, imgUrl:imgUrl, faceImgUrl:faceImgUrl,
    others:others, list:list,
    assign:assign, avatarHtml:avatarHtml, figureHtml:figureHtml
  };
})();
