"use strict";
/*
 * 뱅 서버 심판 모듈 (Render Web Service용)
 *
 * 아래 AI·게임 규칙 코드는 GitHub main bang.html(연결 버전 10)에서
 * 그대로 옮긴 것이다. 규칙은 바꾸지 않았다.
 *  - AI 엔진: bang.html 3435~3641줄 (js/bang-ai.js 인라인본)
 *  - 규칙:    bang.html 3644~5054줄 (카드·캐릭터·판정·AI 차례)
 * 그 아래 Room 클래스는 bang.html의 방장 쪽 코드(buildView, advance,
 * applyAct, guestHello, guestLeft, hostStart, hostSettings)를 서버용으로
 * 옮긴 것이다. 달라진 점은 딱 세 가지다.
 *  1. 방장 브라우저 대신 서버가 상태를 들고 틱을 돌린다.
 *  2. 방장(방 만든 사람)이 나가거나 끊기면, 연결돼 있는 다른 사람에게
 *     시작·설정·기다리기 결정 권한(isHost)이 넘어가고 판은 계속된다.
 *  3. 화면(document.hidden) 때문에 멈추던 타이머가 없다. 서버는 계속 돈다.
 * 혼자 하기(solo)는 클라이언트에 그대로 남아 있어 서버 없이도 된다.
 */
const NET_VERSION = "11";
const TURN_LIMIT_MS = Number(process.env.BANG_TURN_LIMIT_MS) || 60000;
const AI_PACE_MS = Number(process.env.BANG_AI_PACE_MS) || 1400;

/* inlined: js/bang-ai.js (feature/bang-stability-pass1) */
/* Strategic BANG! AI decision engine.
 * Kept separate from the game/UI/network code so it can be unit-tested in Node.
 * The host passes the live rule helpers through ctx; this module never mutates game state.
 */
(function (root) {
  "use strict";

  function alive(state, ctx) { return ctx.alivePlayers(state); }
  function player(state, seat, ctx) { return ctx.playerAt(state, seat); }
  function roleTeam(role) {
    if (role === "sheriff" || role === "deputy") return "law";
    if (role === "outlaw") return "outlaw";
    return "solo";
  }
  /* 숨은 역할은 보지 않는다(publicState가 가린다). 공개 행동 기록
     (state.publicEvents)과 그걸로 쌓인 의심도(suspicion)만으로
     "보안관에게 적대적인가"를 추정한다. 양수면 무법자스럽고,
     음수면 부관처럼 법 쪽으로 행동한 것이다. */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function hostilityEvidence(state, seat, ctx) {
    let score = ctx.suspicionOf(state, seat) || 0;
    const events = state.publicEvents || [];
    for (const e of events) {
      if (e.actor !== seat) continue;
      if (e.kind === "saloon" && e.sheriffWounded) score -= 0.7;
      if (e.target !== null && e.target !== undefined && e.target !== seat &&
          ["bang","duel","jail","panic","catbalou"].indexOf(e.kind) >= 0) {
        const tSusp = ctx.suspicionOf(state, e.target) || 0;
        if (tSusp >= 3) score -= 0.8;       // 수상한 사람을 쳤다: 법 쪽
        else if (tSusp <= -2) score += 0.8; // 신뢰받는 사람을 쳤다: 무법자 쪽
      }
    }
    return score;
  }
  /* -1(확실한 적) ~ 0(모름) ~ 1(확실한 아군) */
  function allyScore(state, me, target, aliveCount, ctx) {
    if (me.seat === target.seat) return 1;
    if (target.role === "sheriff") {
      if (me.role === "sheriff" || me.role === "deputy") return 1;
      if (me.role === "outlaw") return -1;
      if (me.role === "renegade") return aliveCount <= 3 ? -1 : 0.55;
    }
    if (!target.alive && target.role)
      return (me.role !== "renegade" && roleTeam(me.role) === roleTeam(target.role)) ? 1 : -1;
    const ev = hostilityEvidence(state, target.seat, ctx);
    const lawLean = clamp(-ev / 4, -1, 1); // +1 부관스러움, -1 무법자스러움
    if (me.role === "sheriff" || me.role === "deputy") return lawLean;
    if (me.role === "outlaw") return -lawLean;
    if (me.role === "renegade")
      return aliveCount <= 3 ? -0.4 : -Math.abs(lawLean) * 0.3;
    return 0;
  }
  function isAlly(state, me, target, aliveCount, ctx) {
    return allyScore(state, me, target, aliveCount, ctx) >= 0.45;
  }
  function threatScore(state, seat, targetSeat, ctx) {
    const me = player(state, seat, ctx), target = player(state, targetSeat, ctx);
    const aliveCount = alive(state, ctx).length;
    const ally = allyScore(state, me, target, aliveCount, ctx);
    const notAlly = ally < 0.45;
    const wounded = target.maxLife - target.life;
    let score = 14 - 38 * ally;
    if (notAlly) score += Math.min(12, wounded * 3);
    if (target.life <= 1 && notAlly) score += 15;
    if (target.hand.length === 0 && notAlly) score += 2;
    if (target.inPlay.some(c => c.kind === "barrel") && notAlly) score -= 4;
    if (target.inPlay.some(c => c.kind === "mustang") && notAlly) score -= 2;
    if (target.role === "sheriff") {
      if (me.role === "outlaw") score += 16;
      else if (me.role === "renegade") score += aliveCount <= 3 ? 20 : -10;
      else score -= 24;
    }
    /* Distance penalty is applied only to actual BANG attacks, not cards such as jail/duel/cat balou. */
    return score;
  }
  function cardKeepValue(card, state, seat, ctx) {
    const p = player(state, seat, ctx);
    const base = ctx.cardValue(card.kind) || 0;
    const missingLife = p.maxLife - p.life;
    if (card.kind === "beer") return base + (missingLife ? 8 + missingLife * 2 : 0);
    if (card.kind === "missed") return base + (p.life <= 2 ? 8 : 2);
    if (card.kind === "bang") return base + (p.inPlay.some(c => c.kind === "volcanic") ? 4 : 0);
    if (["scope","mustang","barrel"].includes(card.kind)) return base + 4;
    if (["schofield","remington","carabine","winchester"].includes(card.kind))
      return base + (ctx.weaponRange(p) < (ctx.WEAPON_RANGE[card.kind] || 1) ? 5 : -3);
    if (card.kind === "dynamite") return base - (p.life <= 2 ? 6 : 1);
    if (["panic","catbalou","jail","duel"].includes(card.kind)) return base + 2;
    return base;
  }
  /* AI가 볼 수 있는 것만 남긴다: 내 역할·보안관·죽은 사람 역할만 공개,
     남의 손패는 장수만, 덱·버린 더미·재접속 토큰 해시는 아예 뺀다. */
  function publicState(state, seat) {
    const rest = {...state};
    delete rest.deck; delete rest.discard;
    rest.players = state.players.map((p, i) => {
      const pub = {...p};
      delete pub.tokenHash;
      pub.role = (i === seat || p.role === "sheriff" || !p.alive) ? p.role : null;
      pub.hand = i === seat ? [...p.hand]
        : Array.from({length: p.hand.length}, (_, n) => ({id: "hidden-" + i + "-" + n, kind: "unknown"}));
      return pub;
    });
    return rest;
  }
  function chooseMove(state, seat, ctx) {
    const p = player(state, seat, ctx), diff = state.difficulty;
    const opts = ctx.playableOptions(state, seat);
    if (!opts.length) return null;
    const alivePlayers = alive(state, ctx), aliveCount = alivePlayers.length;
    const moves = [];
    for (const opt of opts) {
      const kind = opt.kind;
      const asBang = kind === "bang" || (kind === "missed" && p.characterId === "janet");
      if (asBang) {
        for (const targetSeat of opt.targets) {
          const target = player(state, targetSeat, ctx);
          let score = 28 + threatScore(state, seat, targetSeat, ctx);
          if (ctx.distance(state, seat, targetSeat) > ctx.weaponRange(p)) score -= 100;
          if (p.life <= 2 && target.life > 1) score -= 3;
          if (target.life === 1 && allyScore(state, p, target, aliveCount, ctx) < 0.45) score += 10;
          moves.push({cardId:opt.cardId,targetSeat,targetCardId:null,score});
        }
        continue;
      }
      const add = (score, targetSeat=null, targetCardId=null) =>
        moves.push({cardId:opt.cardId,targetSeat,targetCardId,score});
      switch (kind) {
        case "stagecoach": add(35 + (p.hand.length <= 2 ? 16 : 7)); break;
        case "wellsfargo": add(42 + (p.hand.length <= 2 ? 18 : 8)); break;
        case "store": add(30 + (p.hand.length <= 2 ? 12 : 4)); break;
        case "beer": add(p.life <= 1 ? 95 : p.life <= 2 ? 72 : p.life < p.maxLife ? 42 : -5); break;
        case "saloon": {
          const allyHeal = alivePlayers.filter(q => q.seat!==seat && allyScore(state,p,q,aliveCount,ctx)>=0.45 && q.life<q.maxLife).length;
          const enemyHeal = alivePlayers.filter(q => q.seat!==seat && allyScore(state,p,q,aliveCount,ctx)<=-0.2 && q.life<q.maxLife).length;
          add(22 + allyHeal*13 - enemyHeal*5 + (p.life<p.maxLife?12:0));
          break;
        }
        case "volcanic": case "schofield": case "remington": case "carabine": case "winchester": {
          const newRange = ctx.WEAPON_RANGE[kind] || 1;
          add(kind === "volcanic" ? 58 + (p.hand.filter(c=>c.kind==="bang").length>1?8:0) :
            newRange > ctx.weaponRange(p) ? 56 + newRange*2 : -3);
          break;
        }
        case "scope": add(p.inPlay.some(c=>c.kind==="scope")?-2:50); break;
        case "mustang": add(p.inPlay.some(c=>c.kind==="mustang")?-2: p.life<=2?60:48); break;
        case "barrel": add(p.inPlay.some(c=>c.kind==="barrel")?-2: p.life<=2?65:50); break;
        case "dynamite": add(p.life<=2?5:p.life>=4?24:12); break;
        case "jail":
          for (const t of opt.targets) {
            const tp=player(state,t,ctx);
            let score=30+threatScore(state,seat,t,ctx);
            if (tp.life<=2) score+=5;
            add(score,t);
          }
          break;
        case "panic": case "catbalou":
          for (const t of opt.targets) {
            const tp=player(state,t,ctx), threat=threatScore(state,seat,t,ctx);
            const gear=tp.inPlay.reduce((n,c)=>n+(["barrel","mustang","scope","volcanic","winchester"].includes(c.kind)?1:0),0);
            const targetCard=[...tp.inPlay].sort((a,b)=>cardKeepValue(b,state,t,ctx)-cardKeepValue(a,state,t,ctx))[0];
            const score=25+threat*1.4+Math.min(16,gear*5)+(tp.hand.length?5:0);
            add(score,t,targetCard?targetCard.id:null);
          }
          break;
        case "duel":
          for (const t of opt.targets) {
            const tp=player(state,t,ctx), bangCount=p.hand.filter(c=>c.kind==="bang").length;
            // Opponent BANG cards are hidden. Estimate only from hand size.
            const expected=bangCount-(tp.hand.length*0.25);
            add(18+threatScore(state,seat,t,ctx)*1.2+expected*3+(tp.life<=2?5:0),t);
          }
          break;
        case "gatling": case "indians": {
          let total=0;
          for(const q of alivePlayers) if(q.seat!==seat) {
            const score=threatScore(state,seat,q.seat,ctx);
            total+=score>0?score:score*.65;
          }
          add(16+total*0.8+(p.life<=2?3:0));
          break;
        }
        default: break;
      }
    }
    if (!moves.length) return null;
    moves.sort((a,b)=>b.score-a.score);
    const best=moves[0];
    const threshold=diff==="easy"?24:diff==="normal"?32:38;
    if(best.score<threshold) return null;
    if(diff==="easy" && Math.random()<0.22) {
      const pool=moves.filter(m=>m.score>=threshold-10);
      if(pool.length) return pool[Math.floor(Math.random()*pool.length)];
    }
    if(diff==="normal") best.score += Math.random()*2;
    return best;
  }
  function chooseDiscard(state, seat, ctx) {
    const p=player(state,seat,ctx), excess=p.hand.length-p.life;
    if(excess<=0) return [];
    return [...p.hand].sort((a,b)=>cardKeepValue(a,state,seat,ctx)-cardKeepValue(b,state,seat,ctx))
      .slice(0,excess).map(c=>c.id);
  }
  root.BangAI={chooseMove,chooseDiscard,cardKeepValue,threatScore,publicState,allyScore,hostilityEvidence};
  if(typeof module!=="undefined" && module.exports) module.exports=root.BangAI;
})(typeof window!=="undefined"?window:globalThis);


"use strict";
// game.ts
var CARD_DEFS = {
  bang: { name: "뱅!", color: "brown", count: 25, desc: "사거리 안의 상대 1명을 쏜다" },
  missed: { name: "빗나감!", color: "brown", count: 12, desc: "뱅!을 피한다" },
  beer: { name: "맥주", color: "brown", count: 6, desc: "체력 1 회복 (2명 남으면 무효)" },
  panic: { name: "패닉!", color: "brown", count: 4, desc: "거리 1 이내 상대 카드 1장 가져오기" },
  catbalou: { name: "캣 발루", color: "brown", count: 4, desc: "아무 상대 카드 1장 버리게 하기" },
  stagecoach: { name: "역마차", color: "brown", count: 2, desc: "카드 2장 뽑기" },
  wellsfargo: { name: "은행", color: "brown", count: 1, desc: "카드 3장 뽑기" },
  store: { name: "잡화점", color: "brown", count: 2, desc: "전원이 카드 1장씩 골라 가져간다" },
  indians: { name: "인디언!", color: "brown", count: 2, desc: "다른 전원, 뱅!을 버리거나 체력 -1" },
  gatling: { name: "개틀링", color: "brown", count: 1, desc: "다른 전원에게 뱅! 효과" },
  duel: { name: "결투", color: "brown", count: 3, desc: "번갈아 뱅!을 버리고, 못 버리면 체력 -1" },
  saloon: { name: "주점", color: "brown", count: 1, desc: "전원 체력 1 회복" },
  volcanic: { name: "볼캐닉", color: "blue", count: 2, desc: "사거리 1, 뱅! 무제한" },
  schofield: { name: "스코필드", color: "blue", count: 3, desc: "사거리 2" },
  remington: { name: "레밍턴", color: "blue", count: 1, desc: "사거리 3" },
  carabine: { name: "레브 카빈", color: "blue", count: 1, desc: "사거리 4" },
  winchester: { name: "윈체스터", color: "blue", count: 1, desc: "사거리 5" },
  scope: { name: "스코프", color: "blue", count: 1, desc: "상대와의 거리 -1" },
  mustang: { name: "머스탱", color: "blue", count: 2, desc: "상대가 보는 내 거리 +1" },
  barrel: { name: "술통", color: "blue", count: 2, desc: "하트 판정 성공 시 뱅! 회피" },
  jail: { name: "감옥", color: "blue", count: 3, desc: "보안관 외 상대 차례를 막는다" },
  dynamite: { name: "다이너마이트", color: "blue", count: 1, desc: "내 차례 시작, 스페이드 2~9면 체력 -3, 아니면 옆으로" }
};
var WEAPON_RANGE = {
  volcanic: 1,
  schofield: 2,
  remington: 3,
  carabine: 4,
  winchester: 5
};
var isWeapon = (k) => (k in WEAPON_RANGE);
var CHARACTERS = [
  { id: "bart", name: "바트 캐시디", life: 4, ability: "체력을 잃을 때마다 덱에서 카드 1장을 뽑는다" },
  { id: "blackjack", name: "블랙 잭", life: 4, ability: "뽑은 두 번째 카드가 빨간색이면 1장 더 뽑는다" },
  { id: "janet", name: "재난의 자넷", life: 4, ability: "뱅!을 빗나감으로, 빗나감을 뱅!으로 바꿔 쓸 수 있다" },
  { id: "gringo", name: "엘 그린고", life: 3, ability: "남 때문에 체력을 잃으면 그 사람 손패 1장을 가져온다" },
  { id: "jesse", name: "제시 존스", life: 4, ability: "카드 뽑을 때 첫 장을 다른 사람 손패에서 가져올 수 있다" },
  { id: "jourdonnais", name: "주르도네", life: 4, ability: "술통을 항상 가진 것처럼, 뱅! 판정이 하트면 피한다" },
  { id: "kit", name: "킷 칼슨", life: 4, ability: "카드 뽑을 때 덱 위 3장을 보고 그중 2장을 고른다" },
  { id: "lucky", name: "럭키 듀크", life: 4, ability: "감옥·술통·다이너마이트 판정 때 2장 뒤집어 고른다" },
  { id: "paul", name: "폴 리그레트", life: 3, ability: "머스탱을 항상 탄 것처럼, 나를 쏠 때 거리가 1 멀어진다" },
  { id: "pedro", name: "페드로 라미레즈", life: 4, ability: "뽑을 때 첫 장을 버린 더미 맨 위에서 가져올 수 있다" },
  { id: "rose", name: "로즈 둘란", life: 4, ability: "스코프를 항상 가진 것처럼, 거리가 1 가까워진다" },
  { id: "sid", name: "시드 케첨", life: 4, ability: "카드 2장을 버리고 체력 1을 회복할 수 있다" },
  { id: "slab", name: "슬랩 더 킬러", life: 4, ability: "내 뱅!은 상대가 빗나감 2장을 내야 피할 수 있다" },
  { id: "suzy", name: "수지 라파예트", life: 4, ability: "손패가 비면 카드 1장을 뽑는다" },
  { id: "vulture", name: "벌처 샘", life: 4, ability: "탈락한 사람의 손패와 장비 카드를 전부 가져온다" },
  { id: "willy", name: "윌리 더 키드", life: 4, ability: "뱅!을 한 차례에 여러 번 쓸 수 있다 (보통은 1번만)" }
];
var characterById = (id) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
var ROLE_NAMES = {
  sheriff: "보안관",
  deputy: "부관",
  outlaw: "무법자",
  renegade: "배신자"
};
var AI_NAMES = ["빌리", "도슨", "클라라", "행크", "루시", "버치", "에타", "콜트", "메이", "듀크"];
function hashToken(token) {
  let h = 2166136261;
  for (let i = 0;i < token.length; i++) {
    h ^= token.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h${(h >>> 0).toString(36)}`;
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1;i > 0; i--) {
    let j;
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      j = Math.floor(buf[0] / 4294967296 * (i + 1));
    } else {
      j = Math.floor(Math.random() * (i + 1));
    }
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/* 직전 판 배정 기록 (이름 기준). 다시 시작할 때 같은 역할·캐릭터가 또 나오지 않게 피한다. */
var lastAssignment = {};
/* 새 판이 시작하면 바로 진행하지 않고 이 시간만큼 시작 화면을 띄운다.
   방장이 이 시간 동안 AI와 차례 타이머를 멈춰서 전원이 같이 보고 시작한다. */
var GAME_INTRO_MS = 5200;
var pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function newRoomState(totalPlayers, difficulty) {
  return {
    status: "lobby",
    totalPlayers,
    difficulty,
    players: [],
    deck: [],
    discard: [],
    current: 0,
    phase: "over",
    startStep: null,
    bangUsed: false,
    pending: [],
    log: [],
    winner: null,
    winnerSeats: [],
    suspicion: {},
    publicEvents: [],
    checkEvents: [],
    checkSeq: 0,
    nextAiAt: 0,
    decisionSeat: null,
    decisionSince: Date.now(),
    waitPrompt: null,
    turnCount: 0,
    gameSeq: 0,
    introUntil: 0,
    createdAt: Date.now()
  };
}
function buildDeck() {
  const suits = ["spades", "hearts", "diamonds", "clubs"];
  const cards = [];
  let id = 1;
  Object.keys(CARD_DEFS).forEach((kind) => {
    for (let i = 0;i < CARD_DEFS[kind].count; i++) {
      cards.push({ id: id++, kind, suit: pick(suits), rank: 1 + Math.floor(Math.random() * 13) });
    }
  });
  return shuffle(cards);
}
function rolesFor(total) {
  if (total === 5)
    return ["sheriff", "deputy", "outlaw", "outlaw", "renegade"];
  if (total === 6)
    return ["sheriff", "deputy", "outlaw", "outlaw", "outlaw", "renegade"];
  return ["sheriff", "deputy", "deputy", "outlaw", "outlaw", "outlaw", "renegade"];
}
function startGame(state) {
  const humans = state.players.filter((p) => p.kind === "human");
  const total = Math.max(5, Math.min(7, Math.max(state.totalPlayers, humans.length)));
  state.totalPlayers = total;
  /* 자리 순서는 매 판 랜덤으로 섞는다. 들어온 순서대로 앉으면 첫 친구가
     늘 방장 다음 자리가 돼서 거리상 유리해진다. 방장만 0번 자리에 고정하고
     (방장 화면·행동 처리가 0번 기준이다) 나머지 사람과 AI를 섞어 앉힌다.
     테이블은 각자 자기 자리를 아래로 돌려 그리므로 방장 자리 번호가
     고정이어도 보이는 배치는 매 판 달라진다. */
  const hostHuman = humans.find((p) => p.isHost) || humans[0];
  const otherHumans = humans.filter((p) => p !== hostHuman);
  const seats = [{ ...hostHuman, seat: 0 }];
  const aiNames = shuffle(AI_NAMES);
  const rest = otherHumans.map((p) => ({ ...p }));
  while (rest.length < total - 1) {
    const seat = rest.length + 1;
    rest.push({
      seat,
      name: `AI ${aiNames[seat % aiNames.length]}`,
      kind: "ai",
      tokenHash: null,
      isHost: false,
      role: null,
      characterId: null,
      life: 4,
      maxLife: 4,
      hand: [],
      inPlay: [],
      alive: true,
      aiControl: false,
      lastSeenAt: Date.now()
    });
  }
  shuffle(rest).forEach((p) => {
    p.seat = seats.length;
    seats.push(p);
  });
  /* 역할·캐릭터는 매 판 무작위 배정하되, 직전 판과 같은 역할/캐릭터가
     사람 플레이어에게 또 나오지 않는 조합을 우선 고른다 (최대 60회 시도). */
  let best = null;
  for (let t = 0;t < 60;t++) {
    const candRoles = shuffle(rolesFor(total));
    const candChars = shuffle(CHARACTERS);
    let repeats = 0;
    seats.forEach((p, i) => {
      const prev = p.kind === "human" ? lastAssignment[p.name] : null;
      if (prev) {
        if (prev.role === candRoles[i])
          repeats++;
        if (prev.characterId === candChars[i].id)
          repeats++;
      }
    });
    if (!best || repeats < best.repeats)
      best = { roles: candRoles, chars: candChars, repeats };
    if (repeats === 0)
      break;
  }
  const roles = best.roles;
  const chars = best.chars;
  state.deck = buildDeck();
  state.discard = [];
  seats.forEach((p, i) => {
    p.role = roles[i];
    p.characterId = chars[i].id;
    p.maxLife = chars[i].life + (p.role === "sheriff" ? 1 : 0);
    p.life = p.maxLife;
    p.hand = [];
    p.inPlay = [];
    p.alive = true;
    p.aiControl = false;
  });
  state.players = seats;
  seats.forEach((p) => {
    if (p.kind === "human")
      lastAssignment[p.name] = { role: p.role, characterId: p.characterId };
    p.hand = drawCards(state, p.life);
  });
  state.status = "playing";
  state.winner = null;
  state.winnerSeats = [];
  state.suspicion = {};
  state.publicEvents = [];
  state.pending = [];
  state.log = [];
  state.turnCount = 1;
  state.gameSeq = (state.gameSeq || 0) + 1;
  state.checkEvents = [];
  state.introUntil = Date.now() + GAME_INTRO_MS;
  state.nextAiAt = state.introUntil + 650;
  state.waitPrompt = null;
  const sheriff = seats.find((p) => p.role === "sheriff");
  log(state, `게임 시작! 보안관은 ${sheriff.name}입니다.`);
  seats.forEach((p) => log(state, `${p.name} — ${characterById(p.characterId).name} (체력 ${p.maxLife})`));
  beginTurn(state, sheriff.seat);
}
function log(state, text) {
  state.log.push(text);
  if (state.log.length > 120)
    state.log = state.log.slice(-120);
}
var playerAt = (state, seat) => state.players[seat];
var alivePlayers = (state) => state.players.filter((p) => p.alive);
var sheriffSeat = (state) => state.players.find((p) => p.role === "sheriff")?.seat ?? -1;
function drawCards(state, n) {
  const out = [];
  for (let i = 0;i < n; i++) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0)
        break;
      state.deck = shuffle(state.discard);
      state.discard = [];
      log(state, "덱을 다시 섞었습니다.");
    }
    out.push(state.deck.pop());
  }
  return out;
}
function drawTo(state, seat, n) {
  playerAt(state, seat).hand.push(...drawCards(state, n));
}
function distance(state, from, to) {
  if (from === to)
    return 0;
  const alive = alivePlayers(state).map((p) => p.seat);
  const fi = alive.indexOf(from);
  const ti = alive.indexOf(to);
  if (fi < 0 || ti < 0)
    return 99;
  const n = alive.length;
  let d = Math.min(Math.abs(fi - ti), n - Math.abs(fi - ti));
  const fp = playerAt(state, from);
  const tp = playerAt(state, to);
  /* 캐릭터 보정과 장비 보정은 겹친다 (로즈+스코프 -2, 폴+머스탱 +2) */
  if (fp.inPlay.some((c) => c.kind === "scope"))
    d -= 1;
  if (fp.characterId === "rose")
    d -= 1;
  if (tp.inPlay.some((c) => c.kind === "mustang"))
    d += 1;
  if (tp.characterId === "paul")
    d += 1;
  return Math.max(1, d);
}
function weaponRange(p) {
  const w = p.inPlay.find((c) => isWeapon(c.kind));
  return w ? WEAPON_RANGE[w.kind] ?? 1 : 1;
}
var hasVolcanic = (p) => p.inPlay.some((c) => c.kind === "volcanic");
var canBangAgain = (state, p) => !state.bangUsed || hasVolcanic(p) || p.characterId === "willy";
function flipCheck(state, seat, good, kind) {
  const p = playerAt(state, seat);
  const flips = drawCards(state, p.characterId === "lucky" ? 2 : 1);
  flips.forEach((c) => state.discard.push(c));
  const label = flips.map((c) => `${suitLabel(c.suit)}${rankLabel(c.rank)}`).join(", ");
  /* good은 판정하는 사람에게 유리한 카드라는 뜻이다. 럭키 듀크는
     2장 중 유리한 쪽을 고르므로, 다이너마이트처럼 "터지는 카드"를
     good으로 넘기면 반대가 된다. 호출 쪽에서 유리한 쪽으로 넘긴다. */
  const ok = p.characterId === "lucky" ? flips.some(good) : good(flips[0]);
  log(state, `${p.name} 판정: ${label} ${ok ? "성공" : "실패"}`);
  /* 판정 카드를 전원 화면에 작게 공유한다. 로그에도 그대로 남는다. */
  state.checkSeq = (state.checkSeq || 0) + 1;
  if (!state.checkEvents)
    state.checkEvents = [];
  state.checkEvents.push({ seq: state.checkSeq, seat, name: p.name,
    kind: kind || "barrel",
    cards: flips.map((c) => ({ suit: c.suit, rank: c.rank })), ok });
  state.checkEvents = state.checkEvents.slice(-8);
  return ok;
}
var suitLabel = (s) => ({ spades: "♠", hearts: "♥", diamonds: "♦", clubs: "♣" })[s];
var rankLabel = (r) => r === 1 ? "A" : r === 11 ? "J" : r === 12 ? "Q" : r === 13 ? "K" : String(r);
function addSuspicion(state, seat, delta) {
  const key = String(seat);
  state.suspicion[key] = Math.max(-6, Math.min(10, (state.suspicion[key] ?? 0) + delta));
}
var suspicionOf = (state, seat) => state.suspicion[String(seat)] ?? 0;
/* 전원이 본 행동만 기록한다. AI 동료 추측은 이 기록과 의심도로만 한다. */
function recordPublic(state, actor, kind, target, extra) {
  if (!state.publicEvents)
    state.publicEvents = [];
  state.publicEvents.push({ actor, kind, target: target ?? null, ...(extra || {}) });
  if (state.publicEvents.length > 80)
    state.publicEvents = state.publicEvents.slice(-80);
}
/* 수상한 사람을 치면 법 쪽, 신뢰받는 사람을 치면 무법자 쪽으로 본다 */
function suspicionForAttack(state, actor, target, sheriffDelta, trustedDelta) {
  const tp = playerAt(state, target);
  if (!tp)
    return;
  if (tp.role === "sheriff")
    addSuspicion(state, actor, sheriffDelta);
  else if (suspicionOf(state, target) >= 3)
    addSuspicion(state, actor, -1);
  else if (suspicionOf(state, target) <= -2)
    addSuspicion(state, actor, trustedDelta);
}
function checkSuzy(state) {
  if (state.status !== "playing")
    return;
  for (const p of state.players) {
    if (p.alive && p.characterId === "suzy" && p.hand.length === 0) {
      drawTo(state, p.seat, 1);
      log(state, `${p.name}(수지 라파예트) 손패가 비어 1장을 뽑습니다.`);
    }
  }
}
function loseLife(state, seat, amount, source, cause) {
  const p = playerAt(state, seat);
  if (!p || !p.alive)
    return;
  const alreadyDying = p.life <= 0 &&
    state.pending.some((pd) => pd.type === "beerSave" && pd.seat === seat);
  p.life -= amount;
  log(state, `${p.name} 체력 -${amount} (${cause}) → 남은 체력 ${Math.max(0, p.life)}`);
  /* 바트·엘 그린고는 잃은 체력 1점마다 발동한다 (다이너마이트 3점이면 3번) */
  if (p.characterId === "bart") {
    drawTo(state, seat, amount);
    log(state, `${p.name}(바트 캐시디) 카드 ${amount}장을 뽑습니다.`);
  }
  if (p.characterId === "gringo" && source !== null && source !== undefined && source !== seat) {
    const sp = playerAt(state, source);
    let stolen = 0;
    while (sp && sp.alive && sp.hand.length > 0 && stolen < amount) {
      const idx = Math.floor(Math.random() * sp.hand.length);
      p.hand.push(sp.hand.splice(idx, 1)[0]);
      stolen++;
    }
    if (stolen > 0)
      log(state, `${p.name}(엘 그린고) ${sp.name}의 손패 ${stolen}장을 가져갑니다.`);
  }
  if (p.life > 0)
    return;
  if (alreadyDying)
    return; /* 이미 맥주 대기 중이면 대기 항목을 또 만들지 않는다 */
  if (alivePlayers(state).length > 2 && p.hand.some((c) => c.kind === "beer")) {
    state.pending.unshift({ type: "beerSave", seat, source });
    log(state, `${p.name} 쓰러지기 직전! 맥주로 버틸 수 있습니다.`);
  } else {
    die(state, seat, source);
  }
}
function die(state, seat, source) {
  const p = playerAt(state, seat);
  if (!p || !p.alive)
    return;
  p.alive = false;
  p.life = 0;
  log(state, `★ ${p.name} 탈락! 역할은 ${ROLE_NAMES[p.role]}였습니다.`);
  const vulture = state.players.find((q) => q.alive && q.characterId === "vulture" && q.seat !== seat);
  const loot = [...p.hand, ...p.inPlay];
  p.hand = [];
  p.inPlay = [];
  if (vulture && loot.length > 0) {
    vulture.hand.push(...loot);
    log(state, `${vulture.name}(벌처 샘)이 ${p.name}의 카드 ${loot.length}장을 가져갑니다.`);
  } else {
    state.discard.push(...loot);
  }
  /* 죽은 사람의 대기 항목은 beerSave까지 전부 정리한다.
     예전에는 beerSave를 남겨서 죽은 사람이 응답 차례로 남을 수 있었다. */
  prunePending(state);
  if (source !== null && source !== seat) {
    const sp = playerAt(state, source);
    if (sp.alive && p.role === "outlaw") {
      drawTo(state, source, 3);
      log(state, `${sp.name} 무법자를 잡아 카드 3장을 뽑습니다.`);
      addSuspicion(state, source, -3);
    }
    if (sp.alive && sp.role === "sheriff" && p.role === "deputy") {
      state.discard.push(...sp.hand, ...sp.inPlay);
      sp.hand = [];
      sp.inPlay = [];
      log(state, `보안관이 부관을 죽여 모든 카드를 버립니다.`);
    }
  }
  checkWin(state);
  checkSuzy(state);
}
function checkWin(state) {
  if (state.status !== "playing")
    return;
  const alive = alivePlayers(state);
  const sheriff = state.players.find((p) => p.role === "sheriff");
  if (!sheriff.alive) {
    if (alive.length === 1 && alive[0].role === "renegade") {
      finish(state, "배신자 승리!", [alive[0].seat]);
    } else {
      finish(state, "무법자 승리!", state.players.filter((p) => p.role === "outlaw").map((p) => p.seat));
    }
    return;
  }
  const threatsAlive = alive.some((p) => p.role === "outlaw" || p.role === "renegade");
  if (!threatsAlive) {
    finish(state, "보안관과 부관 승리!", state.players.filter((p) => p.role === "sheriff" || p.role === "deputy").map((p) => p.seat));
  }
}
function finish(state, winner, seats) {
  state.status = "finished";
  state.phase = "over";
  state.winner = winner;
  state.winnerSeats = seats;
  state.pending = [];
  state.waitPrompt = null;
  log(state, `★ ${winner}`);
  state.players.forEach((p) => log(state, `${p.name} — ${ROLE_NAMES[p.role]} (${characterById(p.characterId).name})`));
}
function pendingSeat(pd) {
  switch (pd.type) {
    case "bang":
    case "indians":
      return pd.target;
    case "duel":
      return pd.turnSeat;
    case "beerSave":
    case "drawChoice":
      return pd.seat;
    case "store":
      return pd.picker;
    default:
      return pd.seat ?? pd.target ?? pd.picker ?? null;
  }
}
/* 죽은 사람이 응답 차례로 남지 않게 대기 목록을 정리한다.
   잡화점은 다음 살아 있는 사람에게 넘기고, 결투는 한쪽이 죽으면 끝낸다. */
function prunePending(state) {
  const kept = [];
  for (const pd of state.pending) {
    if (pd.type === "store") {
      while (pd.picker !== undefined && !(playerAt(state, pd.picker) || {}).alive)
        pd.picker = pd.queue.shift();
      if (pd.picker === undefined || pd.cards.length === 0) {
        state.discard.push(...pd.cards);
        continue;
      }
      kept.push(pd);
      continue;
    }
    if (pd.type === "duel") {
      if ((playerAt(state, pd.source) || {}).alive && (playerAt(state, pd.target) || {}).alive)
        kept.push(pd);
      continue;
    }
    const seat = pendingSeat(pd);
    const p = seat === null || seat === undefined ? null : playerAt(state, seat);
    if (p && p.alive)
      kept.push(pd);
  }
  state.pending = kept;
}
/* 현재 플레이어 다음 사람부터 차례 순서대로 (개틀링·인디언 응답 순서) */
function orderAfter(state, seat) {
  const alive = alivePlayers(state).map((p) => p.seat);
  const idx = alive.indexOf(seat);
  if (idx < 0)
    return alive.filter((x) => x !== seat);
  return [...alive.slice(idx + 1), ...alive.slice(0, idx)];
}
function decisionSeatOf(state) {
  if (state.status !== "playing")
    return null;
  const pd = state.pending[0];
  if (pd)
    return pendingSeat(pd);
  return state.current;
}
function refreshDecision(state) {
  const seat = decisionSeatOf(state);
  if (seat !== state.decisionSeat) {
    state.decisionSeat = seat;
    state.decisionSince = Date.now();
    state.waitPrompt = null;
  }
}
function touchDecision(state) {
  state.decisionSeat = decisionSeatOf(state);
  state.decisionSince = Date.now();
  state.waitPrompt = null;
}
function beginTurn(state, seat) {
  state.current = seat;
  state.bangUsed = false;
  state.phase = "start";
  state.startStep = "dynamite";
  log(state, `— ${playerAt(state, seat).name}의 차례 —`);
  settle(state);
  touchDecision(state);
}
function nextTurn(state) {
  if (state.status !== "playing")
    return;
  const alive = alivePlayers(state).map((p) => p.seat);
  const idx = alive.indexOf(state.current);
  const next = alive[(idx + 1) % alive.length] ?? alive[0];
  state.turnCount += 1;
  beginTurn(state, next);
}
function settle(state) {
  let guard = 0;
  while (state.status === "playing" && guard++ < 40) {
    prunePending(state);
    if (state.pending.length > 0) {
      /* 술통 판정은 그 사람 응답 차례가 왔을 때 한다.
         개틀링처럼 여럿이 맞을 때 전원 판정을 먼저 해버리지 않는다. */
      const pd = state.pending[0];
      if (pd.type === "bang" && pd.barrelPending) {
        pd.barrelPending = false;
        if (barrelSave(state, pd.target)) {
          pd.needed -= 1;
          log(state, pd.needed <= 0
            ? `${playerAt(state, pd.target).name} 술통으로 피했습니다!`
            : `${playerAt(state, pd.target).name} 술통으로 한 번 피했지만 아직 빗나감!이 필요합니다.`);
          if (pd.needed <= 0) {
            state.pending.shift();
            continue;
          }
        }
      }
      break;
    }
    if (state.phase === "start" && state.startStep) {
      processStartStep(state);
      continue;
    }
    if (state.phase === "start" && !state.startStep && playerAt(state, state.current).alive) {
      /* 시작 단계 표시가 비어 있으면 뽑기 단계부터 이어간다.
         그대로 두면 차례가 시작 단계에서 멈춘 채 진행되지 않는다. */
      state.startStep = "draw";
      continue;
    }
    if (!playerAt(state, state.current).alive) {
      nextTurn(state);
      continue;
    }
    break;
  }
  refreshDecision(state);
}
function processStartStep(state) {
  const seat = state.current;
  const p = playerAt(state, seat);
  if (state.startStep === "dynamite") {
    state.startStep = "jail";
    const dyn = p.inPlay.find((c) => c.kind === "dynamite");
    if (dyn) {
      log(state, `${p.name} 다이너마이트 판정!`);
      /* 유리한 쪽(안 터지는 카드)을 good으로 넘긴다. 럭키 듀크가
         2장 중 안 터지는 쪽을 고를 수 있어야 한다. */
      const safe = flipCheck(state, seat, (c) => !(c.suit === "spades" && c.rank >= 2 && c.rank <= 9), "dynamite");
      p.inPlay = p.inPlay.filter((c) => c.id !== dyn.id);
      if (!safe) {
        state.discard.push(dyn);
        loseLife(state, seat, 3, null, "다이너마이트 폭발");
      } else {
        /* 이미 다이너마이트가 앞에 있는 사람은 건너뛴다 (중복 방지) */
        const next = orderAfter(state, seat)
          .find((x) => !playerAt(state, x).inPlay.some((c) => c.kind === "dynamite"));
        if (next === undefined) {
          state.discard.push(dyn);
          log(state, `다이너마이트를 넘길 자리가 없어 버려집니다.`);
        } else {
          playerAt(state, next).inPlay.push(dyn);
          log(state, `다이너마이트가 ${playerAt(state, next).name}에게 넘어갑니다.`);
        }
      }
    }
    return;
  }
  if (state.startStep === "jail") {
    if (!p.alive) {
      state.startStep = null;
      return;
    }
    state.startStep = "draw";
    const jail = p.inPlay.find((c) => c.kind === "jail");
    if (jail) {
      log(state, `${p.name} 감옥 탈출 판정!`);
      const escaped = flipCheck(state, seat, (c) => c.suit === "hearts", "jail");
      p.inPlay = p.inPlay.filter((c) => c.id !== jail.id);
      state.discard.push(jail);
      if (!escaped) {
        log(state, `${p.name} 감옥에서 나오지 못해 차례를 건너뜁니다.`);
        state.startStep = null;
        state.phase = "play";
        nextTurn(state);
      } else {
        log(state, `${p.name} 감옥을 탈출했습니다.`);
      }
    }
    return;
  }
  state.startStep = null;
  state.phase = "play";
  if (!p.alive)
    return;
  if (p.characterId === "jesse" && state.players.some((q) => q.alive && q.seat !== seat && q.hand.length > 0)) {
    state.pending.push({ type: "drawChoice", seat, mode: "jesse", kitCards: [] });
    return;
  }
  if (p.characterId === "pedro" && state.discard.length > 0) {
    state.pending.push({ type: "drawChoice", seat, mode: "pedro", kitCards: [] });
    return;
  }
  if (p.characterId === "kit") {
    const kitCards = drawCards(state, 3);
    state.pending.push({ type: "drawChoice", seat, mode: "kit", kitCards });
    return;
  }
  if (p.characterId === "blackjack") {
    drawTo(state, seat, 1);
    const second = drawCards(state, 1)[0];
    if (second) {
      p.hand.push(second);
      log(state, `${p.name}(블랙 잭) 두 번째 카드 공개: ${suitLabel(second.suit)}${rankLabel(second.rank)}`);
      if (second.suit === "hearts" || second.suit === "diamonds") {
        drawTo(state, seat, 1);
        log(state, `빨간색이라 1장 더 뽑습니다.`);
      }
    }
    return;
  }
  drawTo(state, seat, 2);
}
function playableOptions(state, seat) {
  if (state.status !== "playing" || state.current !== seat || state.phase !== "play" || state.pending.length > 0)
    return [];
  if (state.introUntil && state.introUntil > Date.now())
    return [];
  const p = playerAt(state, seat);
  if (!p || !p.alive)
    return [];
  const others = alivePlayers(state).filter((q) => q.seat !== seat);
  const opts = [];
  for (const card of p.hand) {
    const kind = card.kind;
    const asBang = kind === "bang" || kind === "missed" && p.characterId === "janet";
    if (asBang) {
      if (!canBangAgain(state, p))
        continue;
      const targets = others.filter((q) => distance(state, seat, q.seat) <= weaponRange(p)).map((q) => q.seat);
      if (targets.length)
        opts.push({ cardId: card.id, kind, targets, needsTargetCard: false });
      continue;
    }
    switch (kind) {
      case "missed":
        break;
      case "beer":
        if (p.life < p.maxLife && alivePlayers(state).length > 2)
          opts.push({ cardId: card.id, kind, targets: [], needsTargetCard: false });
        break;
      case "panic": {
        const targets = others.filter((q) => distance(state, seat, q.seat) <= 1 && (q.hand.length > 0 || q.inPlay.length > 0)).map((q) => q.seat);
        if (targets.length)
          opts.push({ cardId: card.id, kind, targets, needsTargetCard: true });
        break;
      }
      case "catbalou": {
        const targets = others.filter((q) => q.hand.length > 0 || q.inPlay.length > 0).map((q) => q.seat);
        if (targets.length)
          opts.push({ cardId: card.id, kind, targets, needsTargetCard: true });
        break;
      }
      case "duel": {
        const targets = others.map((q) => q.seat);
        if (targets.length)
          opts.push({ cardId: card.id, kind, targets, needsTargetCard: false });
        break;
      }
      case "jail": {
        const targets = others.filter((q) => q.role !== "sheriff" && !q.inPlay.some((c) => c.kind === "jail")).map((q) => q.seat);
        if (targets.length)
          opts.push({ cardId: card.id, kind, targets, needsTargetCard: false });
        break;
      }
      case "scope":
      case "mustang":
        if (!p.inPlay.some((c) => c.kind === kind))
          opts.push({ cardId: card.id, kind, targets: [], needsTargetCard: false });
        break;
      case "barrel":
        if (!p.inPlay.some((c) => c.kind === "barrel"))
          opts.push({ cardId: card.id, kind, targets: [], needsTargetCard: false });
        break;
      case "dynamite":
        if (!p.inPlay.some((c) => c.kind === "dynamite"))
          opts.push({ cardId: card.id, kind, targets: [], needsTargetCard: false });
        break;
      default:
        opts.push({ cardId: card.id, kind, targets: [], needsTargetCard: false });
    }
  }
  return opts;
}
function barrelSave(state, target) {
  const tp = playerAt(state, target);
  const barrels = tp.inPlay.filter((c) => c.kind === "barrel").length + (tp.characterId === "jourdonnais" ? 1 : 0);
  for (let i = 0;i < barrels; i++) {
    if (flipCheck(state, target, (c) => c.suit === "hearts", "barrel"))
      return true;
  }
  return false;
}
function queueBang(state, source, target) {
  const sp = playerAt(state, source);
  const needed = sp && sp.characterId === "slab" ? 2 : 1;
  /* 술통 판정은 settle에서 이 항목이 맨 앞에 왔을 때 한다 */
  state.pending.push({ type: "bang", source, target, needed, barrelPending: true });
}
function playCard(state, seat, cardId, targetSeat, targetCardId) {
  const opt = playableOptions(state, seat).find((o) => o.cardId === cardId);
  if (!opt)
    return "지금 쓸 수 없는 카드입니다.";
  if (opt.targets.length > 0 && (targetSeat === null || !opt.targets.includes(targetSeat))) {
    return "대상을 골라주세요.";
  }
  const p = playerAt(state, seat);
  if (!p)
    return "없는 플레이어입니다.";
  const idx = p.hand.findIndex((c) => c.id === cardId);
  if (idx < 0)
    return "없는 카드입니다.";
  const card = p.hand.splice(idx, 1)[0];
  const kind = card.kind;
  const target = targetSeat !== null ? playerAt(state, targetSeat) : null;
  const asBang = kind === "bang" || kind === "missed" && p.characterId === "janet";
  if (asBang && target) {
    state.bangUsed = true;
    state.discard.push(card);
    log(state, `★ ${p.name} → ${target.name} 뱅!`);
    recordPublic(state, seat, "bang", target.seat);
    suspicionForAttack(state, seat, target.seat, 3, 2);
    queueBang(state, seat, target.seat);
  } else if (isWeapon(kind) || kind === "scope" || kind === "mustang" || kind === "barrel") {
    if (isWeapon(kind)) {
      const old = p.inPlay.find((c) => isWeapon(c.kind));
      if (old) {
        p.inPlay = p.inPlay.filter((c) => c.id !== old.id);
        state.discard.push(old);
      }
    }
    p.inPlay.push(card);
    log(state, `${p.name} ${CARD_DEFS[kind].name} 장착`);
  } else if (kind === "dynamite") {
    if (p.inPlay.some((c) => c.kind === "dynamite")) {
      p.hand.push(card);
      return "다이너마이트가 이미 앞에 있습니다.";
    }
    p.inPlay.push(card);
    log(state, `${p.name} 다이너마이트를 앞에 놓습니다.`);
  } else if (kind === "jail" && target) {
    target.inPlay.push(card);
    log(state, `${p.name} → ${target.name} 감옥!`);
    recordPublic(state, seat, "jail", target.seat);
    if (suspicionOf(state, target.seat) >= 3)
      addSuspicion(state, seat, -1);
    else if (suspicionOf(state, target.seat) <= -1)
      addSuspicion(state, seat, 1);
  } else if (kind === "beer") {
    state.discard.push(card);
    p.life = Math.min(p.maxLife, p.life + 1);
    log(state, `${p.name} 맥주로 체력 회복 → ${p.life}`);
  } else if (kind === "saloon") {
    state.discard.push(card);
    const sheriff = state.players.find((q) => q.role === "sheriff");
    const sheriffWounded = !!(sheriff && sheriff.alive && sheriff.life < sheriff.maxLife);
    recordPublic(state, seat, "saloon", null, { sheriffWounded });
    if (sheriffWounded && seat !== sheriff.seat)
      addSuspicion(state, seat, -1);
    alivePlayers(state).forEach((q) => {
      q.life = Math.min(q.maxLife, q.life + 1);
    });
    log(state, `${p.name} 주점! 전원 체력 +1`);
  } else if (kind === "stagecoach") {
    state.discard.push(card);
    drawTo(state, seat, 2);
    log(state, `${p.name} 역마차로 2장 뽑습니다.`);
  } else if (kind === "wellsfargo") {
    state.discard.push(card);
    drawTo(state, seat, 3);
    log(state, `${p.name} 은행으로 3장 뽑습니다.`);
  } else if (kind === "store") {
    state.discard.push(card);
    const alive = alivePlayers(state).map((q) => q.seat);
    const startIdx = alive.indexOf(seat);
    const order = [...alive.slice(startIdx), ...alive.slice(0, startIdx)];
    const cards = drawCards(state, alive.length);
    if (cards.length === 0) {
      log(state, `${p.name} 잡화점! 가져갈 카드가 없습니다.`);
    } else {
      log(state, `${p.name} 잡화점! 전원이 1장씩 고릅니다.`);
      state.pending.push({ type: "store", cards, picker: order[0], queue: order.slice(1) });
    }
  } else if (kind === "indians") {
    state.discard.push(card);
    log(state, `${p.name} 인디언! 전원 뱅!을 버리거나 체력 -1`);
    recordPublic(state, seat, "indians", null);
    addSuspicion(state, seat, 1);
    /* 응답은 쓴 사람 다음 자리부터 차례 순서대로 */
    orderAfter(state, seat).forEach((t) => state.pending.push({ type: "indians", source: seat, target: t }));
  } else if (kind === "gatling") {
    state.discard.push(card);
    log(state, `${p.name} 개틀링 난사!`);
    recordPublic(state, seat, "gatling", null);
    addSuspicion(state, seat, 1);
    orderAfter(state, seat).forEach((t) => queueBang(state, seat, t));
  } else if (kind === "duel" && target) {
    state.discard.push(card);
    log(state, `★ ${p.name} → ${target.name} 결투 신청!`);
    recordPublic(state, seat, "duel", target.seat);
    suspicionForAttack(state, seat, target.seat, 2, 1);
    state.pending.push({ type: "duel", source: seat, target: target.seat, turnSeat: target.seat });
  } else if ((kind === "panic" || kind === "catbalou") && target) {
    state.discard.push(card);
    let taken = null;
    if (targetCardId !== null) {
      const ti = target.inPlay.findIndex((c) => c.id === targetCardId);
      if (ti >= 0)
        taken = target.inPlay.splice(ti, 1)[0];
    }
    if (!taken && target.hand.length > 0) {
      taken = target.hand.splice(Math.floor(Math.random() * target.hand.length), 1)[0];
    }
    if (!taken && target.inPlay.length > 0) {
      taken = target.inPlay.splice(Math.floor(Math.random() * target.inPlay.length), 1)[0];
    }
    recordPublic(state, seat, kind, target.seat);
    if (target.role === "sheriff")
      addSuspicion(state, seat, 2);
    else if (suspicionOf(state, target.seat) <= -2)
      addSuspicion(state, seat, 1);
    if (taken) {
      if (kind === "panic") {
        p.hand.push(taken);
        log(state, `${p.name} 패닉! ${target.name}의 카드 1장을 가져갑니다.`);
      } else {
        state.discard.push(taken);
        log(state, `${p.name} 캣 발루! ${target.name}의 카드 1장을 버리게 합니다.`);
      }
    }
  } else {
    p.hand.push(card);
    return "쓸 수 없는 카드입니다.";
  }
  checkSuzy(state);
  settle(state);
  touchDecision(state);
  return null;
}
function respond(state, seat, cardId) {
  const pd = state.pending[0];
  if (!pd || pendingSeat(pd) !== seat)
    return "지금 응답할 차례가 아닙니다.";
  const p = playerAt(state, seat);
  if (!p)
    return "없는 플레이어입니다.";
  const takeCard = (kinds) => {
    if (cardId === null)
      return null;
    const idx = p.hand.findIndex((c) => c.id === cardId && kinds.includes(c.kind));
    if (idx < 0)
      return null;
    return p.hand.splice(idx, 1)[0];
  };
  const bangKinds = p.characterId === "janet" ? ["bang", "missed"] : ["bang"];
  const missedKinds = p.characterId === "janet" ? ["missed", "bang"] : ["missed"];
  if (pd.type === "bang") {
    if (cardId !== null) {
      const c = takeCard(missedKinds);
      if (!c)
        return "빗나감! 카드가 필요합니다.";
      state.discard.push(c);
      pd.needed -= 1;
      log(state, `${p.name} 빗나감!으로 피했습니다.`);
      if (pd.needed <= 0)
        state.pending.shift();
    } else {
      state.pending.shift();
      loseLife(state, seat, 1, pd.source, "뱅! 명중");
    }
  } else if (pd.type === "indians") {
    if (cardId !== null) {
      const c = takeCard(bangKinds);
      if (!c)
        return "뱅! 카드가 필요합니다.";
      state.discard.push(c);
      log(state, `${p.name} 뱅!을 버리고 인디언을 막았습니다.`);
      state.pending.shift();
    } else {
      state.pending.shift();
      loseLife(state, seat, 1, pd.source, "인디언 공격");
    }
  } else if (pd.type === "duel") {
    if (cardId !== null) {
      const c = takeCard(bangKinds);
      if (!c)
        return "뱅! 카드가 필요합니다.";
      state.discard.push(c);
      log(state, `${p.name} 결투에서 뱅!을 냅니다.`);
      pd.turnSeat = pd.turnSeat === pd.source ? pd.target : pd.source;
      if (!playerAt(state, pd.turnSeat).alive)
        state.pending.shift();
    } else {
      const winner = pd.turnSeat === pd.source ? pd.target : pd.source;
      state.pending.shift();
      log(state, `${p.name} 결투에서 졌습니다.`);
      loseLife(state, seat, 1, winner, "결투 패배");
    }
  } else if (pd.type === "beerSave") {
    if (cardId !== null) {
      const c = takeCard(["beer"]);
      if (!c)
        return "맥주 카드가 필요합니다.";
      state.discard.push(c);
      p.life += 1;
      log(state, `${p.name} 맥주로 버팁니다! 체력 ${p.life}`);
      if (p.life > 0)
        state.pending.shift();
    } else {
      state.pending.shift();
      die(state, seat, pd.source);
    }
  } else {
    return "응답할 수 없는 상황입니다.";
  }
  checkSuzy(state);
  settle(state);
  touchDecision(state);
  return null;
}
function storePick(state, seat, cardId) {
  const pd = state.pending[0];
  if (!pd || pd.type !== "store" || pd.picker !== seat)
    return "지금 고를 차례가 아닙니다.";
  if (pd.cards.length === 0) {
    state.pending.shift();
    settle(state);
    touchDecision(state);
    return null;
  }
  const idx = pd.cards.findIndex((c) => c.id === cardId);
  if (idx < 0)
    return "없는 카드입니다.";
  const card = pd.cards.splice(idx, 1)[0];
  playerAt(state, seat).hand.push(card);
  log(state, `${playerAt(state, seat).name} 잡화점에서 ${CARD_DEFS[card.kind].name}을(를) 가져갑니다.`);
  let next = pd.queue.shift();
  while (next !== undefined && !playerAt(state, next).alive)
    next = pd.queue.shift();
  if (next === undefined || pd.cards.length === 0) {
    state.discard.push(...pd.cards);
    state.pending.shift();
  } else {
    pd.picker = next;
  }
  settle(state);
  touchDecision(state);
  return null;
}
function drawChoice(state, seat, choice) {
  const pd = state.pending[0];
  if (!pd || pd.type !== "drawChoice" || pd.seat !== seat)
    return "지금 뽑을 차례가 아닙니다.";
  const p = playerAt(state, seat);
  if (!p)
    return "없는 플레이어입니다.";
  if (!choice || typeof choice !== "object")
    choice = {};
  if (pd.mode === "jesse") {
    if (choice.fromSeat !== null && choice.fromSeat !== undefined) {
      if (!Number.isInteger(choice.fromSeat) || choice.fromSeat === seat)
        return "그 사람에게서 뽑을 수 없습니다.";
      const from = playerAt(state, choice.fromSeat);
      if (!from || !from.alive || from.hand.length === 0)
        return "그 사람에게서 뽑을 수 없습니다.";
      p.hand.push(from.hand.splice(Math.floor(Math.random() * from.hand.length), 1)[0]);
      log(state, `${p.name}(제시 존스) ${from.name}의 손패 1장을 뽑습니다.`);
      drawTo(state, seat, 1);
    } else {
      drawTo(state, seat, 2);
    }
  } else if (pd.mode === "pedro") {
    if (choice.takeDiscard && state.discard.length > 0) {
      p.hand.push(state.discard.pop());
      log(state, `${p.name}(페드로 라미레즈) 버린 카드 더미에서 뽑습니다.`);
      drawTo(state, seat, 1);
    } else {
      drawTo(state, seat, 2);
    }
  } else {
    const keepIds = choice.kitKeepIds ?? [];
    /* 덱과 버린 더미를 합쳐도 3장이 안 되면 있는 만큼만 고른다.
       2장을 강제하면 고를 카드가 모자랄 때 차례가 영원히 멈춘다. */
    const keepCount = Math.min(2, pd.kitCards.length);
    if (keepIds.length !== keepCount)
      return `${keepCount}장을 골라주세요.`;
    const keep = pd.kitCards.filter((c) => keepIds.includes(c.id));
    if (keep.length !== keepCount)
      return `${keepCount}장을 골라주세요.`;
    const rest = pd.kitCards.filter((c) => !keepIds.includes(c.id));
    p.hand.push(...keep);
    state.deck.push(...rest);
    log(state, `${p.name}(킷 칼슨) ${pd.kitCards.length}장 중 ${keepCount}장을 골랐습니다.`);
  }
  state.pending.shift();
  settle(state);
  touchDecision(state);
  return null;
}
function sidHeal(state, seat, cardIds) {
  const p = playerAt(state, seat);
  if (!p || !p.alive)
    return "없는 플레이어입니다.";
  if (p.characterId !== "sid")
    return "시드 케첨만 쓸 수 있습니다.";
  /* 시드 케첨은 차례와 상관없이 언제든 회복할 수 있다.
     쓰러지기 직전(맥주 대기 중)에도 카드 2장으로 버틸 수 있다. */
  if (state.status !== "playing")
    return "게임 중에만 쓸 수 있습니다.";
  if (p.life >= p.maxLife)
    return "이미 체력이 가득합니다.";
  if (!Array.isArray(cardIds) || cardIds.length !== 2)
    return "카드 2장을 골라주세요.";
  const cards = cardIds.map((id) => p.hand.find((c) => c.id === id));
  if (cards.some((c) => !c) || new Set(cardIds).size !== cardIds.length)
    return "없는 카드이거나 중복 선택한 카드입니다.";
  p.hand = p.hand.filter((c) => !cardIds.includes(c.id));
  state.discard.push(...cards);
  p.life += 1;
  log(state, `${p.name}(시드 케첨) 카드 2장을 버리고 체력 회복 → ${p.life}`);
  if (p.life > 0)
    state.pending = state.pending.filter((pd) => !(pd.type === "beerSave" && pd.seat === seat));
  checkSuzy(state);
  settle(state);
  touchDecision(state);
  return null;
}
function endTurn(state, seat) {
  if (state.current !== seat || state.phase !== "play" || state.pending.length > 0) {
    return "지금 차례를 마칠 수 없습니다.";
  }
  const p = playerAt(state, seat);
  if (p.hand.length > p.life) {
    state.phase = "discard";
    log(state, `${p.name} 손패를 ${p.life}장으로 줄여야 합니다.`);
    touchDecision(state);
    return null;
  }
  nextTurn(state);
  return null;
}
function discardDown(state, seat, cardIds) {
  if (state.current !== seat || state.phase !== "discard")
    return "지금 버릴 차례가 아닙니다.";
  const p = playerAt(state, seat);
  if (!p)
    return "없는 플레이어입니다.";
  if (!Array.isArray(cardIds))
    return "버릴 카드를 골라주세요.";
  const excess = p.hand.length - p.life;
  if (excess <= 0) {
    /* 버릴 카드가 없으면 그대로 차례를 넘긴다. */
    if (cardIds.length !== 0)
      return "버릴 카드가 없습니다.";
    checkSuzy(state);
    nextTurn(state);
    return null;
  }
  if (cardIds.length !== excess)
    return `${excess}장을 버려야 합니다.`;
  if (new Set(cardIds).size !== cardIds.length)
    return "같은 카드를 중복해서 버릴 수 없습니다.";
  const cards = cardIds.map((id) => p.hand.find((c) => c.id === id));
  if (cards.some((c) => !c))
    return "없는 카드입니다.";
  p.hand = p.hand.filter((c) => !cardIds.includes(c.id));
  state.discard.push(...cards);
  log(state, `${p.name} 카드 ${excess}장을 버립니다.`);
  checkSuzy(state);
  nextTurn(state);
  return null;
}
function isAiTurn(state, seat) {
  const p = playerAt(state, seat);
  return p.alive && (p.kind === "ai" || p.aiControl);
}
/* 공개 행동만으로 본 적대감. 숨은 역할은 보지 않는다.
   양수면 적, 음수면 아군 쪽으로 추정한다. */
function hostility(state, seat, target) {
  const me = playerAt(state, seat);
  const tp = playerAt(state, target);
  if (!me || !tp)
    return 0;
  const aliveCount = alivePlayers(state).length;
  if (tp.role === "sheriff") {
    if (me.role === "outlaw")
      return 10;
    if (me.role === "renegade")
      return aliveCount <= 2 ? 12 : aliveCount === 3 ? 3 : -4;
    return -12;
  }
  let ev = suspicionOf(state, target);
  for (const e of state.publicEvents || []) {
    if (e.actor !== target)
      continue;
    if (e.kind === "saloon" && e.sheriffWounded)
      ev -= 0.7;
    if (e.target !== null && e.target !== undefined && e.target !== target &&
        ["bang", "duel", "jail", "panic", "catbalou"].includes(e.kind)) {
      const tSusp = suspicionOf(state, e.target);
      if (tSusp >= 3)
        ev -= 0.8;
      else if (tSusp <= -2)
        ev += 0.8;
    }
  }
  const lawLean = Math.max(-1, Math.min(1, -ev / 4));
  switch (me.role) {
    case "sheriff":
    case "deputy":
      return -lawLean * 8 + (tp.life <= 1 && lawLean < 0.45 ? 2 : 0);
    case "outlaw":
      return lawLean * 8 + (tp.life <= 1 && lawLean > -0.45 ? 2 : 0);
    case "renegade":
      return aliveCount <= 3 ? 5 : 3 + (tp.life >= 4 ? 1 : 0);
    default:
      return 0;
  }
}
var cardValue = (kind) => ({
  beer: 9,
  missed: 8,
  bang: 7,
  wellsfargo: 8,
  stagecoach: 7,
  gatling: 7,
  indians: 6,
  duel: 5,
  panic: 6,
  catbalou: 5,
  store: 5,
  saloon: 6,
  jail: 6,
  dynamite: 2,
  volcanic: 7,
  schofield: 5,
  remington: 6,
  carabine: 6,
  winchester: 7,
  scope: 5,
  mustang: 6,
  barrel: 7
})[kind];
function aiRespond(state, seat) {
  const pd = state.pending[0];
  const p = playerAt(state, seat);
  const diff = state.difficulty;
  const find = (kinds) => p.hand.find((c) => kinds.includes(c.kind));
  const bangKinds = p.characterId === "janet" ? ["bang", "missed"] : ["bang"];
  const missedKinds = p.characterId === "janet" ? ["missed", "bang"] : ["missed"];
  if (pd.type === "store") {
    const best = [...pd.cards].sort((a, b) => cardValue(b.kind) - cardValue(a.kind))[0];
    return storePick(state, seat, best ? best.id : null);
  }
  if (pd.type === "drawChoice") {
    if (pd.mode === "jesse") {
      const targets = alivePlayers(state).filter((q) => q.seat !== seat && q.hand.length > 0);
      const best = targets.sort((a, b) => hostility(state, seat, b.seat) - hostility(state, seat, a.seat))[0];
      return drawChoice(state, seat, { fromSeat: diff === "easy" ? null : best?.seat ?? null });
    } else if (pd.mode === "pedro") {
      const top = state.discard[state.discard.length - 1];
      return drawChoice(state, seat, { takeDiscard: !!top && cardValue(top.kind) >= 6 });
    } else {
      const sorted = [...pd.kitCards].sort((a, b) => cardValue(b.kind) - cardValue(a.kind));
      return drawChoice(state, seat, { kitKeepIds: sorted.slice(0, 2).map((c) => c.id) });
    }
  }
  if (pd.type === "beerSave") {
    const beer = find(["beer"]);
    if (beer && !(diff === "easy" && Math.random() < 0.15))
      return respond(state, seat, beer.id);
    if (p.characterId === "sid" && p.hand.length >= 2) {
      const sorted = [...p.hand].sort((a, b) => cardValue(a.kind) - cardValue(b.kind));
      const err = sidHeal(state, seat, [sorted[0].id, sorted[1].id]);
      if (!err)
        return null;
    }
    return respond(state, seat, null);
  }
  if (pd.type === "bang") {
    const missed = find(missedKinds);
    const missedCount = p.hand.filter((c) => missedKinds.includes(c.kind)).length;
    let use = !!missed;
    if (diff === "easy" && Math.random() < 0.3)
      use = false;
    if (diff === "hard" && pd.needed > missedCount && p.life > 1)
      use = false;
    if (diff === "hard" && p.life >= 4 && missedCount === 1 && Math.random() < 0.4)
      use = false;
    return respond(state, seat, use && missed ? missed.id : null);
  }
  if (pd.type === "indians") {
    const bang = find(bangKinds);
    const bangCount = p.hand.filter((c) => bangKinds.includes(c.kind)).length;
    let use = !!bang && (p.life <= 2 || bangCount >= 2 || diff !== "hard");
    if (diff === "easy" && Math.random() < 0.3)
      use = false;
    return respond(state, seat, use && bang ? bang.id : null);
  }
  if (pd.type === "duel") {
    const bang = find(bangKinds);
    const bangCount = p.hand.filter((c) => bangKinds.includes(c.kind)).length;
    let use = !!bang;
    if (diff === "hard" && p.life > 1 && bangCount === 1 && Math.random() < 0.35)
      use = false;
    if (diff === "easy" && Math.random() < 0.2)
      use = false;
    return respond(state, seat, use && bang ? bang.id : null);
  }
  return "알 수 없는 응답 상황입니다.";
}
function aiChooseMove(state, seat) {
  const p = playerAt(state, seat);
  const diff = state.difficulty;
  const opts = playableOptions(state, seat);
  if (opts.length === 0)
    return null;
  const moves = [];
  for (const opt of opts) {
    const kind = opt.kind;
    const asBang = kind === "bang" || kind === "missed" && p.characterId === "janet";
    if (asBang) {
      for (const t of opt.targets) {
        let score = hostility(state, seat, t);
        if (diff === "easy")
          score = Math.random() * 8 - 2;
        if (diff === "normal")
          score += Math.random() * 3 - 1;
        if (playerAt(state, t).life === 1)
          score += 3;
        moves.push({ cardId: opt.cardId, targetSeat: t, targetCardId: null, score: 20 + score });
      }
      continue;
    }
    switch (kind) {
      case "stagecoach":
      case "wellsfargo":
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: 60 });
        break;
      case "store":
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: 45 });
        break;
      case "beer":
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: p.life <= 2 ? 55 : 25 });
        break;
      case "saloon": {
        const hurtAllies = alivePlayers(state).filter((q) => q.life < q.maxLife && hostility(state, seat, q.seat) < 0).length;
        const hurtEnemies = alivePlayers(state).filter((q) => q.life < q.maxLife && hostility(state, seat, q.seat) > 4).length;
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: 20 + hurtAllies * 8 - hurtEnemies * 6 + (p.life < p.maxLife ? 15 : 0) });
        break;
      }
      case "volcanic":
      case "schofield":
      case "remington":
      case "carabine":
      case "winchester": {
        const newRange = WEAPON_RANGE[kind] ?? 1;
        const better = kind === "volcanic" || newRange > weaponRange(p);
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: better ? 58 : 5 });
        break;
      }
      case "scope":
      case "mustang":
      case "barrel":
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: 57 });
        break;
      case "dynamite":
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: diff === "easy" ? 30 : p.life >= 4 ? 35 : 8 });
        break;
      case "jail": {
        for (const t of opt.targets) {
          moves.push({ cardId: opt.cardId, targetSeat: t, targetCardId: null, score: 30 + hostility(state, seat, t) * 2 });
        }
        break;
      }
      case "panic":
      case "catbalou": {
        for (const t of opt.targets) {
          const tp = playerAt(state, t);
          const bestEquip = [...tp.inPlay].sort((a, b) => cardValue(b.kind) - cardValue(a.kind))[0];
          moves.push({
            cardId: opt.cardId,
            targetSeat: t,
            targetCardId: bestEquip && cardValue(bestEquip.kind) >= 6 ? bestEquip.id : null,
            score: 28 + hostility(state, seat, t) * 2
          });
        }
        break;
      }
      case "duel": {
        const bangCount = p.hand.filter((c) => c.kind === "bang").length;
        for (const t of opt.targets) {
          moves.push({ cardId: opt.cardId, targetSeat: t, targetCardId: null, score: 15 + hostility(state, seat, t) * 2 + bangCount * 4 });
        }
        break;
      }
      case "gatling":
      case "indians": {
        const others = alivePlayers(state).filter((q) => q.seat !== seat);
        const enemyScore = others.reduce((s, q) => s + hostility(state, seat, q.seat), 0);
        moves.push({ cardId: opt.cardId, targetSeat: null, targetCardId: null, score: 18 + enemyScore * 1.5 });
        break;
      }
      default:
        break;
    }
  }
  if (moves.length === 0)
    return null;
  moves.sort((a, b) => b.score - a.score);
  const best = moves[0];
  const threshold = diff === "easy" ? 12 : diff === "normal" ? 22 : 26;
  if (best.score < threshold)
    return null;
  if (diff === "easy" && Math.random() < 0.25)
    return pick(moves);
  return best;
}
function aiDiscard(state, seat) {
  const p = playerAt(state, seat);
  const excess = p.hand.length - p.life;
  if (excess <= 0)
    return discardDown(state, seat, []);
  const sorted = [...p.hand].sort((a, b) => cardValue(a.kind) - cardValue(b.kind));
  return discardDown(state, seat, sorted.slice(0, excess).map((c) => c.id));
}
function aiStep(state) {
  if (state.status !== "playing")
    return false;
  settle(state);
  const pd = state.pending[0];
  if (pd) {
    const seat = pendingSeat(pd);
    if (!isAiTurn(state, seat))
      return false;
    /* 응답이 거부되면 진행된 것으로 치지 않는다.
       거부된 응답을 성공으로 반환하면 같은 응답을 무한히 반복한다. */
    return aiRespond(state, seat) === null;
  }
  const seat = state.current;
  if (!isAiTurn(state, seat))
    return false;
  if (state.phase === "discard") {
    return aiDiscard(state, seat) === null;
  }
  if (state.phase !== "play")
    return false;
  const p = playerAt(state, seat);
  if (p.characterId === "sid" && p.life < p.maxLife && p.hand.length >= 3) {
    const sorted = [...p.hand].sort((a, b) => cardValue(a.kind) - cardValue(b.kind));
    if (cardValue(sorted[1].kind) <= 5 && sidHeal(state, seat, [sorted[0].id, sorted[1].id]) === null) {
      return true;
    }
  }
  const move = aiChooseMove(state, seat);
  if (!move) {
    return endTurn(state, seat) === null;
  }
  const err = playCard(state, seat, move.cardId, move.targetSeat, move.targetCardId);
  if (err) {
    return endTurn(state, seat) === null;
  }
  return true;
}

/* ===== 여기서부터 서버용 방 관리 (bang.html 방장 코드 이식) ===== */
if (process.env.BANG_INTRO_MS) GAME_INTRO_MS = Number(process.env.BANG_INTRO_MS);

function normalizeName(name) {
  var n = String(name || "").trim().replace(/\s+/g, " ");
  if (n.normalize) n = n.normalize("NFC");
  return n.toLowerCase();
}
function newPlayer(seat, name, isHost, token) {
  return { seat: seat, name: name, kind: "human", tokenHash: hashToken(token),
    isHost: !!isHost, role: null, characterId: null, life: 4, maxLife: 4,
    hand: [], inPlay: [], alive: true, aiControl: false, lastSeenAt: Date.now() };
}
var HAND_ORDER = { bang:0, missed:1, beer:2, panic:3, catbalou:4, duel:5, indians:6, gatling:7,
  stagecoach:8, wellsfargo:9, store:10, saloon:11, volcanic:20, schofield:21, remington:22,
  carabine:23, winchester:24, scope:25, mustang:26, barrel:27, jail:28, dynamite:29 };
function sortedHand(hand) {
  return hand.slice().sort(function (a, b) {
    var d = (HAND_ORDER[a.kind] != null ? HAND_ORDER[a.kind] : 15) -
            (HAND_ORDER[b.kind] != null ? HAND_ORDER[b.kind] : 15);
    return d !== 0 ? d : a.id - b.id;
  });
}
function isPlainObject(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
function validInt(v, min, max) { return Number.isInteger(v) && v >= min && v <= max; }
/* bang.html validateAct 그대로 */
function validateAct(act) {
  if (!isPlainObject(act)) return false;
  var types = { play:1, respond:1, storePick:1, drawChoice:1, sidHeal:1,
    endTurn:1, discard:1, reclaim:1, waitDecision:1 };
  if (!types[act.type]) return false;
  var allowed = {
    play:{type:1,cardId:1,targetSeat:1,targetCardId:1},
    respond:{type:1,cardId:1},
    storePick:{type:1,cardId:1},
    drawChoice:{type:1,choice:1},
    sidHeal:{type:1,cardIds:1},
    endTurn:{type:1},
    discard:{type:1,cardIds:1},
    reclaim:{type:1},
    waitDecision:{type:1,choice:1}
  }[act.type];
  var keys = Object.keys(act);
  for (var i = 0; i < keys.length; i++) if (!allowed[keys[i]]) return false;
  function cardIdOk(v) { return v === null || validInt(v, 0, 100000); }
  if (act.type === "play") {
    if (!validInt(act.cardId, 0, 100000)) return false;
    if (act.targetSeat !== undefined && act.targetSeat !== null &&
        !validInt(act.targetSeat, 0, 6)) return false;
    if (act.targetCardId !== undefined && !cardIdOk(act.targetCardId)) return false;
  }
  if (act.type === "respond" || act.type === "storePick") {
    if (act.cardId !== undefined && !cardIdOk(act.cardId)) return false;
  }
  if (act.type === "sidHeal" || act.type === "discard") {
    if (!Array.isArray(act.cardIds) || act.cardIds.length > 20) return false;
    var seen = {};
    for (var j = 0; j < act.cardIds.length; j++) {
      if (!validInt(act.cardIds[j], 0, 100000) || seen[act.cardIds[j]]) return false;
      seen[act.cardIds[j]] = 1;
    }
  }
  if (act.type === "waitDecision") {
    if (act.choice !== "wait" && act.choice !== "ai") return false;
  }
  if (act.type === "drawChoice") {
    if (!isPlainObject(act.choice)) return false;
    var ckeys = Object.keys(act.choice);
    for (var k = 0; k < ckeys.length; k++) {
      var key = ckeys[k], val = act.choice[key];
      if (key === "fromSeat") {
        if (val !== null && !validInt(val, 0, 6)) return false;
      } else if (key === "takeDiscard") {
        if (typeof val !== "boolean") return false;
      } else if (key === "kitKeepIds") {
        if (!Array.isArray(val) || val.length > 3) return false;
        var kseen = {};
        for (var m = 0; m < val.length; m++) {
          if (!validInt(val[m], 0, 100000) || kseen[val[m]]) return false;
          kseen[val[m]] = 1;
        }
      } else return false;
    }
  }
  return true;
}

class Room {
  constructor(code, totalPlayers, difficulty) {
    this.code = code;
    this.state = newRoomState(
      [5,6,7].includes(totalPlayers) ? totalPlayers : 5,
      ["easy","normal","hard"].includes(difficulty) ? difficulty : "normal");
    this.members = new Map();       // connId -> {send, seat, name, tokenHash}
    this.connectedSeats = new Set();
    this.chatMsgs = [];
    this.chatSeq = 0;
    this.lastAssignment = {};
    this.aiFailSig = null;
    this.aiFailCount = 0;
    this.createdAt = Date.now();
    this.lastActiveAt = Date.now();
    this.tickTimer = setInterval(() => {
      try { if (this.advance()) this.broadcast(); }
      catch (e) { console.error("[뱅] 방 틱 오류", this.code, e); }
    }, 450);
    this.tickTimer.unref();
  }
  destroy() { clearInterval(this.tickTimer); }
  humanCount() { return this.state.players.filter(p => p.kind === "human").length; }
  connectedHumanCount() {
    return this.state.players.filter(p => p.kind === "human" && this.connectedSeats.has(p.seat)).length;
  }
  /* 방장이 없거나 끊겼으면 연결된 사람 중 첫 번째에게 권한을 넘긴다 */
  ensureHost() {
    const st = this.state;
    const cur = st.players.find(p => p.isHost);
    if (cur && this.connectedSeats.has(cur.seat)) return;
    const next = st.players.find(p => p.kind === "human" && this.connectedSeats.has(p.seat));
    if (!next) return;
    st.players.forEach(p => { p.isHost = (p === next); });
  }
  addChat(seat, name, text) {
    this.chatSeq += 1;
    this.chatMsgs.push({ id: this.chatSeq, seat: seat, name: name, text: text });
    if (this.chatMsgs.length > 120) this.chatMsgs = this.chatMsgs.slice(-120);
  }
  /* bang.html guestHello 이식. 반환: {seat} 또는 {reject: 문구} */
  hello(connId, send, nameRaw, seatToken) {
    const st = this.state;
    const name = String(nameRaw || "손님").trim().slice(0, 12) || "손님";
    const hash = hashToken(seatToken);
    let seat = -1;
    for (let i = 0; i < st.players.length; i++) {
      if (st.players[i].kind === "human" && st.players[i].tokenHash === hash) { seat = i; break; }
    }
    if (seat < 0 && st.players.some(q => q.kind === "human" &&
        normalizeName(q.name) === normalizeName(name))) {
      return { reject: st.status === "lobby"
        ? "이미 사용 중인 이름이야. 다른 이름으로 들어와줘."
        : "같은 이름의 자리가 이미 있어. 원래 기기에서 다시 들어오면 자리로 돌아올 수 있고, 다른 이름으로 들어오면 관전할 수 있어." };
    }
    if (seat >= 0) {
      const p = st.players[seat];
      p.tokenHash = hash; p.lastSeenAt = Date.now();
      if (normalizeName(p.name) !== normalizeName(name) &&
          !st.players.some(q => q !== p && q.kind === "human" &&
            normalizeName(q.name) === normalizeName(name)))
        p.name = name;
      if (p.aiControl && st.status === "playing") {
        p.aiControl = false;
        log(st, p.name + "이(가) 자리로 돌아왔습니다.");
      }
    } else if (st.status === "lobby") {
      if (this.humanCount() >= 7) return { reject: "방이 가득 찼어 (최대 7명)." };
      seat = st.players.length;
      st.players.push(newPlayer(seat, name, this.humanCount() === 0, seatToken));
    } else {
      seat = -1; /* 게임 중 새 접속은 관전 */
      const spectators = [...this.members.values()].filter(m => m.seat < 0).length;
      if (spectators >= 16) return { reject: "관전 자리가 가득 찼어." };
    }
    /* 같은 자리의 옛 연결은 교체한다 */
    for (const [id, m] of [...this.members]) {
      if (id !== connId && (m.tokenHash === hash || (seat >= 0 && m.seat === seat))) this.members.delete(id);
    }
    this.members.set(connId, { send: send, seat: seat, name: name, tokenHash: hash });
    if (seat >= 0) this.connectedSeats.add(seat);
    this.lastActiveAt = Date.now();
    this.ensureHost();
    this.broadcast();
    return { seat: seat };
  }
  /* bang.html guestLeft 이식 + 방장 승계. explicit=true면 나가기 버튼(bye) */
  leave(connId, explicit) {
    const m = this.members.get(connId);
    if (!m) return;
    this.members.delete(connId);
    const st = this.state;
    const seat = m.seat;
    this.lastActiveAt = Date.now();
    if (seat < 0) { this.broadcast(); return; }
    if ([...this.members.values()].some(x => x.seat === seat)) return;
    this.connectedSeats.delete(seat);
    if (st.status === "lobby") {
      const name = st.players[seat] ? st.players[seat].name : "";
      st.players = st.players.filter(p => p.seat !== seat);
      st.players.forEach((p, i) => { p.seat = i; });
      for (const x of this.members.values()) if (x.seat > seat) x.seat -= 1;
      const remap = new Set();
      this.connectedSeats.forEach(s => remap.add(s > seat ? s - 1 : s));
      this.connectedSeats = remap;
      if (name) this.addChat(-1, "알림", name + "이(가) 대기실을 나갔어.");
    } else if (st.status === "playing") {
      const p = st.players[seat];
      if (p && p.alive) log(st, p.name + "의 연결이 끊겼습니다. 방 코드로 다시 들어오면 자리로 돌아올 수 있습니다.");
    }
    this.ensureHost();
    this.broadcast();
  }
  /* bang.html hostStart 이식 (관전자 승격 + 자리 섞인 뒤 연결 자리 재매칭) */
  start(connId) {
    const st = this.state;
    const m = this.members.get(connId);
    if (!m || m.seat < 0) return "자리부터 잡아줘.";
    const me = st.players[m.seat];
    if (!me || !me.isHost) return "방장만 시작할 수 있어.";
    if (st.status === "playing") return "이미 게임 중이야.";
    for (const peer of [...this.members.values()]) {
      if (peer.seat >= 0) continue;
      const humans = st.players.filter(p => p.kind === "human");
      if (humans.some(p => p.tokenHash === peer.tokenHash)) continue;
      const n = peer.name || "";
      const duplicate = st.players.some(p => p.kind === "human" &&
        normalizeName(p.name) === normalizeName(n));
      if (duplicate) {
        peer.send({ k: "notice", text: "같은 이름의 플레이어가 있어 이번 판에는 낄 수 없어. 이름을 바꿔 다시 들어와줘." });
        continue;
      }
      if (!n.trim() || humans.length >= 7) {
        peer.send({ k: "notice", text: "자리가 가득 차서 이번 판도 관전이야." });
        continue;
      }
      const seat = humans.length;
      const np = newPlayer(seat, n, false, "spectator");
      np.tokenHash = peer.tokenHash;
      st.players.push(np);
      peer.seat = seat;
      this.connectedSeats.add(seat);
      this.addChat(-1, "알림", n + "이(가) 다음 판에 참가해.");
    }
    lastAssignment = this.lastAssignment;
    startGame(st);
    this.lastAssignment = lastAssignment;
    /* 자리 순서가 섞였으므로 토큰 해시로 연결 자리 번호를 다시 맞춘다 */
    this.connectedSeats = new Set();
    for (const peer of this.members.values()) {
      if (peer.seat < 0) continue;
      const found = st.players.find(pl => pl.kind === "human" && pl.tokenHash === peer.tokenHash);
      if (found) { peer.seat = found.seat; this.connectedSeats.add(found.seat); }
      else peer.seat = -1;
    }
    this.ensureHost();
    this.lastActiveAt = Date.now();
    this.broadcast();
    return null;
  }
  settings(connId, total, diff) {
    const st = this.state;
    const m = this.members.get(connId);
    if (!m || m.seat < 0 || st.status !== "lobby") return;
    const me = st.players[m.seat];
    if (!me || !me.isHost) return;
    if (![5,6,7].includes(total) || !["easy","normal","hard"].includes(diff)) return;
    st.totalPlayers = total; st.difficulty = diff;
    this.broadcast();
  }
  chat(connId, textRaw) {
    const m = this.members.get(connId);
    if (!m || m.seat < 0 || !this.state.players[m.seat]) return;
    const text = String(textRaw || "").trim().slice(0, 200);
    if (!text) return;
    this.addChat(m.seat, this.state.players[m.seat].name, text);
    this.lastActiveAt = Date.now();
    this.broadcast();
  }
  act(connId, act) {
    const m = this.members.get(connId);
    if (!m || m.seat < 0) return;
    if (!validateAct(act)) return;
    const err = this.applyAct(m.seat, act);
    if (err) m.send({ k: "notice", text: err });
    else this.broadcast();
  }
  applyAct(seat, act) {
    const st = this.state;
    if (!Number.isInteger(seat) || seat < 0 || seat >= st.players.length) return null;
    let err = null;
    try { err = this.applyActInner(seat, act); }
    catch (e) { console.error("[뱅] 행동 처리 중 오류", e); err = "행동을 처리하지 못했어. 다시 눌러줘."; }
    if (!err) this.lastActiveAt = Date.now();
    return err;
  }
  /* bang.html applyActInner 이식. waitDecision은 방장이 연결 끊긴 차례인
     사람을 바로 AI에게 맡기는 경우(force-ai)도 받는다. */
  applyActInner(seat, act) {
    const st = this.state;
    let err = null;
    if (st.introUntil && st.introUntil > Date.now()) err = "곧 시작해. 역할부터 확인해줘.";
    else if (act.type === "play") err = playCard(st, seat, act.cardId, act.targetSeat, act.targetCardId);
    else if (act.type === "respond") err = respond(st, seat, act.cardId);
    else if (act.type === "storePick") err = storePick(st, seat, act.cardId);
    else if (act.type === "drawChoice") err = drawChoice(st, seat, act.choice || {});
    else if (act.type === "sidHeal") err = sidHeal(st, seat, act.cardIds || []);
    else if (act.type === "endTurn") err = endTurn(st, seat);
    else if (act.type === "discard") err = discardDown(st, seat, act.cardIds || []);
    else if (act.type === "reclaim") {
      const p = st.players[seat];
      if (p && p.aiControl) { p.aiControl = false; log(st, p.name + "이(가) 자리로 돌아왔습니다."); }
    }
    else if (act.type === "waitDecision") {
      const host = st.players.find(p => p.isHost);
      const idleSeat = st.waitPrompt ? st.waitPrompt.seat : decisionSeatOf(st);
      const idle = idleSeat !== null && idleSeat !== undefined ? st.players[idleSeat] : null;
      const canForce = !st.waitPrompt && idle && idle.kind === "human" &&
        !idle.aiControl && !this.connectedSeats.has(idle.seat);
      if (host && host.seat === seat && idle && seat !== idle.seat &&
          (st.waitPrompt || canForce)) {
        if (act.choice === "ai") {
          idle.aiControl = true;
          log(st, idle.name + " 대신 AI가 움직입니다. 돌아오면 자리를 되찾을 수 있습니다.");
          st.nextAiAt = Date.now() + 600;
        } else {
          st.decisionSince = Date.now();
          log(st, idle.name + "를 더 기다리기로 했습니다.");
        }
        st.waitPrompt = null;
      }
    }
    return err;
  }
  aiStateSig() {
    const st = this.state;
    return JSON.stringify([st.status, st.current, st.phase, st.startStep,
      st.bangUsed, st.pending, st.deck.length, st.discard.length, st.log.length,
      st.players.map(p => [p.alive, p.life,
        p.hand.map(c => c.id), p.inPlay.map(c => c.id)])]);
  }
  aiRecover() {
    const st = this.state;
    const seat = decisionSeatOf(st);
    if (seat === null || seat === undefined) return "복구할 차례가 없습니다.";
    const p = st.players[seat];
    if (!p || !p.alive || (p.kind !== "ai" && !p.aiControl)) return "AI 차례가 아닙니다.";
    const pd = st.pending[0];
    if (pd) {
      if (pd.type === "store")
        return storePick(st, seat, pd.cards.length ? pd.cards[0].id : null);
      if (pd.type === "drawChoice") {
        if (pd.mode === "jesse") return drawChoice(st, seat, { fromSeat: null });
        if (pd.mode === "pedro") return drawChoice(st, seat, { takeDiscard: false });
        return drawChoice(st, seat, { kitKeepIds: pd.kitCards.slice(0, 2).map(c => c.id) });
      }
      if (pd.type === "bang" || pd.type === "indians" || pd.type === "duel" || pd.type === "beerSave")
        return respond(st, seat, null);
      return "알 수 없는 대기 상황입니다.";
    }
    if (st.phase === "discard") return aiDiscard(st, seat);
    if (st.phase === "play") return endTurn(st, seat);
    return "복구할 수 있는 단계가 아닙니다.";
  }
  /* bang.html advance 이식 (document.hidden 멈춤만 제거) */
  advance() {
    const st = this.state;
    if (st.status !== "playing") return false;
    const now = Date.now();
    let changed = false;
    if (st.introUntil) {
      if (now < st.introUntil) return false;
      st.introUntil = 0;
      st.decisionSince = now;
      st.waitPrompt = null;
      st.nextAiAt = Math.max(st.nextAiAt || 0, now + 650);
      return true;
    }
    settle(st);
    const humans = st.players.filter(p => p.kind === "human");
    const decision = decisionSeatOf(st);
    if (humans.length >= 2 && decision !== null) {
      const dp = st.players[decision];
      if (dp && dp.kind === "human" && !dp.aiControl && dp.alive) {
        if (!st.waitPrompt && now - st.decisionSince > TURN_LIMIT_MS) {
          st.waitPrompt = { seat: decision, since: now };
          log(st, dp.name + "의 차례가 60초를 넘겼습니다.");
          changed = true;
        } else if (st.waitPrompt && st.waitPrompt.seat === decision &&
                   now - st.waitPrompt.since > TURN_LIMIT_MS) {
          dp.aiControl = true; st.waitPrompt = null; st.nextAiAt = now + 600;
          log(st, dp.name + " 대신 AI가 움직입니다. 돌아오면 자리를 되찾을 수 있습니다.");
          changed = true;
        }
      }
    }
    const seat = decisionSeatOf(st);
    if (seat !== null && seat !== undefined) {
      const p = st.players[seat];
      if (p && (p.kind === "ai" || p.aiControl) && p.alive && now >= st.nextAiAt) {
        const sigBefore = this.aiStateSig();
        let progressed = false;
        try {
          aiStep(st);
          progressed = this.aiStateSig() !== sigBefore;
        } catch (e) {
          console.error("[뱅] AI 진행 중 오류", e);
          progressed = this.aiStateSig() !== sigBefore;
        }
        if (progressed) {
          this.aiFailSig = null; this.aiFailCount = 0;
          st.nextAiAt = now + AI_PACE_MS; changed = true;
        } else {
          const sigNow = this.aiStateSig();
          if (sigNow === this.aiFailSig) this.aiFailCount++;
          else { this.aiFailSig = sigNow; this.aiFailCount = 1; }
          if (this.aiFailCount <= 3) {
            let recErr = null;
            try { recErr = this.aiRecover(); }
            catch (e) { recErr = e; console.error("[뱅] AI 복구 중 오류", e); }
            if (recErr) console.error("[뱅] AI 복구 실패", recErr);
            if (this.aiStateSig() !== sigNow) { this.aiFailSig = null; this.aiFailCount = 0; }
            st.nextAiAt = now + AI_PACE_MS;
          } else {
            console.error("[뱅] AI 진행이 반복해서 막혀 잠시 쉬고 다시 시도합니다.",
              { seat: seat, phase: st.phase, pending: st.pending[0] ? st.pending[0].type : null });
            this.aiFailSig = null; this.aiFailCount = 0;
            st.nextAiAt = now + AI_PACE_MS * 4;
          }
          changed = true;
        }
      }
    }
    return changed;
  }
  /* bang.html buildView 이식. mode는 클라이언트 기준 "guest"로 보낸다. */
  buildView(meSeat) {
    const st = this.state;
    const now = Date.now();
    const me = meSeat >= 0 ? st.players[meSeat] : null;
    const pd = st.pending[0] || null;
    const decision = decisionSeatOf(st);
    const humans = st.players.filter(p => p.kind === "human");
    const host = st.players.find(p => p.isHost);
    let waitPrompt = null;
    if (st.waitPrompt) {
      const idleSeat = st.waitPrompt.seat;
      const canDecide = !!(host && meSeat === host.seat && me && me.kind === "human" && meSeat !== idleSeat);
      waitPrompt = { seat: idleSeat,
        name: st.players[idleSeat] ? st.players[idleSeat].name : "",
        canDecide: canDecide, endsAt: st.waitPrompt.since + TURN_LIMIT_MS,
        secondsLeft: Math.max(0, Math.ceil((TURN_LIMIT_MS - (now - st.waitPrompt.since)) / 1000)) };
    }
    const roleVisible = (p) =>
      st.status === "finished" || !p.alive || p.role === "sheriff" || p.seat === meSeat;
    return {
      status: st.status, totalPlayers: st.totalPlayers, difficulty: st.difficulty,
      meSeat: meSeat, isHost: !!(me && me.isHost), mode: "guest", netVersion: NET_VERSION,
      players: st.players.map(p => ({
        seat: p.seat, name: p.name, kind: p.kind, isHost: p.isHost,
        transport: p.kind === "ai" ? null : this.connectedSeats.has(p.seat) ? "relay" : "off",
        characterId: p.characterId,
        characterName: p.characterId ? characterById(p.characterId).name : null,
        ability: p.characterId ? characterById(p.characterId).ability : null,
        life: p.life, maxLife: p.maxLife, handCount: p.hand.length, inPlay: p.inPlay,
        alive: p.alive, role: roleVisible(p) ? p.role : null, aiControl: p.aiControl,
        connected: p.kind === "ai" || this.connectedSeats.has(p.seat),
        distanceFromMe: (me && me.alive && p.alive && p.seat !== meSeat)
          ? distance(st, meSeat, p.seat) : null
      })),
      myHand: me ? sortedHand(me.hand) : [], myRole: me ? me.role : null,
      current: st.current, phase: st.phase, turnCount: st.turnCount,
      gameSeq: st.gameSeq || 0,
      introMsLeft: st.status === "playing" ? Math.max(0, (st.introUntil || 0) - now) : 0,
      pending: pd ? { type: pd.type,
        source: ("source" in pd) ? pd.source : null,
        target: ("target" in pd) ? pd.target : null,
        turnSeat: pd.type === "duel" ? pd.turnSeat : null,
        needed: pd.type === "bang" ? pd.needed : null,
        picker: pd.type === "store" ? pd.picker : null,
        mode: pd.type === "drawChoice" ? pd.mode : null,
        storeCards: pd.type === "store" ? pd.cards : [],
        kitCards: (pd.type === "drawChoice" && pd.seat === meSeat) ? pd.kitCards : [],
        responder: pendingSeat(pd) } : null,
      playable: meSeat >= 0 ? playableOptions(st, meSeat) : [],
      checkEvents: st.checkEvents ? st.checkEvents.slice(-8) : [],
      log: st.log.slice(-60),
      fullLog: st.log.slice(-300),
      winner: st.winner, winnerSeats: st.winnerSeats,
      deckCount: st.deck.length,
      discardTop: st.discard.length ? st.discard[st.discard.length - 1] : null,
      decisionSeat: decision,
      decisionSecondsLeft: (decision !== null && humans.length >= 2 && st.players[decision] &&
        st.players[decision].kind === "human" && !st.players[decision].aiControl)
        ? Math.max(0, Math.ceil((TURN_LIMIT_MS - (now - st.decisionSince)) / 1000)) : null,
      decisionEndsAt: (decision !== null && humans.length >= 2 && st.players[decision] &&
        st.players[decision].kind === "human" && !st.players[decision].aiControl)
        ? st.decisionSince + TURN_LIMIT_MS : null,
      waitPrompt: waitPrompt,
      chat: this.chatMsgs.slice(-60)
    };
  }
  broadcast() {
    for (const m of this.members.values()) {
      try { m.send({ k: "view", code: this.code, view: this.buildView(m.seat) }); }
      catch (e) { /* 닫히는 중 */ }
    }
  }
}

module.exports = { Room, NET_VERSION, validateAct };
