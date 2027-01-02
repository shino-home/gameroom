(() => {
  const root = document.documentElement;
  const wrap = document.querySelector('.game-wrap');
  const game = document.querySelector('#ngGame,#ccGame,#dvGame,#ytGame');
  if (!wrap || !game) return;

  /* 다시 시작·설정으로 등 메뉴 버튼은 하단 큰 버튼 줄 대신
     상단 구석에 작게 올린다 (모든 게임 공통). 게임이 다시 그릴 때마다
     새로 생긴 버튼으로 교체해 리스너가 끊기지 않게 한다. */
  const topActions = document.createElement('div');
  topActions.className = 'top-actions';
  topActions.hidden = true;
  const backbar = wrap.querySelector('.backbar');
  /* 헤더 한 줄: 보드방앗간(좌)·제목(중앙)·작은 아이콘들(우) */
  const headActions = document.createElement('div');
  headActions.className = 'head-actions';
  if (backbar) { backbar.append(headActions); headActions.append(topActions); }
  const ICONS = {
    restart:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v4h-4"/>',
    setup:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    history:'<path d="M4 6h16M4 12h16M4 18h10"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3A2.6 2.6 0 1 1 12 12.4V14"/><path d="M12 17.2h.01"/>',
    flip:'<path d="M7 4v13M7 4L4 7M7 4l3 3M17 20V7M17 20l3-3M17 20l-3-3"/>',
    sound:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9.5a3.6 3.6 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',
    glyph:'<path d="M5 5h14M12 5v14M7 12h10M8.5 19h7"/>'
  };
  /* 버튼 글자 앞 기호(↻ 등)와 띄어쓰기 차이는 무시하고 종류를 가린다.
     헤더 오른쪽은 소리·다시 시작·설정 아이콘만 올린다. 방법·기보·방향·
     한자 같은 게임별 버튼은 원래 하단 자리에 그대로 둔다. */
  function menuText(btn){
    return (btn.dataset.menuLabel||btn.textContent||'')
      .replace(/^[^가-힣a-zA-Z]+/,'').replace(/\s+/g,' ').trim();
  }
  function iconKind(text){
    if(/^(다시 ?시작|다시)$/.test(text)) return 'restart';
    if(/^(설정으로|설정)$/.test(text)) return 'setup';
    if(/^소리/.test(text)) return 'sound';
    return '';
  }
  function iconify(btn){
    const text=menuText(btn);
    const kind=iconKind(text);
    if(!kind) return;
    btn.dataset.menuLabel=text;
    btn.dataset.iconKind=kind;
    if(!btn.getAttribute('aria-label')) btn.setAttribute('aria-label',text);
    btn.title=text;
    btn.classList.add('head-icon-btn');
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '+
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[kind]+'</svg>';
  }
  /* 소리 버튼도 같은 아이콘 줄로 모은다 (PC 화면·기록 버튼은 게임 헤더에 없음) */
  function gatherHeadButtons(){
    if(!backbar) return;
    backbar.querySelectorAll(':scope > .bang-snd-btn, :scope > .yt-sound-btn').forEach(btn=>{
      headActions.insertBefore(btn, topActions);
    });
    /* 게임 자체 소리 버튼이 있으면 공통 소리 버튼은 숨긴다 */
    const ownSound=topActions.querySelector('[data-icon-kind="sound"]');
    const commonSound=headActions.querySelector(':scope > .bang-snd-btn');
    if(commonSound) commonSound.hidden=!!ownSound;
  }
  if(backbar) new MutationObserver(gatherHeadButtons).observe(backbar,{childList:true});
  /* 긴 제목은 글자를 줄여 한 줄에 맞춘다.
     제목 칸이 내용만큼 넓어지므로, 뒤로가기·아이콘 폭을 뺀
     남은 폭과 제목 실제 폭을 비교해서 줄인다. */
  function fitTitle(){
    const h=backbar&&backbar.querySelector('h2');
    if(!h||!backbar) return;
    h.style.fontSize='';
    const back=backbar.querySelector('.back-btn');
    const avail=backbar.clientWidth
      -(back?back.getBoundingClientRect().width:0)
      -headActions.getBoundingClientRect().width-16;
    let size=parseFloat(getComputedStyle(h).fontSize)||24;
    let guard=0;
    while(h.scrollWidth>avail && size>14 && guard++<30){
      size-=0.5; h.style.fontSize=size+'px';
    }
  }
  const HUB_TEXT = /^(보드방앗간으로|방앗간|나가기)$/;
  const MENU_TEXT = /^(다시 ?시작|다시|설정으로|설정)$/;
  function btnKey(btn) {
    if (btn.id) return 'id:' + btn.id;
    const data = [...btn.attributes]
      .filter(a => a.name.startsWith('data-'))
      .map(a => a.name + '=' + a.value).join('&');
    if (data) return 'data:' + data;
    return 'text:' + menuText(btn).replace(/소리 (켬|끔)/, '소리');
  }
  function relocateTopActions() {
    const containers = game.querySelectorAll('[class*="-foot"], .row-btns');
    containers.forEach(container => {
      /* 게임이 자체 하단 버튼을 따로 그리는 경우 숨겨 둔 기본 줄은 건너뛴다 */
      if (getComputedStyle(container).display === 'none') return;
      const btns = [...container.querySelectorAll(':scope > button')];
      if (!btns.length) return;
      /* 선택지 버튼 줄(계속 맞히기 등)은 건드리지 않는다 */
      if (container.classList.contains('row-btns') &&
          !btns.some(b => MENU_TEXT.test(menuText(b)))) return;
      btns.forEach(btn => {
        const text = menuText(btn);
        if (HUB_TEXT.test(text)) { btn.classList.add('top-dup-hide'); return; }
        /* 소리·다시 시작·설정만 헤더로 올리고 나머지는 하단에 둔다 */
        const kind = iconKind(text);
        if (!kind) return;
        const key = btnKey(btn);
        let old = topActions.querySelector('[data-top-key="' + CSS.escape(key) + '"]');
        /* 같은 종류가 이미 상단에 있으면 중복으로 올리지 않는다 */
        if (!old) {
          old = [...topActions.children].find(b => b.dataset.iconKind === kind);
          if (old) { btn.classList.add('top-dup-hide'); return; }
        }
        btn.dataset.topKey = key;
        iconify(btn);
        if (old && old !== btn) old.replaceWith(btn);
        else if (!old) topActions.append(btn);
      });
      const visible = [...container.querySelectorAll(':scope > button')]
        .some(b => !b.classList.contains('top-dup-hide'));
      container.classList.toggle('top-emptied', !visible);
    });
  }

  let frame = 0;
  function fit() {
    frame = 0;
    const playing = !game.hidden && game.getClientRects().length > 0;
    root.classList.toggle('game-playing', playing);
    if (playing) relocateTopActions();
    gatherHeadButtons();
    topActions.hidden = !playing || !topActions.children.length;
    /* 이전 축소(zoom)가 제목 폭 계산을 왜곡하지 않게 먼저 푼다 */
    wrap.style.zoom = '';
    wrap.style.width = '';
    fitTitle();
    if (!playing) return;
    /* 모바일 보기에서는 좁힌 본문 폭(390px)을 화면 폭으로 본다 */
    const mobileView = root.classList.contains('mobile-view');
    const width = mobileView ? document.body.clientWidth : root.clientWidth;
    const bodyLeft = mobileView ? document.body.getBoundingClientRect().left : 0;
    const height = root.clientHeight;
    const bounds = wrap.getBoundingClientRect();
    const contentHeight = Math.max(bounds.height, wrap.scrollHeight);
    const contentWidth = Math.max(bounds.width, wrap.scrollWidth);
    let scale = Math.min(1, height / contentHeight, width / contentWidth);
    // Preserve the measured responsive width while fitting variable content.
    wrap.style.width = bounds.width + 'px';
    wrap.style.zoom = String(Math.floor(scale * 1000) / 1000);
    // Zoom can alter line wrapping. Recheck the final layout.
    for (let i = 0; i < 6; i++) {
      const result = wrap.getBoundingClientRect();
      const right = result.right - bodyLeft;
      if (result.bottom <= height && right <= width) break;
      scale *= Math.min(height / result.bottom, width / right) * 0.995;
      wrap.style.zoom = String(scale);
    }
    window.scrollTo(0, 0);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(fit);
  }
  new MutationObserver(schedule).observe(game, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['hidden', 'class'], characterData: true
  });
  window.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  schedule();
})();


