"use strict";
/*
 * 보드방앗간 온라인 멀티 서버 심판 (뱅 제외 핵심 6종)
 *
 * 다빈치코드 · 요트 다이스 · 초밥왕 · 동숲 차차 · 참새작 · 오목
 *
 * - 서버가 게임 상태를 들고 규칙 판정·차례·숨은 정보를 관리한다.
 * - 각 사람 화면(view)은 그 사람에게만 간다. 남의 손패·숨은 타일·
 *   가운데 타일 그림은 보내지 않는다.
 * - 자리 복귀는 기기 토큰 해시로만 한다. 이름만 같아서는 남의 자리를
 *   가져갈 수 없다.
 * - 개인정보는 받지 않는다. 이름·채팅·게임 상태는 메모리에만 있고
 *   저장·기록하지 않는다. 서버가 재시작되면 방은 사라진다.
 * - 연결이 끊긴 채 45초가 지나면 그 사람 차례를 서버가 대신 둔다.
 *   (일부러 나간 사람은 10초 뒤) 돌아오면 그대로 이어서 한다.
 *
 * 배포: 이 파일과 같은 폴더의 server.js를 gameroom 저장소 server/에
 * 복사하면 된다. 뱅(server/game.js)은 그대로 동작한다.
 */
const crypto = require("crypto");

const GAMES = {
  davinci: { name: "다빈치코드", min: 2, max: 4 },
  yacht:   { name: "요트 다이스", min: 2, max: 4 },
  sushi:   { name: "초밥왕",     min: 2, max: 5 },
  chacha:  { name: "동숲 차차",   min: 2, max: 4 },
  sparrow: { name: "참새작",     min: 2, max: 5 },
  omok:    { name: "오목",       min: 2, max: 2 }
};

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function cleanName(v) {
  const s = String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, 12);
  return s || "플레이어";
}
function cleanProfile(v) {
  return /^p(0[1-9]|1[0-2])$/.test(String(v || "")) ? String(v) : "p01";
}
function tokenHash(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}
function clampInt(v, lo, hi, def) {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
}

/* ================= 다빈치코드 ================= */
const davinci = {
  init(ctx) {
    const count = ctx.seats.length;
    const joker = !!(ctx.options && ctx.options.joker);
    const pool = [];
    ["b", "w"].forEach((c) => {
      for (let n = 0; n <= 11; n++) pool.push({ color: c, num: n, revealed: false });
      if (joker) pool.push({ color: c, num: -1, revealed: false });
    });
    shuffle(pool);
    const deal = count === 4 ? 3 : 4;
    const cmp = (a, b) => a.num !== b.num ? a.num - b.num : (a.color === b.color ? 0 : a.color === "b" ? -1 : 1);
    const players = ctx.seats.map(() => {
      const hand = pool.splice(0, deal);
      const normal = hand.filter((t) => t.num >= 0).sort(cmp);
      const jokers = hand.filter((t) => t.num < 0);
      return { tiles: normal, alive: true, jokers };
    });
    const queue = [];
    players.forEach((p, pi) => p.jokers.forEach((tile) => queue.push({ seat: pi, tile })));
    players.forEach((p) => delete p.jokers);
    const st = {
      joker, pool, players, turn: 0, drawn: null, over: false, winner: -1,
      phase: queue.length ? "joker" : "guess", queue, pendingInsert: null,
      msg: "", log: []
    };
    if (queue.length) {
      st.msg = ctx.seats[queue[0].seat].name + "가 조커 자리를 정하고 있어.";
    } else {
      this.beginTurn(ctx, st, 0);
    }
    ctx.log("게임 시작! " + (joker ? "조커 포함, " : "") + count + "명이서 해.");
    return st;
  },
  tileName(t) { return (t.color === "b" ? "검은 " : "흰 ") + (t.num < 0 ? "조커" : t.num); },
  insertSorted(hand, tile) {
    const cmp = (a, b) => a.num !== b.num ? a.num - b.num : (a.color === b.color ? 0 : a.color === "b" ? -1 : 1);
    for (let i = 0; i < hand.length; i++) {
      if (hand[i].num >= 0 && cmp(tile, hand[i]) < 0) { hand.splice(i, 0, tile); return; }
    }
    hand.push(tile);
  },
  beginTurn(ctx, st, seat) {
    st.turn = seat;
    st.drawn = st.pool.length ? st.pool.pop() : null;
    st.phase = "guess";
    st.msg = ctx.seats[seat].name + " 차례." +
      (st.drawn ? " 타일을 뽑았어." : " 남은 타일이 없어 바로 맞혀야 해.");
  },
  nextTurn(ctx, st) {
    let n = st.turn;
    do { n = (n + 1) % st.players.length; } while (!st.players[n].alive);
    this.beginTurn(ctx, st, n);
  },
  checkEnd(ctx, st) {
    const alive = st.players.map((p, i) => p.alive ? i : -1).filter((i) => i >= 0);
    if (alive.length === 1) {
      st.over = true; st.phase = "over"; st.winner = alive[0];
      st.msg = ctx.seats[alive[0]].name + " 승리! 마지막까지 남았어.";
      ctx.log(ctx.seats[alive[0]].name + " 승리!");
      return true;
    }
    return false;
  },
  reveal(ctx, st, seat, idx) {
    const p = st.players[seat];
    p.tiles[idx].revealed = true;
    if (p.alive && p.tiles.every((t) => t.revealed)) {
      p.alive = false;
      ctx.log(ctx.seats[seat].name + " 탈락! 타일이 전부 공개됐어.");
    }
  },
  insertDrawn(ctx, st, revealed) {
    const tile = st.drawn;
    st.drawn = null;
    if (!tile) { this.nextTurn(ctx, st); return; }
    tile.revealed = revealed;
    if (tile.num < 0) {
      st.phase = "jokerInsert";
      st.pendingInsert = { seat: st.turn, tile };
      st.msg = ctx.seats[st.turn].name + "가 조커 자리를 정하고 있어.";
      return;
    }
    this.insertSorted(st.players[st.turn].tiles, tile);
    const p = st.players[st.turn];
    if (p.alive && p.tiles.every((t) => t.revealed)) {
      p.alive = false;
      ctx.log(ctx.seats[st.turn].name + " 탈락! 타일이 전부 공개됐어.");
    }
    if (!this.checkEnd(ctx, st)) this.nextTurn(ctx, st);
  },
  act(ctx, st, seat, act) {
    if (st.over) return "이미 끝난 판이야.";
    if (act.t === "joker") {
      const slot = clampInt(act.slot, 0, 99, -1);
      if (st.phase === "joker") {
        const item = st.queue[0];
        if (!item || item.seat !== seat) return "지금은 조커 자리를 정할 차례가 아니야.";
        const hand = st.players[seat].tiles;
        if (slot < 0 || slot > hand.length) return "자리를 다시 골라줘.";
        hand.splice(slot, 0, item.tile);
        st.queue.shift();
        if (st.queue.length) st.msg = ctx.seats[st.queue[0].seat].name + "가 조커 자리를 정하고 있어.";
        else this.beginTurn(ctx, st, 0);
        return null;
      }
      if (st.phase === "jokerInsert" && st.pendingInsert && st.pendingInsert.seat === seat) {
        const hand = st.players[seat].tiles;
        if (slot < 0 || slot > hand.length) return "자리를 다시 골라줘.";
        hand.splice(slot, 0, st.pendingInsert.tile);
        st.pendingInsert = null;
        const p = st.players[seat];
        if (p.alive && p.tiles.every((t) => t.revealed)) {
          p.alive = false;
          ctx.log(ctx.seats[seat].name + " 탈락! 타일이 전부 공개됐어.");
        }
        if (!this.checkEnd(ctx, st)) this.nextTurn(ctx, st);
        return null;
      }
      return "지금은 조커 자리를 정할 차례가 아니야.";
    }
    if (seat !== st.turn) return "아직 네 차례가 아니야.";
    if (act.t === "guess") {
      if (st.phase !== "guess") return "지금은 맞힐 수 없어.";
      const p = clampInt(act.p, 0, st.players.length - 1, -1);
      const ti = clampInt(act.tile, 0, 99, -1);
      const num = clampInt(act.num, -1, 11, 99);
      if (p < 0 || p === seat || !st.players[p].alive) return "상대를 다시 골라줘.";
      const tile = st.players[p].tiles[ti];
      if (!tile || tile.revealed) return "숨은 타일을 골라줘.";
      if (num === 99 || (num < 0 && !st.joker)) return "숫자를 다시 골라줘.";
      const pos = ctx.seats[p].name + "의 왼쪽에서 " + (ti + 1) + "번째 " +
        (tile.color === "b" ? "검은" : "흰") + " 타일";
      const guessName = num < 0 ? "조커" : String(num);
      if (tile.num === num) {
        this.reveal(ctx, st, p, ti);
        ctx.log(ctx.seats[seat].name + " → " + pos + "을 " + guessName + "라고 해서 정답! (" + this.tileName(tile) + " 공개)");
        st.msg = "정답! " + pos + "은 " + this.tileName(tile) + "였어.";
        if (!this.checkEnd(ctx, st)) st.phase = "choice";
      } else {
        ctx.log(ctx.seats[seat].name + " → " + pos + "을 " + guessName + "라고 했지만 틀렸어.");
        st.msg = "틀렸어. " + pos + "은 " + guessName + (num < 0 ? "가" : "이") + " 아니야.";
        if (st.drawn) this.insertDrawn(ctx, st, true);
        else st.phase = "revealOwn";
      }
      return null;
    }
    if (act.t === "continue") {
      if (st.phase !== "choice") return "지금은 고를 수 없어.";
      st.phase = "guess";
      st.msg = ctx.seats[seat].name + "가 계속 맞히기로 했어.";
      return null;
    }
    if (act.t === "stop") {
      if (st.phase !== "choice") return "지금은 멈출 수 없어.";
      ctx.log(ctx.seats[seat].name + " 멈춤.");
      st.msg = ctx.seats[seat].name + "가 여기서 멈췄어." + (st.drawn ? " 뽑은 타일을 숨겨서 끼워." : "");
      this.insertDrawn(ctx, st, false);
      return null;
    }
    if (act.t === "reveal") {
      if (st.phase !== "revealOwn") return "지금은 공개할 차례가 아니야.";
      const ti = clampInt(act.tile, 0, 99, -1);
      const tile = st.players[seat].tiles[ti];
      if (!tile || tile.revealed) return "숨은 타일을 골라줘.";
      this.reveal(ctx, st, seat, ti);
      ctx.log(ctx.seats[seat].name + "의 " + this.tileName(tile) + " 공개.");
      st.msg = ctx.seats[seat].name + "가 틀려서 자기 타일 " + this.tileName(tile) + "를 공개했어.";
      if (!this.checkEnd(ctx, st)) this.nextTurn(ctx, st);
      return null;
    }
    return "할 수 없는 행동이야.";
  },
  pending(st) {
    if (st.over) return [];
    if (st.phase === "joker") return st.queue.length ? [st.queue[0].seat] : [];
    if (st.phase === "jokerInsert") return st.pendingInsert ? [st.pendingInsert.seat] : [];
    return [st.turn];
  },
  auto(ctx, st, seat) {
    if (st.phase === "joker" || st.phase === "jokerInsert") {
      const len = st.players[seat].tiles.length;
      return this.act(ctx, st, seat, { t: "joker", slot: Math.floor(Math.random() * (len + 1)) });
    }
    if (st.phase === "choice") return this.act(ctx, st, seat, { t: "stop" });
    if (st.phase === "revealOwn") {
      const idx = st.players[seat].tiles.findIndex((t) => !t.revealed);
      return this.act(ctx, st, seat, { t: "reveal", tile: Math.max(0, idx) });
    }
    const targets = [];
    st.players.forEach((p, pi) => {
      if (pi === seat || !p.alive) return;
      p.tiles.forEach((t, ti) => { if (!t.revealed) targets.push({ p: pi, tile: ti }); });
    });
    if (!targets.length) return null;
    const pick = targets[Math.floor(Math.random() * targets.length)];
    return this.act(ctx, st, seat, { t: "guess", p: pick.p, tile: pick.tile, num: Math.floor(Math.random() * 12) });
  },
  view(ctx, st, seat) {
    return {
      joker: st.joker, turn: st.turn, phase: st.phase, over: st.over, winner: st.winner,
      poolCount: st.pool.length,
      drawn: seat === st.turn ? st.drawn : null,
      pendingTile: (st.phase === "joker" && st.queue[0] && st.queue[0].seat === seat)
        ? st.queue[0].tile
        : (st.phase === "jokerInsert" && st.pendingInsert && st.pendingInsert.seat === seat)
          ? st.pendingInsert.tile : null,
      players: st.players.map((p, i) => ({
        name: ctx.seats[i].name, profileId: ctx.seats[i].profileId, alive: p.alive,
        tiles: p.tiles.map((t) => (i === seat || t.revealed || st.over)
          ? { color: t.color, num: t.num, revealed: t.revealed }
          : { color: t.color, num: null, revealed: false })
      }))
    };
  }
};

/* ================= 요트 다이스 ================= */
const YT_CATS = ["에이스","듀스","트레이","포스","파이브","식스","초이스","포카드",
  "풀하우스","스몰 스트레이트","라지 스트레이트","요트"];
function ytScore(cat, dice) {
  const counts = [0,0,0,0,0,0,0];
  let sum = 0;
  dice.forEach((v) => { counts[v]++; sum += v; });
  if (cat < 6) return counts[cat + 1] * (cat + 1);
  if (cat === 6) return sum;
  let has2 = false, has3 = false, has4 = false, has5 = false;
  for (let i = 1; i <= 6; i++) {
    if (counts[i] === 2) has2 = true;
    if (counts[i] === 3) has3 = true;
    if (counts[i] >= 4) has4 = true;
    if (counts[i] === 5) has5 = true;
  }
  if (cat === 7) return has4 ? sum : 0;
  if (cat === 8) return (has3 && has2) || has5 ? sum : 0;
  if (cat === 9) return (counts[1] && counts[2] && counts[3] && counts[4] && counts[5]) ? 15 : 0;
  if (cat === 10) return (counts[2] && counts[3] && counts[4] && counts[5] && counts[6]) ? 30 : 0;
  if (cat === 11) return has5 ? 50 : 0;
  return 0;
}
function ytTotal(scores) {
  let upper = 0, total = 0;
  scores.forEach((s, i) => { if (s !== null) { total += s; if (i < 6) upper += s; } });
  return total + (upper >= 63 ? 35 : 0);
}
const yacht = {
  init(ctx) {
    const st = {
      players: ctx.seats.map(() => ({ scores: new Array(12).fill(null) })),
      turn: 0, dice: [0,0,0,0,0], kept: [false,false,false,false,false],
      rollsUsed: 0, over: false, msg: "", log: []
    };
    st.msg = ctx.seats[0].name + " 차례야. 주사위를 굴려봐.";
    ctx.log("게임 시작! 12칸을 다 채우면 끝나.");
    return st;
  },
  act(ctx, st, seat, act) {
    if (st.over) return "이미 끝난 판이야.";
    if (seat !== st.turn) return "아직 네 차례가 아니야.";
    const cur = st.players[seat];
    if (act.t === "roll") {
      if (st.rollsUsed >= 3) return "굴리기는 끝났어. 족보를 골라줘.";
      if (st.rollsUsed > 0 && st.kept.every(Boolean)) return "전부 보관했어. 족보를 골라줘.";
      st.dice = st.dice.map((v, i) => (st.kept[i] && v !== 0) ? v : 1 + Math.floor(Math.random() * 6));
      st.rollsUsed++;
      const yachtRoll = st.dice.every((v) => v === st.dice[0]);
      st.msg = ctx.seats[seat].name + (yachtRoll ? " 요트! 같은 눈 5개가 나왔어." :
        st.rollsUsed < 3 ? "가 굴렸어. 보관할 주사위를 눌러줘." : "가 굴렸어. 기록할 족보를 골라줘.");
      return null;
    }
    if (act.t === "keep") {
      const idx = clampInt(act.idx, 0, 4, -1);
      if (idx < 0 || st.rollsUsed === 0 || st.rollsUsed >= 3) return "지금은 보관할 수 없어.";
      st.kept[idx] = !st.kept[idx];
      return null;
    }
    if (act.t === "score") {
      const cat = clampInt(act.cat, 0, 11, -1);
      if (cat < 0 || st.rollsUsed === 0) return "먼저 주사위를 굴려줘.";
      if (cur.scores[cat] !== null) return "이미 기록한 족보야.";
      const score = ytScore(cat, st.dice);
      const upperBefore = cur.scores.slice(0, 6).reduce((s, v) => s + (v || 0), 0);
      cur.scores[cat] = score;
      const upperAfter = cur.scores.slice(0, 6).reduce((s, v) => s + (v || 0), 0);
      const bonus = upperBefore < 63 && upperAfter >= 63;
      ctx.log(ctx.seats[seat].name + " · " + YT_CATS[cat] + " " + score + "점" + (bonus ? " · 윗단 보너스 +35" : ""));
      const allDone = st.players.every((p) => p.scores.every((s) => s !== null));
      if (allDone) {
        st.over = true;
        const totals = st.players.map((p) => ytTotal(p.scores));
        const top = Math.max.apply(null, totals);
        const winners = totals.map((t, i) => t === top ? ctx.seats[i].name : null).filter(Boolean);
        st.msg = winners.join(", ") + " 승리! 최종 " + top + "점이야.";
        ctx.log("게임 종료! " + winners.join(", ") + " 승리 (" + top + "점)");
        return null;
      }
      st.turn = (st.turn + 1) % st.players.length;
      st.dice = [0,0,0,0,0];
      st.kept = [false,false,false,false,false];
      st.rollsUsed = 0;
      st.msg = (bonus ? "윗단 보너스 +35점! " : "") + ctx.seats[seat].name + " " +
        YT_CATS[cat] + " " + score + "점 기록. " + ctx.seats[st.turn].name + " 차례야.";
      return null;
    }
    return "할 수 없는 행동이야.";
  },
  pending(st) { return st.over ? [] : [st.turn]; },
  auto(ctx, st, seat) {
    if (st.rollsUsed < 3) {
      st.kept = [false,false,false,false,false];
      return this.act(ctx, st, seat, { t: "roll" });
    }
    let best = -1, bestScore = -1;
    st.players[seat].scores.forEach((s, cat) => {
      if (s !== null) return;
      const v = ytScore(cat, st.dice);
      if (v > bestScore) { bestScore = v; best = cat; }
    });
    return this.act(ctx, st, seat, { t: "score", cat: best });
  },
  view(ctx, st) {
    return {
      turn: st.turn, dice: st.dice, kept: st.kept, rollsUsed: st.rollsUsed, over: st.over,
      players: st.players.map((p, i) => ({
        name: ctx.seats[i].name, profileId: ctx.seats[i].profileId, scores: p.scores
      }))
    };
  }
};

/* ================= 초밥왕 ================= */
const SU_NAMES = { tempura:"튀김", sashimi:"사시미", dumpling:"만두", maki1:"김초밥",
  maki2:"김초밥", maki3:"김초밥", egg:"계란초밥", salmon:"연어초밥", squid:"오징어초밥",
  wasabi:"와사비", chopsticks:"젓가락", pudding:"푸딩" };
function suDeck() {
  const d = [];
  const add = (k, n) => { for (let i = 0; i < n; i++) d.push(k); };
  add("tempura",14); add("sashimi",14); add("dumpling",14);
  add("maki1",6); add("maki2",12); add("maki3",8);
  add("salmon",10); add("squid",5); add("egg",5);
  add("pudding",10); add("wasabi",6); add("chopsticks",4);
  return shuffle(d);
}
function suCount(table, k) { return table.filter((c) => c === k).length; }
function suRoundScores(players) {
  const icons = players.map((p) =>
    suCount(p.table,"maki1") + suCount(p.table,"maki2") * 2 + suCount(p.table,"maki3") * 3);
  const sorted = icons.slice().sort((a, b) => b - a);
  const makiPts = players.map((p, i) => {
    if (icons[i] <= 0) return 0;
    if (icons[i] === sorted[0]) return Math.floor(6 / icons.filter((m) => m === sorted[0]).length);
    if (sorted[0] > sorted[1] && icons[i] === sorted[1]) {
      return Math.floor(3 / icons.filter((m) => m === sorted[1]).length);
    }
    return 0;
  });
  const dumplingPts = [0,1,3,6,10,15];
  return players.map((p, i) => {
    const t = p.table;
    let waiting = 0;
    const paired = { egg:0, salmon:0, squid:0 }, plain = { egg:0, salmon:0, squid:0 };
    t.forEach((c) => {
      if (c === "wasabi") waiting++;
      else if (c === "egg" || c === "salmon" || c === "squid") {
        if (waiting > 0) { paired[c]++; waiting--; } else plain[c]++;
      }
    });
    return Math.floor(suCount(t,"tempura") / 2) * 5
      + Math.floor(suCount(t,"sashimi") / 3) * 10
      + dumplingPts[Math.min(suCount(t,"dumpling"), 5)]
      + makiPts[i]
      + plain.egg + paired.egg * 3
      + plain.salmon * 2 + paired.salmon * 6
      + plain.squid * 3 + paired.squid * 9;
  });
}
const sushi = {
  init(ctx) {
    const st = {
      players: ctx.seats.map(() => ({ score: 0, pudding: 0, table: [], hand: [], pick: null })),
      rounds: ctx.options && ctx.options.rounds === 1 ? 1 : 3,
      round: 0, deck: suDeck(), phase: "pick", reveal: null, lastAdded: {},
      history: [], puddingDelta: [], puddingMsg: "", over: false, msg: "", log: []
    };
    this.startRound(ctx, st);
    return st;
  },
  startRound(ctx, st) {
    st.round++;
    st.reveal = null; st.lastAdded = {}; st.phase = "pick";
    const handSize = { 2:10, 3:9, 4:8, 5:7 }[st.players.length];
    st.players.forEach((p) => { p.table = []; p.pick = null; p.hand = st.deck.splice(0, handSize); });
    st.msg = st.round + " / " + st.rounds + "라운드 시작! 카드 1장을 골라.";
    ctx.log(st.round + "라운드 시작 (손패 " + handSize + "장)");
  },
  act(ctx, st, seat, act) {
    const me = st.players[seat];
    if (act.t === "pick") {
      if (st.phase !== "pick") return "지금은 고를 수 없어.";
      const idx = Array.isArray(act.idx) ? act.idx.map((v) => clampInt(v, 0, 99, -1)) : [];
      const chop = !!act.chop;
      const need = chop ? 2 : 1;
      if (idx.length !== need || idx.some((i) => i < 0 || i >= me.hand.length) ||
          new Set(idx).size !== idx.length) return "카드를 다시 골라줘.";
      if (chop && (suCount(me.table, "chopsticks") === 0 || me.hand.length < 2)) {
        return "젓가락을 쓸 수 없어.";
      }
      me.pick = { idx: idx.slice(), chop };
      const waiting = st.players.filter((p) => !p.pick).length;
      st.msg = waiting ? "골랐어. 아직 " + waiting + "명이 고르고 있어." : "다 골랐어. 동시에 공개!";
      if (!waiting) {
        st.reveal = st.players.map((p) => {
          const cards = p.pick.idx.map((i) => p.hand[i]);
          p.pick.idx.slice().sort((a, b) => b - a).forEach((i) => p.hand.splice(i, 1));
          return { cards, chop: p.pick.chop };
        });
        st.players.forEach((p) => { p.pick = null; });
        st.phase = "reveal"; st.lastAdded = {};
        ctx.later(1700, () => this.applyReveal(ctx, st));
      }
      return null;
    }
    if (act.t === "unpick") {
      if (st.phase !== "pick" || !me.pick) return "취소할 선택이 없어.";
      me.pick = null;
      st.msg = ctx.seats[seat].name + "가 다시 고르고 있어.";
      return null;
    }
    if (act.t === "next") {
      if (st.phase !== "settle") return "지금은 넘어갈 수 없어.";
      this.startRound(ctx, st);
      return null;
    }
    return "할 수 없는 행동이야.";
  },
  applyReveal(ctx, st) {
    if (st.phase !== "reveal") return;
    const lines = [];
    st.players.forEach((p, i) => {
      const r = st.reveal[i], added = [];
      r.cards.forEach((c) => {
        if (c === "pudding") { p.pudding++; added.push("pudding"); }
        else { p.table.push(c); added.push(c.indexOf("maki") === 0 ? "maki" : c); }
      });
      if (r.chop) {
        const ci = p.table.indexOf("chopsticks");
        if (ci > -1) { p.table.splice(ci, 1); p.hand.push("chopsticks"); }
      }
      st.lastAdded[i] = added;
      lines.push(ctx.seats[i].name + " " + r.cards.map((c) => SU_NAMES[c]).join(", ") + (r.chop ? " (젓가락)" : ""));
    });
    ctx.log(lines.join(" · "));
    st.reveal = null;
    if (st.players[0].hand.length === 0) { this.endRound(ctx, st); return; }
    const hands = st.players.map((p) => p.hand);
    st.players.forEach((p, i) => { p.hand = hands[(i + 1) % st.players.length]; });
    st.phase = "pick"; st.lastAdded = {};
    st.msg = "새 손패 도착! 남은 손패 " + st.players[0].hand.length + "장 중 1장을 골라.";
    ctx.broadcast();
  },
  endRound(ctx, st) {
    const scores = suRoundScores(st.players);
    st.history.push(scores);
    st.players.forEach((p, i) => { p.score += scores[i]; });
    ctx.log(st.round + "라운드 점수: " +
      st.players.map((p, i) => ctx.seats[i].name + " +" + scores[i]).join(", "));
    if (st.round < st.rounds) {
      st.phase = "settle";
      st.msg = st.round + "라운드 종료. 카드별 정산을 확인해. 푸딩은 그대로 들고 가.";
      ctx.broadcast();
      return;
    }
    const pud = st.players.map((p) => p.pudding);
    const maxP = Math.max.apply(null, pud), minP = Math.min.apply(null, pud);
    const deltas = st.players.map(() => 0);
    let msg;
    if (maxP === minP) {
      msg = "푸딩 개수가 모두 같아서 정산 없음.";
    } else {
      const topN = pud.filter((x) => x === maxP).length;
      const botN = pud.filter((x) => x === minP).length;
      st.players.forEach((p, i) => {
        if (p.pudding === maxP) deltas[i] += Math.floor(6 / topN);
        if (p.pudding === minP && st.players.length > 2) deltas[i] -= Math.floor(6 / botN);
      });
      msg = "푸딩 정산: 최다 " + maxP + "개 +" + Math.floor(6 / topN) + "점" +
        (st.players.length === 2 ? " (2인전은 최하 감점 없음)"
          : ", 최소 " + minP + "개 -" + Math.floor(6 / botN) + "점") + ".";
    }
    st.puddingDelta = deltas; st.puddingMsg = msg;
    st.players.forEach((p, i) => { p.score += deltas[i]; });
    st.over = true; st.phase = "over";
    const top = Math.max.apply(null, st.players.map((p) => p.score));
    const winners = st.players.map((p, i) => p.score === top ? ctx.seats[i].name : null).filter(Boolean);
    st.msg = msg + " " + winners.join(", ") + " 승리!";
    ctx.broadcast();
  },
  pending(st) {
    if (st.phase !== "pick") return [];
    return st.players.map((p, i) => p.pick ? -1 : i).filter((i) => i >= 0);
  },
  auto(ctx, st, seat) {
    return this.act(ctx, st, seat, { t: "pick", idx: [0], chop: false });
  },
  view(ctx, st, seat) {
    return {
      rounds: st.rounds, round: st.round, phase: st.phase, over: st.over,
      reveal: st.reveal, lastAdded: st.lastAdded, history: st.history,
      puddingDelta: st.puddingDelta, puddingMsg: st.puddingMsg,
      players: st.players.map((p, i) => ({
        name: ctx.seats[i].name, profileId: ctx.seats[i].profileId,
        score: p.score, pudding: p.pudding, table: p.table,
        hand: i === seat ? p.hand : null, handCount: p.hand.length,
        picked: !!p.pick, myPick: i === seat ? p.pick : null
      }))
    };
  }
};

/* ================= 동숲 차차 ================= */
const CC_ITEMS = ["사과","오렌지","배","복숭아","체리","나뭇잎","별조각","화석","물고기","나비","벌집","조개"];
const chacha = {
  landing(st, seat) {
    const me = st.players[seat];
    let step = 1;
    const jumped = [];
    while (step < 24) {
      const pos = (me.pos + step) % 24;
      let occ = -1;
      st.players.forEach((p, i) => { if (i !== seat && p.pos === pos) occ = i; });
      if (occ === -1) return { pos, jumped };
      jumped.push(occ); step++;
    }
    return { pos: me.pos, jumped };
  },
  init(ctx) {
    const count = ctx.seats.length;
    const spacing = Math.floor(24 / count);
    const path = [];
    for (let k = 0; k < 12; k++) { path.push(k); path.push(k); }
    shuffle(path);
    const st = {
      players: ctx.seats.map((s, i) => ({ pos: i * spacing, ribbons: 1 })),
      path, center: shuffle([0,1,2,3,4,5,6,7,8,9,10,11]),
      turn: 0, phase: "idle", up: null, over: false, winner: -1, msg: "", log: []
    };
    st.msg = ctx.seats[0].name + "부터 시작해. 가운데 타일을 뒤집어서 앞 칸 그림을 맞혀봐.";
    return st;
  },
  act(ctx, st, seat, act) {
    if (st.over) return "이미 끝난 판이야.";
    if (act.t !== "flip") return "할 수 없는 행동이야.";
    if (seat !== st.turn) return "아직 네 차례가 아니야.";
    if (st.phase !== "idle") return "타일이 뒤집히는 중이야.";
    const idx = clampInt(act.idx, 0, 11, -1);
    if (idx < 0) return "타일을 다시 골라줘.";
    const item = st.center[idx];
    const land = this.landing(st, seat);
    const ok = item === st.path[land.pos];
    st.phase = "flip";
    st.up = { idx, item, ok, seat };
    ctx.later(1400, () => {
      if (st.over) return;
      const cur = st.players[seat];
      st.up = null; st.phase = "idle";
      if (ok) {
        const from = cur.pos;
        cur.pos = land.pos;
        let stole = 0;
        const stoleNames = [];
        land.jumped.forEach((j) => {
          if (st.players[j].ribbons > 0) {
            stole += st.players[j].ribbons;
            stoleNames.push(ctx.seats[j].name);
            st.players[j].ribbons = 0;
          }
        });
        cur.ribbons += stole;
        st.msg = ctx.seats[seat].name + " 정답! " + CC_ITEMS[item] + " 칸으로 폴짝 전진했어." +
          (stole > 0 ? " " + stoleNames.join(", ") + "의 리본 " + stole + "개를 뺏었어!" : "") +
          " 한 번 더 뒤집어.";
        if (from === land.pos) st.msg = ctx.seats[seat].name + " 정답! 한 번 더 뒤집어.";
        if (cur.ribbons >= st.players.length) {
          st.over = true; st.winner = seat;
          st.msg = ctx.seats[seat].name + " 승리! 리본을 전부 모았어.";
          ctx.log(ctx.seats[seat].name + " 승리!");
        }
      } else {
        st.msg = ctx.seats[seat].name + "는 " + CC_ITEMS[item] + " 타일을 뒤집었어. 앞 칸은 " +
          CC_ITEMS[st.path[land.pos]] + "이라서 차례가 넘어가.";
        st.turn = (st.turn + 1) % st.players.length;
      }
      ctx.broadcast();
    });
    return null;
  },
  pending(st) { return st.over || st.phase !== "idle" ? [] : [st.turn]; },
  auto(ctx, st, seat) {
    return this.act(ctx, st, seat, { t: "flip", idx: Math.floor(Math.random() * 12) });
  },
  view(ctx, st) {
    return {
      path: st.path, turn: st.turn, phase: st.phase, up: st.up,
      over: st.over, winner: st.winner,
      players: st.players.map((p, i) => ({
        name: ctx.seats[i].name, profileId: ctx.seats[i].profileId,
        pos: p.pos, ribbons: p.ribbons
      }))
    };
  }
};

/* ================= 참새작 ================= */
const MJ_TYPES = ["1","2","3","4","5","6","7","8","9","발","중"];
function mjSort(hand) {
  hand.sort((a, b) => {
    const d = MJ_TYPES.indexOf(a.t) - MJ_TYPES.indexOf(b.t);
    return d || ((b.red ? 1 : 0) - (a.red ? 1 : 0));
  });
}
function mjIsSeq(tiles) {
  const nums = tiles.map((t) => parseInt(t.t, 10));
  if (nums.some((n) => isNaN(n))) return false;
  nums.sort((a, b) => a - b);
  return nums[1] === nums[0] + 1 && nums[2] === nums[1] + 1;
}
function mjIsTrip(tiles) { return tiles[0].t === tiles[1].t && tiles[1].t === tiles[2].t; }
function mjScoreHand(hand, doraType) {
  let best = null;
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) {
    const set1 = [hand[a], hand[b], hand[c]];
    const set2 = hand.filter((_, i) => i !== a && i !== b && i !== c);
    const s1 = mjIsTrip(set1) ? 2 : mjIsSeq(set1) ? 1 : 0;
    const s2 = mjIsTrip(set2) ? 2 : mjIsSeq(set2) ? 1 : 0;
    if (!s1 || !s2) continue;
    const base = s1 + s2, detail = [];
    detail.push("몸통 " + (s1 === 2 ? "같은 패 3장" : "연속 3장") + " +" + s1);
    detail.push("몸통 " + (s2 === 2 ? "같은 패 3장" : "연속 3장") + " +" + s2);
    const allGreen = hand.every((t) => !t.red && ["2","3","4","6","8","발"].indexOf(t.t) > -1);
    const chinyao = hand.every((t) => ["1","9","발","중"].indexOf(t.t) > -1);
    const superRed = hand.every((t) => t.red);
    let score, det;
    if (superRed) { score = base + 20; det = detail.concat(["슈퍼레드 +20"]); }
    else if (chinyao) { score = base + 15; det = detail.concat(["진요 +15"]); }
    else if (allGreen) { score = base + 10; det = detail.concat(["올그린 +10"]); }
    else {
      score = base; det = detail.slice();
      const reds = hand.filter((t) => t.red).length;
      if (reds) { score += reds; det.push("적패 " + reds + "장 +" + reds); }
      const doras = hand.filter((t) => t.t === doraType).length;
      if (doras) { score += doras; det.push("도라 " + doras + "장 +" + doras); }
      const tanyao = hand.every((t) => ["1","9","발","중"].indexOf(t.t) === -1);
      if (tanyao) { score += 1; det.push("탕야오 +1"); }
      const anchored = (set) => {
        if (mjIsTrip(set)) return ["1","9","발","중"].indexOf(set[0].t) > -1;
        const nums = set.map((t) => t.t).sort().join("");
        return nums === "123" || nums === "789";
      };
      if (anchored(set1) && anchored(set2)) { score += 2; det.push("찬타 +2"); }
    }
    if (!best || score > best.score) best = { score, detail: det };
  }
  return best;
}
function mjTileName(tile) {
  if (tile.t === "발") return "발";
  if (tile.t === "중") return "중(적패)";
  return tile.t + "삭" + (tile.red ? " 적패" : "");
}
const sparrow = {
  init(ctx) {
    const count = ctx.seats.length;
    const st = {
      players: ctx.seats.map(() => ({ points: 40, hand: [], discards: [] })),
      totalHands: ctx.options && ctx.options.rounds === "fast"
        ? Math.max(2, Math.ceil(count / 2)) : count,
      handNo: 0, dealer: Math.floor(Math.random() * count),
      turn: 0, phase: "play", dora: null, wall: [], drawnIdx: -1,
      lastDiscard: null, ron: null, result: null, over: false, msg: "", log: []
    };
    this.startHand(ctx, st);
    return st;
  },
  startHand(ctx, st) {
    st.handNo++;
    st.phase = "play"; st.ron = null; st.result = null; st.lastDiscard = null;
    const wall = [];
    MJ_TYPES.forEach((t) => {
      for (let i = 0; i < 4; i++) wall.push({ t, red: t === "중" || (t !== "발" && i === 0) });
    });
    shuffle(wall);
    st.dora = wall.pop();
    st.players.forEach((p) => { p.hand = wall.splice(0, 5); p.discards = []; mjSort(p.hand); });
    st.wall = wall;
    st.turn = st.dealer;
    ctx.log(st.handNo + "국 시작 · 선은 " + ctx.seats[st.dealer].name + " · 도라 " + mjTileName(st.dora));
    this.beginTurn(ctx, st);
  },
  beginTurn(ctx, st) {
    if (st.over) return;
    if (st.wall.length === 0) { this.endHand(ctx, st, null, "패산이 다 떨어졌어. 이번 국은 무승부야."); return; }
    const p = st.players[st.turn];
    const tile = st.wall.pop();
    p.hand.push(tile); mjSort(p.hand);
    st.drawnIdx = p.hand.indexOf(tile);
    st.phase = "play";
    st.msg = ctx.seats[st.turn].name + " 차례야. 패를 뽑았어.";
  },
  pay(st, from, to, amount, deltas) {
    const pay = Math.min(amount, Math.max(0, st.players[from].points));
    st.players[from].points -= pay;
    st.players[to].points += pay;
    deltas[from] -= pay; deltas[to] += pay;
    return pay;
  },
  winMulti(ctx, st, wins, kind, discarder) {
    const deltas = st.players.map(() => 0);
    const lines = [], winInfos = [];
    wins.forEach((w) => {
      const total = w.score.score + (w.idx === st.dealer ? 2 : 0);
      const detail = w.score.detail.slice();
      if (w.idx === st.dealer) detail.push("선 보너스 +2");
      let got = 0;
      if (kind === "tsumo") {
        const share = Math.ceil(total / (st.players.length - 1));
        st.players.forEach((p, i) => { if (i !== w.idx) got += this.pay(st, i, w.idx, share, deltas); });
        lines.push(ctx.seats[w.idx].name + " 쯔모! " + total + "점 · 받은 점수 " + got + "점");
      } else {
        got = this.pay(st, discarder, w.idx, total, deltas);
        lines.push(ctx.seats[w.idx].name + " 론! " + total + "점 · " +
          ctx.seats[discarder].name + "가 " + got + "점 냈어");
      }
      mjSort(st.players[w.idx].hand);
      winInfos.push({ idx: w.idx, kind, score: w.score.score, total, detail, got,
        hand: st.players[w.idx].hand.slice() });
    });
    st.result = { wins: winInfos, kind, discarder, deltas };
    this.endHand(ctx, st, wins, lines.join(" "));
  },
  endHand(ctx, st, wins, msg) {
    st.phase = "end"; st.ron = null;
    if (!wins) {
      st.result = { wins: [], kind: "draw", discarder: null, deltas: st.players.map(() => 0) };
    }
    st.msg = msg;
    ctx.log(msg);
    ctx.broadcast();
  },
  resolveRon(ctx, st) {
    if (st.phase !== "ron" || !st.ron) return;
    const ron = st.ron;
    st.ron = null;
    const winners = ron.eligible
      .filter((i) => ron.decisions[i] === "ron")
      .map((i) => {
        st.players[i].hand.push(ron.tile);
        return { idx: i, score: ron.scores[i] };
      });
    if (winners.length) { this.winMulti(ctx, st, winners, "ron", ron.from); return; }
    st.turn = (ron.from + 1) % st.players.length;
    this.beginTurn(ctx, st);
    ctx.broadcast();
  },
  act(ctx, st, seat, act) {
    if (act.t === "next") {
      if (st.phase !== "end") return "지금은 넘어갈 수 없어.";
      if (st.handNo >= st.totalHands) {
        st.over = true; st.phase = "over";
        const top = Math.max.apply(null, st.players.map((p) => p.points));
        const winners = st.players.map((p, i) => p.points === top ? ctx.seats[i].name : null).filter(Boolean);
        st.msg = winners.join(", ") + " 승리!";
      } else {
        st.dealer = (st.dealer + 1) % st.players.length;
        this.startHand(ctx, st);
      }
      return null;
    }
    if (st.over || st.phase === "end") return "이미 끝난 국이야.";
    if (act.t === "ron" || act.t === "pass") {
      if (st.phase !== "ron" || !st.ron || st.ron.eligible.indexOf(seat) === -1) {
        return "론 기회가 아니야.";
      }
      if (st.ron.decisions[seat]) return "이미 정했어.";
      st.ron.decisions[seat] = act.t;
      st.msg = "론 선언을 기다리고 있어…";
      if (st.ron.eligible.every((i) => st.ron.decisions[i])) this.resolveRon(ctx, st);
      return null;
    }
    if (seat !== st.turn || st.phase !== "play") return "아직 네 차례가 아니야.";
    const me = st.players[seat];
    if (act.t === "tsumo") {
      const s = mjScoreHand(me.hand, st.dora.t);
      if (!s || s.score < 5) return "아직 오를 수 없어.";
      this.winMulti(ctx, st, [{ idx: seat, score: s }], "tsumo", null);
      return null;
    }
    if (act.t === "discard") {
      const idx = clampInt(act.idx, 0, 99, -1);
      if (idx < 0 || idx >= me.hand.length || me.hand.length !== 6) return "버릴 패를 다시 골라줘.";
      const tile = me.hand.splice(idx, 1)[0];
      me.discards.push(tile);
      mjSort(me.hand);
      st.drawnIdx = -1;
      st.lastDiscard = { player: seat, tile };
      ctx.log(ctx.seats[seat].name + "가 " + mjTileName(tile) + " 버림");
      const eligible = [], scores = {};
      st.players.forEach((q, i) => {
        if (i === seat) return;
        if (q.discards.some((d) => d.t === tile.t)) return;
        const s = mjScoreHand(q.hand.concat([tile]), st.dora.t);
        if (s && s.score >= 5) { eligible.push(i); scores[i] = s; }
      });
      if (eligible.length) {
        st.phase = "ron";
        st.ron = { from: seat, tile, eligible, scores, decisions: {} };
        st.msg = ctx.seats[seat].name + "가 버린 " + mjTileName(tile) + "로 론할 수 있는 사람이 있어!";
        ctx.later(20000, () => this.resolveRon(ctx, st));
      } else {
        st.msg = ctx.seats[seat].name + "가 " + mjTileName(tile) + "를 버렸어.";
        st.phase = "wait";
        ctx.later(550, () => {
          if (st.phase !== "wait") return;
          st.turn = (seat + 1) % st.players.length;
          this.beginTurn(ctx, st);
          ctx.broadcast();
        });
      }
      return null;
    }
    return "할 수 없는 행동이야.";
  },
  pending(st) {
    if (st.over || st.phase === "end" || st.phase === "wait") return [];
    if (st.phase === "ron" && st.ron) {
      return st.ron.eligible.filter((i) => !st.ron.decisions[i]);
    }
    return [st.turn];
  },
  auto(ctx, st, seat) {
    if (st.phase === "ron") return this.act(ctx, st, seat, { t: "pass" });
    const s = mjScoreHand(st.players[seat].hand, st.dora.t);
    if (s && s.score >= 5) return this.act(ctx, st, seat, { t: "tsumo" });
    return this.act(ctx, st, seat, { t: "discard", idx: st.players[seat].hand.length - 1 });
  },
  view(ctx, st, seat) {
    const reveal = st.phase === "end" || st.phase === "over";
    let pendingRon = null;
    if (st.phase === "ron" && st.ron && st.ron.eligible.indexOf(seat) > -1 &&
        !st.ron.decisions[seat]) {
      pendingRon = { score: st.ron.scores[seat], tile: st.ron.tile, from: st.ron.from };
    }
    return {
      totalHands: st.totalHands, handNo: st.handNo, dealer: st.dealer, turn: st.turn,
      phase: st.phase, dora: st.dora, wallCount: st.wall.length,
      drawnIdx: seat === st.turn ? st.drawnIdx : -1,
      lastDiscard: st.lastDiscard, result: st.result, over: st.over, pendingRon,
      players: st.players.map((p, i) => ({
        name: ctx.seats[i].name, profileId: ctx.seats[i].profileId,
        points: p.points, discards: p.discards,
        hand: (i === seat || reveal) ? p.hand : null, handCount: p.hand.length
      }))
    };
  }
};

/* ================= 오목 ================= */
const OM_DIRS = [[1,0],[0,1],[1,1],[1,-1]];
function omWinLine(board, x, y, color) {
  const inside = (a, b) => a >= 0 && a < 15 && b >= 0 && b < 15;
  for (const [dx, dy] of OM_DIRS) {
    const line = [[x, y]];
    let nx = x + dx, ny = y + dy;
    while (inside(nx, ny) && board[ny][nx] === color) { line.push([nx, ny]); nx += dx; ny += dy; }
    nx = x - dx; ny = y - dy;
    while (inside(nx, ny) && board[ny][nx] === color) { line.push([nx, ny]); nx -= dx; ny -= dy; }
    if (line.length >= 5) return line;
  }
  return null;
}
const omok = {
  init(ctx) {
    const board = [];
    for (let y = 0; y < 15; y++) board.push(new Array(15).fill(0));
    return {
      board, turn: 1, history: [], over: false, winner: 0, winLine: null,
      undoReq: 0, undoRejects: 0, undoRejectMove: -1,
      msg: ctx.seats[0].name + "가 흑이야. 먼저 둬.", log: []
    };
  },
  act(ctx, st, seat, act) {
    if (st.over) return "이미 끝난 판이야.";
    const color = seat + 1;
    /* 무르기: 내 차례에 요청, 상대가 물러주기/거절. 같은 수에서 두 번 거절하면 더 못 요청한다 */
    if (act.t === "undo-req") {
      if (st.turn !== color) return "네 차례에만 물러달라고 할 수 있어.";
      if (!st.history.some((h) => h.color === color)) return "아직 물릴 돌이 없어.";
      if (st.undoReq) return "이미 무르기 요청 중이야.";
      if (st.undoRejectMove === st.history.length && st.undoRejects >= 2) {
        return "이 수에선 더 요청할 수 없어.";
      }
      st.undoReq = color;
      st.msg = ctx.seats[seat].name + "가 물러달라고 했어.";
      return null;
    }
    if (act.t === "undo-yes" || act.t === "undo-no") {
      if (!st.undoReq || st.undoReq === color) return "받은 무르기 요청이 없어.";
      const reqSeat = st.undoReq - 1;
      if (act.t === "undo-no") {
        if (st.undoRejectMove !== st.history.length) {
          st.undoRejectMove = st.history.length;
          st.undoRejects = 0;
        }
        st.undoRejects++;
        st.undoReq = 0;
        st.msg = ctx.seats[seat].name + "가 무르기를 거절했어. " +
          ctx.seats[reqSeat].name + " 차례야.";
        return null;
      }
      /* 상대 수와 요청자 수, 두 수를 취소하고 요청자 차례로 돌린다 */
      for (let i = 0; i < 2 && st.history.length; i++) {
        const h = st.history.pop();
        st.board[h.y][h.x] = 0;
      }
      st.turn = st.undoReq;
      st.undoReq = 0;
      st.undoRejects = 0;
      st.undoRejectMove = -1;
      st.msg = ctx.seats[seat].name + "가 물러줬어. " +
        ctx.seats[reqSeat].name + " 차례야.";
      ctx.log(ctx.seats[reqSeat].name + " 무르기");
      return null;
    }
    if (act.t !== "place") return "할 수 없는 행동이야.";
    if (st.turn !== color) return "아직 네 차례가 아니야.";
    const x = clampInt(act.x, 0, 14, -1), y = clampInt(act.y, 0, 14, -1);
    if (x < 0 || y < 0 || st.board[y][x] !== 0) return "빈 칸을 골라줘.";
    st.undoReq = 0;
    st.board[y][x] = color;
    st.history.push({ x, y, color });
    const coord = "ABCDEFGHJKLMNOP"[x] + (15 - y);
    const line = omWinLine(st.board, x, y, color);
    if (line) {
      st.over = true; st.winner = color; st.winLine = line;
      st.msg = ctx.seats[seat].name + " 승리! " + coord + "에 두어 다섯 개를 이었어.";
      ctx.log(ctx.seats[seat].name + " 승리 (" + st.history.length + "수)");
      return null;
    }
    if (st.history.length >= 225) {
      st.over = true; st.winner = 0;
      st.msg = "판이 다 찼어. 무승부야.";
      return null;
    }
    st.turn = 3 - st.turn;
    st.msg = ctx.seats[st.turn - 1].name + " 차례야. (" + coord + "에 뒀어)";
    return null;
  },
  pending(st) { return st.over ? [] : [st.turn - 1]; },
  auto(ctx, st, seat) {
    const empties = [];
    for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
      if (st.board[y][x] !== 0) continue;
      let near = st.history.length === 0;
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < 15 && ny >= 0 && ny < 15 && st.board[ny][nx] !== 0) near = true;
      }
      if (near) empties.push({ x, y });
    }
    const pick = empties[Math.floor(Math.random() * empties.length)] || { x: 7, y: 7 };
    return this.act(ctx, st, seat, { t: "place", x: pick.x, y: pick.y });
  },
  view(ctx, st) {
    return {
      board: st.board, turn: st.turn, history: st.history,
      over: st.over, winner: st.winner, winLine: st.winLine,
      undo: {
        reqBy: st.undoReq || 0,
        rejects: st.undoRejectMove === st.history.length ? st.undoRejects : 0
      },
      players: ctx.seats.map((s) => ({ name: s.name, profileId: s.profileId }))
    };
  }
};

const ENGINES = { davinci, yacht, sushi, chacha, sparrow, omok };

/* ================= 방 (멤버십·재접속·자동 진행) ================= */
const AUTO_AFTER_MS = 45 * 1000;  /* 끊긴 사람 차례를 대신 두기까지 */
const AUTO_LEFT_MS = 10 * 1000;   /* 일부러 나간 사람 */

class MultiRoom {
  constructor(code, gameId, totalPlayers, options) {
    this.code = code;
    this.gameId = gameId;
    this.meta = GAMES[gameId];
    this.engine = ENGINES[gameId];
    this.total = clampInt(totalPlayers, this.meta.min, this.meta.max, this.meta.min);
    this.options = (options && typeof options === "object") ? options : {};
    this.seats = [];            /* {name,profileId,tokenHash,connId,send,connected,left,disconnectedAt} */
    this.members = new Map();   /* connId -> {seat} (뱅 서버 ping 호환) */
    this.phase = "lobby";       /* lobby | playing | over */
    this.state = null;
    this.chatLog = [];
    this.lastActiveAt = Date.now();
    this.generation = 0;
    this.timers = new Set();
    this.autoTimer = setInterval(() => this.autoTick(), 4000);
    if (this.autoTimer.unref) this.autoTimer.unref();
  }

  destroy() {
    this.generation++;
    this.timers.forEach((t) => clearTimeout(t));
    this.timers.clear();
    clearInterval(this.autoTimer);
  }
  connectedHumanCount() { return this.seats.filter((s) => s.connected).length; }
  hostSeat() {
    const i = this.seats.findIndex((s) => s.connected);
    return i === -1 ? 0 : i;
  }
  ctx() {
    const room = this;
    const gen = this.generation;
    return {
      seats: this.seats,
      options: this.options,
      log(text) {
        if (!room.state) { (room.pendingLog = room.pendingLog || []).unshift(String(text)); return; }
        room.state.log.unshift(String(text));
        if (room.state.log.length > 14) room.state.log.pop();
      },
      later(ms, fn) {
        const t = setTimeout(() => {
          room.timers.delete(t);
          if (gen !== room.generation) return;
          fn();
        }, ms);
        if (t.unref) t.unref();
        room.timers.add(t);
      },
      broadcast() { room.broadcast(); }
    };
  }
  buildView(seat) {
    const inGame = this.state && seat < (this.playerCount || 0);
    return {
      game: this.gameId,
      phase: inGame ? this.phase : "lobby",
      you: seat,
      host: this.hostSeat(),
      total: this.total,
      min: this.meta.min,
      max: this.meta.max,
      options: this.options,
      seats: this.seats.map((s, i) => ({
        name: s.name, profileId: s.profileId, connected: s.connected,
        left: !!s.left, isHost: i === this.hostSeat()
      })),
      state: inGame ? this.engine.view(this.ctx(), this.state, seat) : null,
      msg: inGame ? (this.state.msg || "") : "",
      log: inGame ? (this.state.log || []) : [],
      chat: this.chatLog.slice(-30)
    };
  }
  broadcast() {
    this.lastActiveAt = Date.now();
    this.seats.forEach((s, i) => {
      if (s.connected && s.send) {
        s.send({ k: "view", code: this.code, view: this.buildView(i) });
      }
    });
  }
  notice(seat, text) {
    const s = this.seats[seat];
    if (s && s.connected && s.send) s.send({ k: "notice", text });
  }

  hello(connId, sender, name, seatToken, profileId) {
    this.lastActiveAt = Date.now();
    const hash = tokenHash(seatToken);
    let seat = this.seats.findIndex((s) => s.tokenHash === hash);
    if (seat === -1) {
      if (this.phase === "playing") {
        return { reject: "이미 시작된 판이야. 방 코드와 자리를 확인해줘." };
      }
      if (this.seats.length >= this.total) {
        return { reject: "방이 가득 찼어. (" + this.total + "명)" };
      }
      let base = cleanName(name), finalName = base, n = 2;
      while (this.seats.some((s) => s.name === finalName)) {
        finalName = base.slice(0, 10) + " " + (n++);
      }
      this.seats.push({
        name: finalName, profileId: cleanProfile(profileId), tokenHash: hash,
        connId: null, send: null, connected: false, left: false, disconnectedAt: 0
      });
      seat = this.seats.length - 1;
    }
    const s = this.seats[seat];
    if (s.connId && s.connId !== connId) this.members.delete(s.connId);
    s.connId = connId; s.send = sender; s.connected = true;
    s.left = false; s.disconnectedAt = 0;
    if (profileId) s.profileId = cleanProfile(profileId);
    this.members.set(connId, { seat });
    this.broadcast();
    return { seat };
  }

  leave(connId, intentional) {
    const member = this.members.get(connId);
    if (!member) return;
    this.members.delete(connId);
    const seat = member.seat;
    const s = this.seats[seat];
    if (!s || s.connId !== connId) return;
    s.connected = false; s.connId = null; s.send = null;
    s.disconnectedAt = Date.now();
    if (intentional) s.left = true;
    this.lastActiveAt = Date.now();
    if (this.phase === "lobby" && intentional) {
      this.seats.splice(seat, 1);
      this.members.forEach((m) => { if (m.seat > seat) m.seat--; });
    }
    this.broadcast();
  }

  settings(connId, total, options) {
    const member = this.members.get(connId);
    if (!member || member.seat !== this.hostSeat() || this.phase === "playing") return;
    this.total = clampInt(total, Math.max(this.meta.min, this.seats.length), this.meta.max, this.total);
    if (options && typeof options === "object") this.options = options;
    this.broadcast();
  }

  start(connId) {
    const member = this.members.get(connId);
    if (!member) return "방에 먼저 들어가줘.";
    if (member.seat !== this.hostSeat()) return "방장만 시작할 수 있어.";
    const connected = this.seats.filter((s) => s.connected);
    if (connected.length < this.meta.min) {
      return "최소 " + this.meta.min + "명이 모여야 시작할 수 있어. 지금 " + connected.length + "명이야.";
    }
    /* 시작 시점에는 연결된 사람만 판에 앉는다 */
    this.seats = connected;
    this.members.clear();
    this.seats.forEach((s, i) => { if (s.connId) this.members.set(s.connId, { seat: i }); });
    this.generation++;
    this.timers.forEach((t) => clearTimeout(t));
    this.timers.clear();
    this.phase = "playing";
    this.playerCount = this.seats.length;
    this.state = null;
    this.pendingLog = [];
    this.state = this.engine.init(this.ctx());
    if (this.pendingLog.length) {
      this.state.log = this.pendingLog.concat(this.state.log || []).slice(0, 14);
      this.pendingLog = [];
    }
    if (this.state.over) this.phase = "over";
    this.broadcast();
    return null;
  }

  act(connId, act) {
    const member = this.members.get(connId);
    if (!member || !this.state || this.phase === "lobby") return;
    if (!act || typeof act.t !== "string") return;
    if (act.t === "rematch") {
      const err = this.start(connId);
      if (err) this.notice(member.seat, err);
      return;
    }
    if (member.seat >= (this.playerCount || 0)) {
      this.notice(member.seat, "다음 판부터 같이 할 수 있어.");
      return;
    }
    const err = this.engine.act(this.ctx(), this.state, member.seat, act);
    if (err) { this.notice(member.seat, err); return; }
    if (this.state.over) this.phase = "over";
    this.broadcast();
  }

  chat(connId, text) {
    const member = this.members.get(connId);
    if (!member) return;
    const clean = String(text == null ? "" : text).replace(/\s+/g, " ").trim().slice(0, 200);
    if (!clean) return;
    this.chatLog.push({ name: this.seats[member.seat].name, text: clean });
    if (this.chatLog.length > 50) this.chatLog.shift();
    this.broadcast();
  }

  autoTick() {
    if (this.phase !== "playing" || !this.state || this.state.over) return;
    const now = Date.now();
    let pending = [];
    try { pending = this.engine.pending(this.state) || []; } catch (e) { return; }
    let acted = false;
    pending.forEach((seat) => {
      const s = this.seats[seat];
      if (!s || s.connected || !s.disconnectedAt) return;
      const limit = s.left ? AUTO_LEFT_MS : AUTO_AFTER_MS;
      if (now - s.disconnectedAt < limit) return;
      try {
        const err = this.engine.auto(this.ctx(), this.state, seat);
        if (!err) {
          acted = true;
          if (this.state.msg) {
            this.state.msg = s.name + " 연결이 끊겨서 서버가 대신 뒀어. " + this.state.msg;
          }
        }
      } catch (e) { /* 다음 틱에 다시 */ }
    });
    if (acted) {
      if (this.state.over) this.phase = "over";
      this.broadcast();
    }
  }
}

module.exports = { MultiRoom, GAMES, ENGINES };
