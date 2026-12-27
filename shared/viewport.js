(() => {
  const root = document.documentElement;
  const wrap = document.querySelector('.game-wrap');
  const game = document.querySelector('#ngGame,#ccGame,#dvGame,#ytGame');
  if (!wrap || !game) return;

  const history = document.querySelector('#ngLog,#dvLog,#ytLog');
  if (history) {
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

  let frame = 0;
  function fit() {
    frame = 0;
    const playing = !game.hidden && game.getClientRects().length > 0;
    root.classList.toggle('game-playing', playing);
    const button = wrap.querySelector('.game-history-button');
    if (button) button.hidden = !playing;
    wrap.style.zoom = '';
    wrap.style.width = '';
    if (!playing) return;
    const width = root.clientWidth;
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
      if (result.bottom <= height && result.right <= width) break;
      scale *= Math.min(height / result.bottom, width / result.right) * 0.995;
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


