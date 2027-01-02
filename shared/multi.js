/* ================= 온라인 멀티 공통 (방 만들기·코드 참가·재접속) =================
   서버 심판(wss://gameroom-7n1h.onrender.com/ws)에 붙는 공통 클라이언트.
   게임별 화면은 onView(view)로 받은 서버 상태를 그리기만 하고,
   행동은 session.act({t:...})로 보낸다. 규칙 판정은 전부 서버가 한다. */
var BangMulti = (function () {
  var DEFAULT_WS = 'wss://gameroom-7n1h.onrender.com/ws';

  function wsUrl() {
    try {
      /* 로컬 개발에서만 서버 주소를 바꿀 수 있다. 배포된 페이지에서는
         링크로 닉네임·자리 토큰이 다른 서버로 새지 않게 고정한다. */
      if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
        var q = new URLSearchParams(location.search);
        var override = q.get('ws');
        if (override && /^ws:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/ws$/.test(override)) {
          return override;
        }
      }
    } catch (e) {}
    if (/gameroom-7n1h\.onrender\.com$/.test(location.hostname) ||
        location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
    }
    return DEFAULT_WS;
  }
  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) {}
  }
  function seatToken(game) {
    var key = 'bangatgan:seat:' + game;
    var token = storageGet(key);
    if (!token || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) {
      var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
      token = '';
      var buf = new Uint8Array(24);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(buf);
      else for (var i = 0; i < 24; i++) buf[i] = Math.floor(Math.random() * 256);
      for (var j = 0; j < 24; j++) token += chars[buf[j] % chars.length];
      storageSet(key, token);
    }
    return token;
  }
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createSession(cfg) {
    var game = cfg.game;
    var mount = typeof cfg.mount === 'string' ? document.getElementById(cfg.mount) : cfg.mount;
    var ws = null;
    var active = false;          /* 방에 들어가 있는 상태 */
    var intentionalClose = false;
    var reconnectTimer = null;
    var reconnectDelay = 1500;
    var pendingJoin = null;      /* 연결되면 보낼 create/join */
    var view = null;
    var code = null;
    var statusText = '';
    var leaveArmed = false;

    /* 게임 중 상단 얇은 바 (방 코드·연결 상태·나가기) */
    var bar = document.createElement('div');
    bar.className = 'bm-bar';
    bar.hidden = true;
    var wrap = document.querySelector('.game-wrap');
    var backbar = wrap && wrap.querySelector('.backbar');
    if (backbar && backbar.nextSibling) wrap.insertBefore(bar, backbar.nextSibling);
    else if (wrap) wrap.insertBefore(bar, wrap.firstChild);

    function savedRoom() { return storageGet('bangatgan:room:' + game); }
    function profile() {
      return (typeof BangProfile !== 'undefined')
        ? BangProfile.get() : { id: 'p01', nickname: '나' };
    }
    function toast(msg) {
      if (typeof showToast === 'function') showToast(msg);
      statusText = msg;
      renderPanel();
    }
    function isHost() { return !!(view && view.you === view.host); }

    function renderBar() {
      var inGame = active && view && view.phase !== 'lobby';
      bar.hidden = !inGame;
      if (!inGame) return;
      var connected = view.seats.filter(function (s) { return s.connected; }).length;
      var conn = ws && ws.readyState === WebSocket.OPEN;
      bar.innerHTML =
        '<span class="bm-bar-code">방 <b>' + escHtml(code || '') + '</b></span>' +
        '<span class="bm-bar-meta">' + connected + '/' + view.seats.length + '명 연결' +
        (conn ? '' : ' · 다시 연결 중…') + '</span>' +
        '<button type="button" class="bm-bar-leave' + (leaveArmed ? ' armed' : '') + '">' +
        (leaveArmed ? '정말 나갈까?' : '방 나가기') + '</button>';
      bar.querySelector('.bm-bar-leave').addEventListener('click', function () {
        if (!leaveArmed) {
          leaveArmed = true;
          renderBar();
          setTimeout(function () { leaveArmed = false; renderBar(); }, 3000);
          return;
        }
        leaveArmed = false;
        session.leave();
        if (cfg.onLeave) cfg.onLeave();
      });
    }

    function seatsHtml() {
      if (!view) return '';
      return '<div class="bm-seats">' + view.seats.map(function (s, i) {
        return '<span class="bm-seat' + (s.connected ? '' : ' off') + '">' +
          BangProfile.avatarHtml(s.profileId, 'bm-ava') +
          '<span class="bm-seat-name">' + escHtml(s.name) + '</span>' +
          (i === view.you ? '<span class="bm-tag me">나</span>' : '') +
          (s.isHost ? '<span class="bm-tag host">방장</span>' : '') +
          (s.connected ? '' : '<span class="bm-tag off">끊김</span>') +
          '</span>';
      }).join('') + '</div>';
    }

    function renderPanel() {
      if (!mount) return;
      if (!active) {
        var saved = savedRoom();
        var prefill = '';
        try {
          var q = new URLSearchParams(location.search).get('room');
          if (q && /^[A-Za-z]{4}$/.test(q)) prefill = q.toUpperCase();
        } catch (e) {}
        mount.innerHTML =
          '<div class="bm-panel">' +
          '<div class="bm-title">멀티</div>' +
          '<p class="bm-desc">방을 만들고 코드를 친구에게 알려줘.<br>친구는 코드를 넣고 들어오면 돼.</p>' +
          (saved ? '<button type="button" class="bm-btn bm-rejoin">이전 방 ' + escHtml(saved) +
            '로 다시 들어가기</button>' : '') +
          '<button type="button" class="bm-btn bm-create">방 만들기</button>' +
          '<div class="bm-join-row">' +
          '<input class="bm-code-input" maxlength="4" autocomplete="off" autocapitalize="characters" ' +
          'placeholder="방 코드 4자리" aria-label="방 코드" value="' + escHtml(prefill) + '">' +
          '<button type="button" class="bm-btn bm-join">코드 참가</button>' +
          '</div>' +
          (statusText ? '<p class="bm-status">' + escHtml(statusText) + '</p>' : '') +
          '</div>';
        mount.querySelector('.bm-create').addEventListener('click', function () { session.create(); });
        var joinBtn = mount.querySelector('.bm-join');
        var input = mount.querySelector('.bm-code-input');
        function doJoin() {
          var c = input.value.trim().toUpperCase();
          if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/.test(c)) {
            statusText = '방 코드 영문 4자리를 확인해줘.';
            renderPanel();
            return;
          }
          session.join(c);
        }
        joinBtn.addEventListener('click', doJoin);
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') doJoin(); });
        var rejoin = mount.querySelector('.bm-rejoin');
        if (rejoin) rejoin.addEventListener('click', function () { session.join(saved); });
        return;
      }
      /* 방 안 (로비) */
      var connected = view ? view.seats.filter(function (s) { return s.connected; }).length : 0;
      var canStart = isHost() && connected >= cfg.min;
      mount.innerHTML =
        '<div class="bm-panel">' +
        '<div class="bm-title">방 코드</div>' +
        '<div class="bm-code-row"><span class="bm-code">' + escHtml(code || '····') + '</span>' +
        '<button type="button" class="bm-btn bm-copy">코드 복사</button></div>' +
        '<p class="bm-desc">친구에게 이 코드를 알려줘. ' +
        cfg.min + '명부터 시작할 수 있어. (최대 ' + (view ? view.total : cfg.max) + '명)</p>' +
        seatsHtml() +
        (statusText ? '<p class="bm-status">' + escHtml(statusText) + '</p>' : '') +
        (isHost()
          ? '<button type="button" class="bm-btn bm-start" ' + (canStart ? '' : 'disabled') + '>' +
            (canStart ? '게임 시작 (' + connected + '명)' : '친구를 기다리는 중… (' + connected + '/' + cfg.min + '명)') +
            '</button>'
          : '<p class="bm-wait">방장이 시작하면 바로 들어가.</p>') +
        '<button type="button" class="bm-btn bm-leave">방 나가기</button>' +
        '</div>';
      var copyBtn = mount.querySelector('.bm-copy');
      if (copyBtn) copyBtn.addEventListener('click', function () {
        function done() { copyBtn.textContent = '복사했어'; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code || '').then(done, done);
        } else done();
      });
      var startBtn = mount.querySelector('.bm-start');
      if (startBtn) startBtn.addEventListener('click', function () { session.start(); });
      mount.querySelector('.bm-leave').addEventListener('click', function () {
        session.leave();
        if (cfg.onLeave) cfg.onLeave();
      });
    }

    function send(obj) {
      if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
    }
    function connect(firstMessage) {
      intentionalClose = false;
      pendingJoin = firstMessage;
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        if (ws.readyState === WebSocket.OPEN && pendingJoin) {
          send(pendingJoin);
          pendingJoin = null;
        }
        return;
      }
      statusText = '서버에 연결 중…';
      renderPanel();
      ws = new WebSocket(wsUrl());
      ws.addEventListener('open', function () {
        reconnectDelay = 1500;
        if (pendingJoin) { send(pendingJoin); pendingJoin = null; }
      });
      ws.addEventListener('message', function (ev) {
        var obj;
        try { obj = JSON.parse(ev.data); } catch (e) { return; }
        if (obj.k === 'view') {
          var wasLobby = !view || view.phase === 'lobby';
          view = obj.view;
          code = obj.code;
          active = true;
          statusText = '';
          storageSet('bangatgan:room:' + game, code);
          renderPanel();
          renderBar();
          if (view.phase === 'lobby') {
            if (!wasLobby && cfg.onLobby) cfg.onLobby(view);
          } else if (cfg.onView) {
            cfg.onView(view);
          }
        } else if (obj.k === 'notice') {
          toast(obj.text);
        } else if (obj.k === 'reject') {
          active = false;
          view = null;
          statusText = obj.text;
          renderPanel();
          renderBar();
        } else if (obj.k === 'error' && obj.reason === 'no-room') {
          active = false;
          view = null;
          if (savedRoom() === obj.code) storageSet('bangatgan:room:' + game, null);
          statusText = '그런 방이 없어. 코드를 확인하거나 방을 새로 만들어줘.';
          renderPanel();
          renderBar();
        }
      });
      ws.addEventListener('close', function () {
        if (intentionalClose || !active) return;
        statusText = '연결이 끊겼어. 다시 연결 중…';
        renderPanel();
        renderBar();
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(function () {
          reconnectDelay = Math.min(8000, reconnectDelay * 1.6);
          var p = profile();
          connect({
            k: 'join', game: game, code: code,
            name: p.nickname, profileId: p.id, seatToken: seatToken(game)
          });
        }, reconnectDelay);
      });
      ws.addEventListener('error', function () { /* close에서 재연결 */ });
    }

    var session = {
      create: function () {
        var opts = cfg.getOptions ? cfg.getOptions() : {};
        var p = profile();
        active = true;
        connect({
          k: 'create', game: game,
          totalPlayers: opts.totalPlayers || cfg.max,
          options: opts.options || {},
          name: p.nickname, profileId: p.id, seatToken: seatToken(game)
        });
        renderPanel();
      },
      join: function (joinCode) {
        var p = profile();
        active = true;
        code = joinCode;
        connect({
          k: 'join', game: game, code: joinCode,
          name: p.nickname, profileId: p.id, seatToken: seatToken(game)
        });
        renderPanel();
      },
      start: function () { send({ k: 'start' }); },
      rematch: function () { send({ k: 'act', act: { t: 'rematch' } }); },
      act: function (act) { send({ k: 'act', act: act }); },
      syncSettings: function () {
        if (!active || !isHost() || (view && view.phase === 'playing')) return;
        var opts = cfg.getOptions ? cfg.getOptions() : {};
        send({ k: 'settings', total: opts.totalPlayers || cfg.max, options: opts.options || {} });
      },
      leave: function () {
        intentionalClose = true;
        clearTimeout(reconnectTimer);
        if (ws && ws.readyState === WebSocket.OPEN) {
          try { ws.send(JSON.stringify({ k: 'bye' })); } catch (e) {}
        }
        if (ws) { try { ws.close(); } catch (e) {} }
        ws = null;
        active = false;
        view = null;
        code = null;
        statusText = '';
        storageSet('bangatgan:room:' + game, null);
        renderPanel();
        renderBar();
      },
      isActive: function () { return active; },
      isHost: isHost,
      view: function () { return view; },
      code: function () { return code; },
      renderPanel: renderPanel
    };
    renderPanel();
    return session;
  }

  return { createSession: createSession, wsUrl: wsUrl };
})();
