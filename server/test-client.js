"use strict";
/* 서버 심판 테스트: 가짜 클라이언트 여러 개로 한 판을 끝까지 돌린다.
 * 1) 방 만들기/코드 입장/이름 중복 거부/없는 방 오류
 * 2) 각자 화면에 자기 손패·역할만 보이는지
 * 3) 방장이 중간에 나가도 권한이 넘어가고 판이 끝까지 도는지
 * 4) 대기실에서 방장이 나가면 다음 사람이 방장이 되고 혼자 시작되는지
 * 5) 같은 기기 토큰으로 재접속하면 자리로 돌아오는지
 * 실행: npm test (서버를 자식 프로세스로 띄운다) */
const { spawn } = require("child_process");
const http = require("http");
const WebSocket = require("ws");

const PORT = Number(process.env.TEST_PORT) || 3457;
const URL = "ws://127.0.0.1:" + PORT + "/ws";
let passed = 0;
function ok(cond, label) {
  if (!cond) throw new Error("실패: " + label);
  passed++;
  console.log("  ok -", label);
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
function fetchHttp(path) {
  return new Promise((resolve, reject) => {
    const req = http.get({ hostname: "127.0.0.1", port: PORT, path }, (res) => {
      let bytes = 0;
      res.on("data", (chunk) => { bytes += chunk.length; });
      res.on("end", () => resolve({ status: res.statusCode, type: res.headers["content-type"], bytes }));
    });
    req.on("error", reject);
  });
}

class Fake {
  static seq = 0;
  constructor(name) {
    this.name = name;
    this.token = "token-" + (++Fake.seq) + "-1234567890";
    this.view = null;
    this.code = null;
    this.notices = [];
    this.rejects = [];
    this.errors = [];
    this.auto = false;
    this.lastSig = "";
    this.actions = 0;
  }
  connect(first) {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(URL);
      this.ws.on("open", () => { this.send(first); resolve(); });
      this.ws.on("error", reject);
      this.ws.on("message", (raw) => {
        const m = JSON.parse(String(raw));
        if (m.k === "view") {
          this.view = m.view; this.code = m.code;
          if (this.auto) this.maybeAct();
        } else if (m.k === "notice") this.notices.push(m.text);
        else if (m.k === "reject") this.rejects.push(m.text);
        else if (m.k === "error") this.errors.push(m.reason);
      });
    });
  }
  send(obj) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(obj)); }
  async waitFor(fn, label, timeoutMs) {
    const end = Date.now() + (timeoutMs || 10000);
    while (Date.now() < end) {
      if (fn(this)) return;
      await sleep(30);
    }
    throw new Error("시간 초과: " + label + " (" + this.name + ")");
  }
  maybeAct() {
    const v = this.view;
    if (!v || v.status !== "playing" || v.meSeat < 0) return;
    const sig = JSON.stringify([v.turnCount, v.current, v.phase, v.pending,
      v.myHand.map(c => c.id), v.decisionSeat, v.waitPrompt && v.waitPrompt.seat,
      v.players.map(p => [p.life, p.handCount, p.connected, p.aiControl])]);
    if (sig === this.lastSig) return;
    this.lastSig = sig;
    const me = v.players[v.meSeat];
    if (!me || !me.alive) return;
    const act = (a) => { this.actions++; this.send({ k: "act", act: a }); };
    /* 기다리기 결정 / 끊긴 사람 AI 맡기기 */
    if (v.waitPrompt && v.waitPrompt.canDecide) {
      act({ type: "waitDecision", choice: "ai" }); return;
    }
    if (v.isHost && v.decisionSeat !== null && v.decisionSeat !== v.meSeat) {
      const dp = v.players[v.decisionSeat];
      if (dp && dp.kind === "human" && !dp.connected && !dp.aiControl && dp.alive) {
        act({ type: "waitDecision", choice: "ai" }); return;
      }
    }
    if (v.decisionSeat !== v.meSeat) return;
    const pd = v.pending;
    if (pd) {
      if (pd.type === "store") {
        act({ type: "storePick", cardId: pd.storeCards.length ? pd.storeCards[0].id : null });
      } else if (pd.type === "drawChoice") {
        if (pd.mode === "jesse") act({ type: "drawChoice", choice: { fromSeat: null } });
        else if (pd.mode === "pedro") act({ type: "drawChoice", choice: { takeDiscard: false } });
        else act({ type: "drawChoice", choice: { kitKeepIds: pd.kitCards.slice(0, 2).map(c => c.id) } });
      } else {
        const kinds = pd.type === "bang" ? ["missed", "bang"]
          : pd.type === "beerSave" ? ["beer"] : ["bang", "missed"];
        const card = v.myHand.find(c => kinds.includes(c.kind) &&
          (pd.type !== "bang" || c.kind === "missed" || me.characterId === "janet") &&
          (pd.type === "bang" || pd.type === "beerSave" || c.kind === "bang" || me.characterId === "janet"));
        act({ type: "respond", cardId: card ? card.id : null });
      }
      return;
    }
    if (v.phase === "discard") {
      const excess = v.myHand.length - me.life;
      act({ type: "discard", cardIds: v.myHand.slice(0, Math.max(0, excess)).map(c => c.id) });
      return;
    }
    if (v.phase !== "play") return;
    if (!v.playable.length) { act({ type: "endTurn" }); return; }
    const pref = ["bang", "duel", "gatling", "indians", "stagecoach", "wellsfargo",
      "store", "saloon", "beer", "panic", "catbalou", "jail"];
    const opt = pref.map(k => v.playable.find(o => o.kind === k)).find(Boolean) || v.playable[0];
    act({ type: "play", cardId: opt.cardId,
      targetSeat: opt.targets.length ? opt.targets[0] : null, targetCardId: null });
  }
}

async function main() {
  const server = spawn(process.execPath, ["server.js"], {
    cwd: __dirname,
    env: Object.assign({}, process.env, {
      PORT: String(PORT), BANG_AI_PACE_MS: "25", BANG_INTRO_MS: "10",
      BANG_TURN_LIMIT_MS: "3000",
    }),
    stdio: ["ignore", "pipe", "pipe"],
  });
  server.stderr.on("data", d => process.stderr.write("[서버] " + d));
  try {
    await sleep(600);

    const gamePage = await fetchHttp("/bang.html");
    ok(gamePage.status === 200 && gamePage.type.startsWith("text/html") && gamePage.bytes > 1000000, "게임 진입 페이지 제공");
    const characterIds = [
      "bart", "blackjack", "janet", "gringo", "jesse", "jourdonnais", "kit", "lucky",
      "paul", "pedro", "rose", "sid", "slab", "suzy", "vulture", "willy",
    ];
    const cardIds = [
      "bang", "missed", "beer", "panic", "catbalou", "stagecoach", "wellsfargo", "store",
      "indians", "gatling", "duel", "saloon", "volcanic", "schofield", "remington", "carabine",
      "winchester", "scope", "mustang", "barrel", "jail", "dynamite", "impact", "heal",
    ];
    const assetPaths = characterIds.map(id => "/assets/characters/" + id + ".png")
      .concat(cardIds.map(id => "/assets/cards/" + id + ".png"), ["/assets/backgrounds/saloon-v2.png"]);
    const assetResults = await Promise.all(assetPaths.map(fetchHttp));
    ok(assetResults.every(r => r.status === 200 && r.type === "image/png" && r.bytes > 1000), "캐릭터·카드·배경 이미지 41개 제공");
    const cssAsset = await fetchHttp("/assets/styles/game.css");
    ok(cssAsset.status === 200 && cssAsset.type.startsWith("text/css") && cssAsset.bytes > 300000, "게임 스타일시트 제공");
    const polishCss = await fetchHttp("/assets/styles/polish.css");
    ok(polishCss.status === 200 && polishCss.type.startsWith("text/css") && polishCss.bytes > 10000, "반응형 리뉴얼 스타일 제공");
    const traversal = await fetchHttp("/assets/%2e%2e/server/server.js");
    ok(traversal.status === 404, "자산 경로 밖 파일 접근 거부");

    console.log("1) 방 만들기·입장");
    const A = new Fake("에이"), B = new Fake("비이"), C = new Fake("씨이");
    await A.connect({ k: "create", name: A.name, seatToken: A.token, totalPlayers: 5, difficulty: "normal" });
    await A.waitFor(f => f.view && f.code, "방 생성 view");
    ok(/^[ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/.test(A.code), "영문 4자리 방 코드 " + A.code);
    ok(A.view.isHost && A.view.status === "lobby", "만든 사람이 방장, 대기실");

    const wrong = new Fake("엑스");
    await wrong.connect({ k: "join", code: "ZZZZ", name: wrong.name, seatToken: wrong.token });
    await wrong.waitFor(f => f.errors.length > 0, "없는 방 오류");
    ok(wrong.errors[0] === "no-room", "없는 방 코드 오류");
    wrong.ws.close();

    await B.connect({ k: "join", code: A.code, name: B.name, seatToken: B.token });
    await B.waitFor(f => f.view && f.view.players.length === 2, "B 입장");
    ok(!B.view.isHost, "B는 방장 아님");

    const dup = new Fake("비이");
    dup.token = "token-other-1234567890";
    await dup.connect({ k: "join", code: A.code, name: "비이", seatToken: dup.token });
    await dup.waitFor(f => f.rejects.length > 0, "이름 중복 거부");
    ok(true, "같은 이름 다른 기기 거부");
    dup.ws.close();

    await C.connect({ k: "join", code: A.code, name: C.name, seatToken: C.token });
    await C.waitFor(f => f.view && f.view.players.length === 3, "C 입장");

    B.send({ k: "settings", total: 7, diff: "hard" });
    await sleep(200);
    ok(A.view.totalPlayers === 5, "방장 아닌 사람 설정 무시");
    A.send({ k: "settings", total: 5, diff: "easy" });
    await B.waitFor(f => f.view.difficulty === "easy", "방장 설정 반영");
    ok(true, "방장 설정 반영");

    B.send({ k: "chat", text: "안녕" });
    await A.waitFor(f => f.view.chat.some(m => m.text === "안녕"), "채팅 전달");
    ok(true, "채팅 전달");

    console.log("2) 시작·화면 분리");
    B.send({ k: "start" });
    await B.waitFor(f => f.notices.length > 0, "방장 아닌 시작 거부");
    ok(true, "방장 아닌 사람 시작 거부");
    A.auto = B.auto = C.auto = true;
    A.send({ k: "start" });
    await A.waitFor(f => f.view.status === "playing" && f.view.players.length === 5, "게임 시작");
    ok(true, "사람 3 + AI 2 = 5명 시작");
    for (const f of [A, B, C]) {
      const v = f.view;
      const hidden = v.players.filter(p => p.seat !== v.meSeat && p.role !== "sheriff" && p.alive);
      ok(hidden.every(p => p.role === null), f.name + " 화면에 남의 역할 안 보임");
      ok(v.myHand.length === v.players[v.meSeat].handCount, f.name + " 자기 손패만 보임");
    }

    console.log("3) 방장 퇴장 후에도 판 계속");
    await sleep(1500);
    const hostName = A.view.players.find(p => p.isHost).name;
    ok(hostName === "에이", "퇴장 전 방장은 에이");
    A.ws.close();  // 방장 연결 끊김
    await B.waitFor(f => f.view.players.some(p => p.isHost && p.name !== "에이"),
      "방장 권한 승계", 8000);
    ok(true, "방장 나가자 권한이 다른 사람에게 넘어감");
    const turnAtLeave = B.view.turnCount;
    await B.waitFor(f => f.view.status === "finished", "판 종료", 240000);
    ok(B.view.turnCount >= turnAtLeave, "방장 없이 판이 끝까지 감 (턴 " + B.view.turnCount + ")");
    ok(!!B.view.winner, "승자 결정: " + B.view.winner);
    B.ws.close(); C.ws.close();

    console.log("4) 대기실 방장 퇴장·혼자 시작·재접속");
    const D = new Fake("디이"), E = new Fake("이이");
    await D.connect({ k: "create", name: D.name, seatToken: D.token, totalPlayers: 5, difficulty: "normal" });
    await D.waitFor(f => f.view && f.code, "두 번째 방 생성");
    await E.connect({ k: "join", code: D.code, name: E.name, seatToken: E.token });
    await E.waitFor(f => f.view && f.view.players.length === 2, "E 입장");
    D.send({ k: "bye" });
    await E.waitFor(f => f.view.players.length === 1 && f.view.isHost, "대기실 방장 승계");
    ok(true, "대기실에서 방장 나가면 다음 사람이 방장");
    E.auto = true;
    E.send({ k: "start" });
    await E.waitFor(f => f.view.status === "playing" && f.view.players.length === 5, "혼자 시작");
    ok(true, "혼자 시작해도 AI가 자리 채움");
    const mySeat = E.view.meSeat;
    E.ws.close();
    await sleep(400);
    const E2 = new Fake("이이");
    E2.token = E.token; E2.auto = true;
    await E2.connect({ k: "join", code: D.code, name: "이이", seatToken: E2.token });
    await E2.waitFor(f => f.view && f.view.status === "playing", "재접속 view");
    ok(E2.view.meSeat === mySeat, "같은 기기 토큰으로 자리 복귀");
    await E2.waitFor(f => f.view.status === "finished", "두 번째 판 종료", 240000);
    ok(true, "재접속 후 판도 끝까지 감");
    E2.ws.close();

    console.log("\n전부 통과: " + passed + "개");
  } finally {
    server.kill();
  }
}
main().catch(e => { console.error(e); process.exit(1); });
