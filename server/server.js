"use strict";
/*
 * 뱅 서버 심판 (Render Web Service용)
 *
 * 서버가 게임 상태를 들고 규칙 판정·AI 차례·60초 타이머를 돌린다.
 * 방 만든 사람이 나가도 판은 계속되고, 시작·설정 권한은 연결돼 있는
 * 다른 사람에게 넘어간다. 친구들은 방 코드(영문 4자리)만으로 들어온다.
 *
 * - 각 사람 화면(view)은 그 사람에게만 간다. 자기 손패·역할만 보인다.
 * - 자리 복귀는 기기 토큰 해시로만 한다. 이름만 같아서는 남의 자리를
 *   가져갈 수 없다.
 * - 개인정보는 받지 않는다. 이름·채팅·게임 상태는 메모리에만 있고
 *   저장·기록하지 않는다. 서버가 재시작되면 방은 사라진다.
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { WebSocketServer, WebSocket } = require("ws");
const { Room } = require("./game");

const PORT = Number(process.env.PORT) || 3000;
const MAX_PAYLOAD = 64 * 1024;        // 행동·채팅 메시지는 작다
const RATE_LIMIT = 600;               // 연결당 10초에 600개
const RATE_WINDOW_MS = 10 * 1000;
const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;  // I, O 제외 (기존과 동일)
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;
const ROOM_IDLE_MS = 2 * 60 * 60 * 1000;  // 2시간 아무도 없으면 방 정리
const MAX_ROOMS = 200;

const rooms = new Map();  // code -> Room

function send(ws, obj) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { /* 닫히는 중 */ }
  }
}
function genCode() {
  for (let t = 0; t < 100; t++) {
    let code = "";
    const buf = crypto.randomBytes(4);
    for (let i = 0; i < 4; i++) code += CODE_LETTERS[buf[i] % CODE_LETTERS.length];
    if (!rooms.has(code)) return code;
  }
  return null;
}

/* ---------- HTTP: 상태 확인 + bang.html + 허용된 UI 자산 ----------
 * Render 주소 하나로 게임 페이지와 서버가 같이 열리면, 친구는 그 주소만
 * 받으면 되고 연결 주소도 같은 도메인이라 설정이 단순해진다.
 * 이미지와 CSS는 지정된 assets 하위 파일만 제공한다. */
const BANG_HTML = path.join(__dirname, "..", "bang.html");
const ASSET_ROOT = path.join(__dirname, "..", "assets");
const httpServer = http.createServer((req, res) => {
  const url = String(req.url || "/").split("?")[0];
  if (url === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("ok");
    return;
  }
  if (url === "/" || url === "/bang.html") {
    fs.readFile(BANG_HTML, (err, data) => {
      if (err) {
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("bang server is running");
        return;
      }
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
      });
      res.end(data);
    });
    return;
  }
  if (url.startsWith("/assets/")) {
    let relative;
    try { relative = decodeURIComponent(url.slice("/assets/".length)); } catch {
      res.writeHead(404); res.end(); return;
    }
    const parts = relative.replace(/\\/g, "/").split("/");
    const isPngAsset = /^(characters|cards|backgrounds)\/[a-z0-9-]+\.png$/i.test(relative);
    const isCssAsset = /^styles\/[a-z0-9-]+\.css$/i.test(relative);
    const validAsset = (isPngAsset || isCssAsset) &&
      parts.every((part) => part && part !== "." && part !== "..");
    if (!validAsset || !["GET", "HEAD"].includes(req.method)) {
      res.writeHead(validAsset ? 405 : 404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(); return;
    }
    const target = path.resolve(ASSET_ROOT, ...parts);
    if (!target.startsWith(ASSET_ROOT + path.sep)) { res.writeHead(404); res.end(); return; }
    fs.readFile(target, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("not found");
        return;
      }
      res.writeHead(200, {
        "Content-Type": isCssAsset ? "text/css; charset=utf-8" : "image/png",
        "Cache-Control": "public, max-age=3600",
      });
      res.end(req.method === "HEAD" ? undefined : data);
    });
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("not found");
});

/* 방 코드 대입 방지: 같은 주소에서 없는 방을 반복해 찌르면 잠시 끊는다 */
const failedJoins = new Map();  // ip -> [시각...]
function joinAttemptAllowed(ip) {
  const now = Date.now();
  const arr = (failedJoins.get(ip) || []).filter((t) => t > now - 60000);
  failedJoins.set(ip, arr);
  return arr.length < 30;
}
function noteFailedJoin(ip) {
  const arr = failedJoins.get(ip) || [];
  arr.push(Date.now());
  failedJoins.set(ip, arr);
  if (failedJoins.size > 1000) {
    const now = Date.now();
    failedJoins.forEach((v, k) => {
      if (!v.length || v[v.length - 1] <= now - 60000) failedJoins.delete(k);
    });
  }
}

/* 오래 비어 있는 방 정리 */
const sweeper = setInterval(() => {
  const now = Date.now();
  for (const [code, room] of [...rooms]) {
    if (room.connectedHumanCount() === 0 && now - room.lastActiveAt > ROOM_IDLE_MS) {
      room.destroy();
      rooms.delete(code);
    }
  }
}, 60000);
sweeper.unref();

const wss = new WebSocketServer({ server: httpServer, path: "/ws", maxPayload: MAX_PAYLOAD });
let connSeq = 0;

wss.on("connection", (ws, req) => {
  const ip = String((req && req.headers && req.headers["x-forwarded-for"]) ||
                    (req && req.socket && req.socket.remoteAddress) || "")
             .split(",")[0].trim();
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });

  const connId = "c" + (++connSeq) + "-" + crypto.randomBytes(4).toString("hex");
  let room = null;
  const stamps = [];

  function rateOk() {
    const now = Date.now();
    while (stamps.length && stamps[0] <= now - RATE_WINDOW_MS) stamps.shift();
    if (stamps.length >= RATE_LIMIT) return false;
    stamps.push(now);
    return true;
  }
  const sender = (obj) => send(ws, obj);

  function enterRoom(targetRoom, obj) {
    if (typeof obj.seatToken !== "string" || !TOKEN_RE.test(obj.seatToken)) {
      send(ws, { k: "reject", text: "연결 정보가 이상해. 새로고침해서 다시 들어와줘." });
      return;
    }
    const res = targetRoom.hello(connId, sender, obj.name, obj.seatToken);
    if (res.reject) {
      send(ws, { k: "reject", text: res.reject });
      return;
    }
    room = targetRoom;
    /* hello 안의 broadcast가 이미 view를 보냈지만, 방 코드를 확실히
       알려주기 위해 한 번 더 보낸다 (클라이언트는 같은 화면을 다시 그린다) */
    send(ws, { k: "view", code: room.code, view: room.buildView(res.seat) });
  }

  ws.on("message", (raw) => {
    if (!rateOk()) return;
    let obj;
    try { obj = JSON.parse(String(raw)); } catch (e) { return; }
    if (!obj || typeof obj !== "object" || typeof obj.k !== "string") return;

    if (obj.k === "create") {
      if (room) return;
      if (rooms.size >= MAX_ROOMS) {
        send(ws, { k: "reject", text: "지금 방이 너무 많아. 잠시 뒤 다시 해줘." });
        return;
      }
      const code = genCode();
      if (!code) {
        send(ws, { k: "reject", text: "방 코드를 만들지 못했어. 다시 해줘." });
        return;
      }
      const newRoom = new Room(code, obj.totalPlayers, obj.difficulty);
      rooms.set(code, newRoom);
      enterRoom(newRoom, obj);
      if (!room) { /* 이름 중복 등으로 못 들어갔으면 빈 방 정리 */
        newRoom.destroy();
        rooms.delete(code);
      }
      return;
    }

    if (obj.k === "join") {
      if (room) return;
      if (typeof obj.code !== "string" || !CODE_RE.test(obj.code)) {
        send(ws, { k: "reject", text: "방 코드 영문 4자리를 확인해줘." });
        return;
      }
      if (!joinAttemptAllowed(ip)) {
        send(ws, { k: "reject", text: "시도가 너무 많아. 잠시 뒤 다시 해줘." });
        try { ws.close(); } catch (e) {}
        return;
      }
      const target = rooms.get(obj.code);
      if (!target) {
        noteFailedJoin(ip);
        send(ws, { k: "error", reason: "no-room", code: obj.code });
        return;
      }
      enterRoom(target, obj);
      return;
    }

    if (!room) return;
    if (obj.k === "act") room.act(connId, obj.act || {});
    else if (obj.k === "chat") room.chat(connId, obj.text);
    else if (obj.k === "start") {
      const err = room.start(connId);
      if (err) send(ws, { k: "notice", text: err });
    }
    else if (obj.k === "settings") room.settings(connId, obj.total, obj.diff);
    else if (obj.k === "ping") {
      const m = room.members.get(connId);
      if (m) send(ws, { k: "view", code: room.code, view: room.buildView(m.seat) });
    }
    else if (obj.k === "bye") {
      room.leave(connId, true);
      room = null;
      try { ws.close(); } catch (e) {}
    }
  });

  ws.on("close", () => {
    if (room) {
      room.leave(connId, false);
      room = null;
    }
  });
  ws.on("error", () => { /* close에서 정리된다 */ });
});

/* 죽은 연결 정리 (폰이 갑자기 꺼진 경우 등) */
const heartbeat = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) { try { ws.terminate(); } catch (e) {} return; }
    ws.isAlive = false;
    try { ws.ping(); } catch (e) {}
  });
}, 30000);
heartbeat.unref();

httpServer.listen(PORT, () => {
  console.log("bang server (referee) listening on port " + PORT);
});
