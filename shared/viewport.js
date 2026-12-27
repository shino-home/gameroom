(() => {
  const root = document.documentElement;
  const wrap = document.querySelector('.game-wrap');
  const game = document.querySelector('#ngGame,#ccGame,#dvGame,#ytGame');
  if (!wrap || !game) return;

  const history = document.querySelector('#ngLog,#dvLog,#ytLog');
  /* data-no-history가 붙은 게임(초밥왕)은 기록 버튼·기록 화면을 만들지 않는다 */
  if (history && !document.querySelector('[data-no-history]')) {
    const dialog = document.createElement('dialog');
    dialog.className = 'game-history';
    const close = document.createElement('button');
    close.textContent = '닫기';
    const entries = document.createElement('article');
    dialog.append(close, entries);
    document.body.append(dialog);
    close.addEventListener('click', () => dialog.close());
    const button = document.createElement('button');
    button.className = 'game-history-button';
    button.textContent = '기록';
    button.hidden = true;
    wrap.querySelector('.backbar').append(button);
    button.addEventListener('click', () => {
      entries.innerHTML = history.innerHTML || '아직 기록이 없어요.';
      dialog.showModal();
    });
  }

  /* 다시 시작·설정으로 등 메뉴 버튼은 하단 큰 버튼 줄 대신
     상단 구석에 작게 올린다 (모든 게임 공통). 게임이 다시 그릴 때마다
     새로 생긴 버튼으로 교체해 리스너가 끊기지 않게 한다. */
  const topActions = document.createElement('div');
  topActions.className = 'top-actions';
  topActions.hidden = true;
  const backbar = wrap.querySelector('.backbar');
  if (backbar) backbar.after(topActions);
  const HUB_TEXT = /^(보드방앗간으로|방앗간)$/;
  const MENU_TEXT = /^(다시 시작|다시|설정으로|설정)$/;
  function btnKey(btn) {
    if (btn.id) return 'id:' + btn.id;
    const data = [...btn.attributes]
      .filter(a => a.name.startsWith('data-'))
      .map(a => a.name + '=' + a.value).join('&');
    if (data) return 'data:' + data;
    return 'text:' + btn.textContent.trim().replace(/소리 (켬|끔)/, '소리');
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
          !btns.some(b => MENU_TEXT.test(b.textContent.trim()))) return;
      btns.forEach(btn => {
        const text = btn.textContent.trim();
        if (HUB_TEXT.test(text)) { btn.classList.add('top-dup-hide'); return; }
        const key = btnKey(btn);
        let old = topActions.querySelector('[data-top-key="' + CSS.escape(key) + '"]');
        /* 같은 메뉴가 이미 상단에 있으면 중복으로 올리지 않는다 */
        if (!old && MENU_TEXT.test(text)) {
          old = [...topActions.children].find(b => b.textContent.trim() === text);
          if (old) { btn.classList.add('top-dup-hide'); return; }
        }
        btn.dataset.topKey = key;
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
    const button = wrap.querySelector('.game-history-button');
    if (button) button.hidden = !playing;
    if (playing) relocateTopActions();
    topActions.hidden = !playing || !topActions.children.length;
    wrap.style.zoom = '';
    wrap.style.width = '';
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


