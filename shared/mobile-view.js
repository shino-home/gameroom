/* 모바일 보기 토글: PC에서 화면을 스마트폰 폭(390px)으로 좁혀 본다.
   로비와 게임 화면이 같은 설정을 공유해서, 켜 둔 채 게임을 열어도 유지된다. */
(function(){
  var KEY='bangatgan:mobile-view';
  function read(){
    try{ return localStorage.getItem(KEY)==='1'; }catch(e){ return false; }
  }
  function save(on){
    try{
      if(on) localStorage.setItem(KEY,'1');
      else localStorage.removeItem(KEY);
    }catch(e){ /* 저장이 막힌 환경이면 이번 화면에서만 적용된다 */ }
  }
  /* head에서 바로 실행돼서 넓은 화면이 잠깐 보이는 것을 막는다 */
  if(read()) document.documentElement.classList.add('mobile-view');

  function mount(){
    if(document.querySelector('.mobile-view-btn')) return;
    var btn=document.createElement('button');
    btn.type='button';
    btn.className='mobile-view-btn';
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" '+
      'stroke-linecap="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/>'+
      '<path d="M10.5 18.5h3"/></svg><span></span>';
    function paint(){
      var on=document.documentElement.classList.contains('mobile-view');
      btn.setAttribute('aria-pressed',on?'true':'false');
      btn.querySelector('span').textContent=on?'PC 화면':'모바일';
      btn.title=on?'원래 화면 폭으로 돌아가기':'스마트폰 폭(390px)으로 좁혀 보기';
    }
    btn.addEventListener('click',function(){
      var on=document.documentElement.classList.toggle('mobile-view');
      save(on);
      paint();
      /* 게임 화면 맞춤(viewport.js)이 새 폭으로 다시 계산하게 한다 */
      window.dispatchEvent(new Event('resize'));
    });
    paint();
    /* 로비는 제목 줄 맨 오른쪽, 게임은 뒤로가기 줄 맨 오른쪽에 붙인다 */
    var host=document.querySelector('header.top')||document.querySelector('.backbar');
    if(host) host.appendChild(btn);
    else{
      btn.style.position='fixed';
      btn.style.top='10px';
      btn.style.right='10px';
      btn.style.zIndex='95';
      document.body.appendChild(btn);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount);
  else mount();
})();
