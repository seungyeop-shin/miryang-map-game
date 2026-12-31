// 길 따라 되찾기: pick the next hex on the map, win a short fight in it, open its chest, and reach the king before the days run out. Rules only; no drawing.
export const A = 430, B = 560, START = "242,214", GOAL = "233,213", DAYS = 14; // A, B: half the width and height of a battlefield
const EASY = 0.78, REST = 0.1; // how hard the foe hits; how much of his health comes back with every hex won
const T = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// seven weapons. cd: seconds between blows, d: how hard, r: how far, wide: half the angle it covers, push: how far it throws, skin: how much of a hit he feels, run: how fast he walks, type: cut | stab | blunt
export const ARMS = {
  fist: { name: "권", full: "권법", type: "blunt", say: "짧지만 가장 빠르다", art: "백보신권", tell: "주먹의 힘이 먼 곳에서 터집니다", cd: 0.3, d: 11, r: 100, wide: 1, push: 70, hp: 115, skin: 0.56, run: 1.08 },
  sword: { name: "검", full: "검법", type: "cut", say: "고르게 강하다", art: "매화검", tell: "칼끝이 곳곳에서 꽃잎처럼 번뜩입니다", cd: 0.52, d: 15, r: 128, wide: 1.25, push: 110, hp: 105, skin: 0.62, run: 1 },
  glaive: { name: "도", full: "도법", type: "cut", say: "느리고 넓게, 크게 벤다", art: "반월참", tell: "반달 칼기운이 앞을 모두 벱니다", cd: 0.82, d: 28, r: 148, wide: 1.5, push: 160, hp: 118, skin: 0.56, run: 0.95 },
  spear: { name: "창", full: "창법", type: "stab", say: "한 줄로 길게 꿰뚫는다", art: "투창", tell: "던진 창이 끝까지 꿰뚫습니다", cd: 0.5, d: 20, r: 196, wide: 0.3, push: 120, hp: 102, skin: 0.84, run: 1 },
  axe: { name: "도끼", full: "부법", type: "blunt", say: "가장 느리고 가장 아프다", art: "지진", tell: "땅을 내리쳐 둘레를 뒤흔듭니다", cd: 0.98, d: 31, r: 120, wide: 4, push: 230, hp: 124, skin: 0.56, run: 0.92 },
  bow: { name: "활", full: "궁술", type: "stab", say: "가장 멀리 쏜다. 몸은 약하다", art: "벽력시", tell: "화약 화살이 날아가 크게 터집니다", cd: 0.5, d: 19, r: 330, wide: 0, push: 77, hp: 92, skin: 1.12, run: 1 },
  knife: { name: "비도", full: "투법", type: "stab", say: "세 자루씩 던지며 재빨리 움직인다", art: "만천화우", tell: "비도가 사방으로 퍼집니다", cd: 0.4, d: 8, r: 235, wide: 0, push: 40, hp: 90, skin: 1.12, run: 1.16 },
};
export const TYPE = { cut: "베기", stab: "찌르기", blunt: "치기" };
export const WEAK = { toad: ["cut", "blunt"], boar: ["stab", "cut"], crab: ["blunt", "stab"], chief: ["blunt", "stab"], nest: ["cut", "stab"] }; // [what hurts it more, what hurts it less]
export const FEAR = { fish: "bolt", boar: "rain", toad: "ice", crab: "bell", chief: "bell" }; // the art each kind cannot stand
const GOOD = 1.25, BAD = 0.85, DREAD = 1.4;
export const ARTS = {
  own: { name: "", say: "", cd: 4.2 },
  ice: { name: "얼음골 서리", say: "적을 얼립니다", cd: 4 }, wave: { name: "밀양강 물결", say: "적을 밀어내고 적십니다", cd: 4.6 }, bolt: { name: "마른벼락", say: "젖은 적에게 두 배", cd: 3 },
  orb: { name: "어검술", say: "칼이 몸 둘레를 돕니다", cd: 0 }, rain: { name: "별똥불", say: "불덩이가 떨어집니다", cd: 4.4 },
  bell: { name: "돌종 울림", say: "언 적을 깨뜨려 세 배", cd: 5, home: "만어산" }, wind: { name: "황금 들바람", say: "적을 한데 끌어모아 휘감습니다", cd: 5.4, home: "하남들" }, moon: { name: "월영참", say: "달빛 칼기운이 여러 갈래로 나갑니다", cd: 3.6, home: "월연대" },
  step: { name: "축지보", say: "발이 빨라지고, 지나간 자리의 바람이 벱니다", cd: 0, home: "밀양역" }, heal: { name: "홍과 운기", say: "붉은 기운이 돌며 체력을 채웁니다", cd: 6, home: "삼랑진" },
};
export const COMMON = ["ice", "wave", "bolt", "orb", "rain"]; // found in chests anywhere; the others only at one place
export const called = (run, k) => (k === "own" ? ARMS[run.arm].art : ARTS[k].name);
export const PLACES = {
  "240,219": { id: "berry", art: "heal", name: "삼랑진 딸기", tag: "특산물", say: "1943년, 우리나라에서 딸기 농사를 처음 시작한 곳으로 알려져 있다.", gift: "최대 체력 +40, 체력 가득" },
  "236,219": { id: "stones", art: "bell", name: "만어산 돌강", tag: "천연기념물", say: "빙하기에 비탈을 흘러내린 바위 무리. 두드리면 종소리가 난다.", gift: "공격력 +15%" },
  "240,212": { id: "paddy", art: "wind", name: "하남들", tag: "생산성", say: "낙동강과 밀양강이 실어 온 흙이 쌓여 생긴 넓은 들이다.", gift: "이길 때마다 체력 +15" },
  "234,215": { id: "rail", art: "step", name: "밀양역", tag: "교통", say: "1905년 경부선이 열리면서 기차가 다니기 시작했고, 밀양은 더욱 번성했다.", gift: "기차로 시간을 아껴 3일 더" },
  "232,215": { id: "pavilion", art: "moon", name: "월연대", tag: "명승", say: "1520년 무렵 이태가 벼슬을 버리고 내려와 지은 정자.", gift: "무기가 더 넓게 나감" },
  "233,213": { id: "yeongnam", name: "영남루", tag: "국보", say: "밀양강 절벽 위에 선 누각. 2023년에 국보가 되었다.", gift: "밀양을 되찾습니다" },
};
export const GIFT = { art: ["무공", "무공 상자"], sword: ["공격력", "공격력 상자"], speed: ["빠르기", "빠르기 상자"], body: ["체력", "체력 상자"], coin: ["엽전", "엽전 상자"], rest: ["샘터", "싸움 없이 체력 +45"], chief: ["센 장수", "보물이 잘 나오는 금 상자"] };
export const TASK = { wipe: ["적을 모두 물리치세요", 20], nest: ["알집을 모두 부수세요", 20], hold: ["끝까지 버티세요", 16], guard: ["볏가리를 지키세요", 20], hunt: ["돌가재 장수를 잡으세요", 25], king: ["만어왕을 쓰러뜨리세요", 50] };
export const KIND = { wood: "숲", hill: "산", mill: "공장", farm: "들", town: "시내" };
export const FOE = { // r: how big, v: how fast
  fish: { r: 19, hp: 24, v: 104, d: 6, coin: 3, name: "돌물고기 떼" }, boar: { r: 23, hp: 46, v: 80, d: 11, coin: 5, name: "멧돼지 떼" }, toad: { r: 22, hp: 30, v: 60, d: 8, coin: 5, name: "독두꺼비 떼" }, crab: { r: 34, hp: 150, v: 58, d: 13, coin: 12, name: "돌가재" },
  chief: { r: 50, hp: 1150, v: 74, d: 17, coin: 70 }, king: { r: 74, hp: 15000, v: 66, d: 17, coin: 0 }, nest: { r: 34, hp: 210, v: 0, d: 0, coin: 14 },
};
export const random = (s) => () => ((s = (s * 16807) % 2147483647), (s - 1) / 2147483646);
export function board(F) { // the hexes of 밀양 and who touches whom
  const all = new Map(); for (const c of F.cells) if (c.city === "밀양시") all.set(c.r + "," + c.c, { ...c, key: c.r + "," + c.c, near: [] }); const l = [...all.values()]; for (const a of l) for (const b of l) if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < 130) a.near.push(b.key); return all;
}
export const TOP = 5; // 단계: each one hits harder
export function newRun(M, seed, arm, tier = 1) {
  const R = random((seed % 2147483000) + 11), gifts = ["sword", "sword", "sword", "speed", "speed", "body", "body", "coin", "coin", "rest", "chief", "chief", "art", "art", "art", "art", "art"], cells = {}; for (let i = 0; i < 9; i++) R();
  for (const [k, c] of M) { let g = gifts[Math.floor(R() * gifts.length)]; if (c.near.includes(START) && (g === "chief" || g === "rest")) g = "art"; const pick = { farm: ["guard", "guard", "wipe"], wood: ["wipe", "nest", "wipe", "hold"], hill: ["wipe", "hold", "nest"], mill: ["nest", "nest", "wipe"], town: ["hold", "guard", "wipe"] }[c.k] || ["wipe"], foe = { farm: ["boar", "fish"], wood: ["fish", "toad", "boar"], hill: ["crab", "fish", "boar"], mill: ["toad", "fish"], town: ["fish", "toad"] }[c.k] || ["fish"]; cells[k] = { gift: g, task: g === "chief" ? "hunt" : pick[Math.floor(R() * pick.length)], foe: foe[Math.floor(R() * foe.length)] }; }
  Object.assign(cells["240,212"], { task: "guard", foe: "boar" }); Object.assign(cells["240,219"], { task: "guard", foe: "fish" }); Object.assign(cells["236,219"], { task: "hunt", foe: "crab" }); Object.assign(cells["234,215"], { task: "hold", foe: "toad" }); Object.assign(cells["232,215"], { task: "nest", foe: "toad" }); Object.assign(cells[GOAL], { task: "king", foe: "fish" });
  const near = [...M.get(START).near].filter((k) => M.get(k).r <= 242); near.forEach((k, i) => { cells[k].task = "wipe"; cells[k].foe = "fish"; if (!PLACES[k]) cells[k].gift = i % 3 === 0 ? "sword" : "art"; });
  const hp = ARMS[arm].hp; return { v: 3, tier, seed, arm, hp, top: hp, atk: 1, spd: 1, coins: 0, days: DAYS, day: 0, arts: { own: 1 }, books: 0, charms: 0, luck: {}, up: { sword: 0, speed: 0, body: 0 }, has: {}, own: [START], at: START, cells, won: 0, kills: 0, over: "" };
}
export const reach = (M, run) => { const own = new Set(run.own), o = new Set(); for (const k of run.own) for (const n of M.get(k).near) if (!own.has(n)) o.add(n); return o; };
export function far(M, a, to = GOAL) { const d = new Map([[a, 0]]), q = [a]; for (const k of q) { if (k === to) return d.get(k); for (const n of M.get(k).near) if (!d.has(n)) { d.set(n, d.get(k) + 1); q.push(n); } } return 99; }
export function known(M, run) { const o = new Set(run.own), r = reach(M, run); for (const k of r) { o.add(k); for (const n of M.get(k).near) o.add(n); } return o; }
export function walk(M, run, to) { const own = new Set([...run.own, to]), from = new Map([[run.at, null]]), q = [run.at]; for (const k of q) { if (k === to) break; for (const n of M.get(k).near) if (own.has(n) && !from.has(n)) { from.set(n, k); q.push(n); } } const p = []; for (let k = to; k; k = from.get(k)) p.unshift(k); return p; }
// ---- what coins buy, and what books strengthen ----
export const price = (run, k) => { const n = run.up[k] + 1; return n >= 8 ? 0 : Math.round(60 * 1.42 ** (n - 1)); };
export function buy(run, k) { const p = price(run, k); if (!p || run.coins < p) return false; run.coins -= p; run.up[k]++; if (k === "sword") run.atk *= 1.12; if (k === "speed") run.spd *= 1.07; if (k === "body") { run.top += 12; run.hp += 12; } return true; }
export const MAX = 8, CHARM = 0.3, LUCK = 0.12; const COST = [1, 1, 2, 2, 3, 3, 4], ODDS = [1, 0.9, 0.75, 0.6, 0.5, 0.4, 0.3];
export const cost = (run, k) => COST[run.arts[k] - 1] || 0, odds = (run, k, charm) => Math.min(1, ODDS[run.arts[k] - 1] + (run.luck[k] || 0) + (charm ? CHARM : 0));
export function forge(run, k, charm, roll = Math.random()) { // books are spent either way; a miss keeps the step and makes the next try likelier
  const c = cost(run, k); if (!c || run.books < c) return null; if (charm && !run.charms) charm = false; const p = odds(run, k, charm); run.books -= c; if (charm) run.charms--; if (roll < p) { run.arts[k]++; run.luck[k] = 0; return true; } run.luck[k] = (run.luck[k] || 0) + LUCK; return false;
}
export const boxOf = (run, key) => { const c = run.cells[key]; return PLACES[key] || c.task === "hunt" ? "gold" : c.task === "wipe" ? "wood" : "silver"; }; // the harder the task, the better the chest
const GRADE = { wood: [0.65, 0.93], silver: [0.4, 0.82], gold: [0, 0.6] }, UP = { sword: [10, 16, 26], speed: [7, 11, 18], body: [12, 20, 34], coin: [90, 160, 300], book: [2, 3, 5] };
function give(run, k, g) { const n = UP[k][g]; if (k === "sword") run.atk *= 1 + n / 100; if (k === "speed") run.spd *= 1 + n / 100; if (k === "body") { run.top += n; heal(run, n + 12); } if (k === "coin") run.coins += n; if (k === "book") run.books += n; return { k, n, g }; }
const learn = (run, k) => { if (run.arts[k]) { run.books += 4; return { k: "book", n: 4, g: 2 }; } run.arts[k] = 1; return { k: "art", art: k, g: 2 }; };
export function take(run, key) { // he holds it now: what the hex itself gives, and what is in its chest → { box, items }
  const c = run.cells[key], p = PLACES[key]; run.own.push(key); run.at = key; heal(run, run.top * REST); if (run.has.paddy) heal(run, 15); if (c.gift === "rest" && !p) { heal(run, 45); return null; }
  const box = boxOf(run, key), R = random(((run.seed + (+key.slice(0, 3)) * 911 + (+key.slice(4)) * 37 + run.day * 13) % 2147483000) + 7), items = []; for (let i = 0; i < 6; i++) R();
  const grade = () => { const r = R(), [a, b] = GRADE[box]; return r < a ? 0 : r < b ? 1 : 2; }, main = (lean, sure) => { const k = sure || R() < 0.78 ? lean : ["sword", "speed", "body", "coin", "art"][Math.floor(R() * 5)]; if (k !== "art") return items.push(give(run, k, grade())); const not = COMMON.filter((a) => !run.arts[a]), have = COMMON.length - not.length; if (not.length && (!have || R() < 0.75 - have * 0.15)) items.push(learn(run, not[Math.floor(R() * not.length)])); else items.push(give(run, "book", grade())); };
  if (p) { run.has[p.id] = true; if (p.art) items.push(learn(run, p.art)); if (p.id === "berry") { run.top += 40; run.hp = run.top; } if (p.id === "stones") run.atk *= 1.15; if (p.id === "rail") run.days += 3; items.push({ k: "place", g: 1, id: p.id }); items.push(give(run, "book", 1)); }
  else { if (c.gift === "chief") { main("art"); main(["sword", "body", "speed"][Math.floor(R() * 3)]); } else main(run.own.length === 2 ? "art" : c.gift, run.own.length === 2); if (!items.some((o) => o.k === "book")) { run.books++; items.push({ k: "book", n: 1, g: 0 }); } if (box === "gold" || R() < 0.25) { run.charms++; items.push({ k: "charm", n: 1, g: 1 }); } }
  return { box, items };
}
const heal = (run, n) => (run.hp = Math.min(run.top, run.hp + n));
export function fallen(run) { run.day++; run.falls = (run.falls || 0) + 1; run.hp = Math.round(run.top * 0.6); } // beaten on the way: a day more is gone, but he goes on
export const spend = (run) => { run.day++; return run.days - run.day; };
// ---- a fight ----
const lift = (f, e) => { e.x = clamp(e.x, -A + e.m, A - e.m); e.y = clamp(e.y, -B + e.m, B - e.m); };
export function newFight(M, run, key, seed) {
  const c = run.cells[key], spot = PLACES[key]?.id, land = key === GOAL ? "town" : spot === "berry" || spot === "paddy" ? "farm" : M.get(key).k, R = random(seed + 77 + run.day * 13), d = run.day, f = { key, task: c.task, foe: c.foe, land, t: 0, x: 0, y: 40, face: -1.57, cd: 0.3, safe: 0, rage: run.rage || 0, arts: {}, foes: [], gales: [], shots: [], waves: [], drops: [], marks: [], blocks: [], nests: [], ward: null, ev: [], left: 0, wait: 0.5, over: "", R, run, hard: (1 + d * 0.21 + (d > 7 ? (d - 7) * 0.12 : 0)) * (1 + ((run.tier || 1) - 1) * 0.26), mean: EASY * (1 + ((run.tier || 1) - 1) * 0.55) * (1 + d * 0.065), moved: 0, spin: 0, hazard: 3 }; for (let i = 0; i < 5; i++) R();
  for (const k in run.arts) f.arts[k] = 0.8 + R() * 1.2; f.trail = [];
  const n = (key === GOAL ? 0 : Math.round({ wood: 9, hill: 6, town: 5, mill: 5, farm: 3 }[land] * (spot ? 0.6 : 1))); for (let i = 0; i < n * 9 && f.blocks.length < n; i++) { const b = { x: (R() * 2 - 1) * (A - 70), y: (R() * 2 - 1) * (B - 80), r: { wood: 20, hill: 34, town: 32, mill: 32, farm: 28 }[land], m: 46, k: land, n: i }; lift(f, b); if (Math.hypot(b.x, b.y - 40) > 105 && f.blocks.every((o) => dist(o, b) > 130)) f.blocks.push(b); }
  const t = f.task; if (t === "wipe") f.left = 24 + d * 2; if (t === "guard") { f.left = 20 + Math.round(d * 1.5); f.ward = { x: 0, y: -10, r: 40, hp: 260 + d * 22, max: 260 + d * 22, m: 60 }; f.y = 70; } if (t === "hold") f.end = 16;
  if (t === "nest") for (let i = 0; i < 3 + (d > 6 ? 1 : 0); i++) { const a = -1.57 + (i * T) / (d > 6 ? 4 : 3) + 0.4, e = add(f, "nest", Math.cos(a) * 215, Math.sin(a) * 250); e.next = 1 + i * 0.6; }
  if (t === "hunt") { add(f, "chief", 0, -270); f.left = 8 + d; } if (t === "king") { const e = add(f, "king", 0, -270); f.left = 1e9; f.wait = 6; e.max = e.hp = FOE.king.hp * (1 + run.day * 0.02) * (1 + ((run.tier || 1) - 1) * 0.3); } return f;
}
function add(f, k, x, y) { const o = FOE[k], e = { k, x, y, r: o.r, m: o.r, v: o.v * (0.9 + f.R() * 0.2), hp: o.hp * f.hard, max: 0, d: o.d * f.mean, born: f.t, bite: 0, act: 1.4 + f.R() * 1.6, ice: 0, wet: 0, stun: 0, px: 0, py: 0, hit: 0, n: Math.floor(f.R() * 6) }; if (k === "chief") e.hp = o.hp * (0.55 + f.hard * 0.45); e.max = e.hp; lift(f, e); f.foes.push(e); return e; }
const rim = (f, k) => { let x = 0, y = 0; for (let i = 0; i < 6; i++) { const a = f.R() * T; x = clamp(f.x + Math.cos(a) * 330, -A + 30, A - 30); y = clamp(f.y + Math.sin(a) * 400, -B + 30, B - 30); if (Math.hypot(x - f.x, y - f.y) > 230) break; } const e = add(f, k, x, y); f.ev.push({ t: "come", x: e.x, y: e.y }); return e; }; // they come from just out of sight
const mix = (f) => { const r = f.R(); return f.run.day > 2 && r < 0.22 ? ["boar", "toad"][Math.floor(f.R() * 2)] : f.foe === "crab" ? (r < 0.6 ? "crab" : "fish") : r < 0.62 ? f.foe : "fish"; };
export function hurt(f, e, d, by, kx = 0, ky = 0) {
  if (e.dead) return; if (by === "bell" && e.ice > 0) { d *= 3; e.ice = 0; f.ev.push({ t: "shatter", x: e.x, y: e.y }); } if (by === "bolt" && e.wet > 0) d *= 2; let mark = 0; if (by === "arm" || by === "own") { const w = WEAK[e.k], t = ARMS[f.run.arm].type; if (w) { if (w[0] === t) { d *= GOOD; mark = 1; } if (w[1] === t) { d *= BAD; mark = -1; } } } else if (FEAR[e.k] === by) { d *= DREAD; mark = 1; } d *= f.run.atk * (0.92 + f.R() * 0.16); e.hp -= d; e.hit = 0.12; const h = e.k === "king" || e.k === "nest" ? 0 : e.k === "chief" ? 0.2 : e.k === "crab" ? 0.4 : 1; e.px += kx * h; e.py += ky * h; f.ev.push({ t: "hit", x: e.x, y: e.y - e.r, n: d, by, mark, e });
  if (e.hp <= 0) { e.dead = true; f.run.kills++; const g = FOE[e.k].coin; f.run.coins += g; f.rage = Math.min(100, f.rage + (e.r > 30 ? 14 : 4.5)); f.ev.push({ t: "die", e, coin: g }); if (e.k === "king" || e.k === "chief") { f.over = "win"; } } else f.rage = Math.min(100, f.rage + 0.25);
}
function sting(f, d, x, y) { if (f.safe > 0 || f.over) return; d *= ARMS[f.run.arm].skin; f.run.hp -= d; f.safe = 0.55; f.ev.push({ t: "ouch", n: d, x, y }); if (f.run.hp <= 0) { f.run.hp = 0; f.over = "dead"; f.ev.push({ t: "fall" }); } }
const freeze = (e, s) => (e.ice = Math.max(e.ice, e.k === "king" ? s * 0.15 : e.k === "chief" ? s * 0.4 : s));
export function rage(f) { if (f.rage < 100 || f.over) return false; f.rage = 0; f.ev.push({ t: "rage" }); f.safe = 1; for (const e of f.foes) { hurt(f, e, 110, "rage", (e.x - f.x) * 1.5, (e.y - f.y) * 1.5); if (!e.dead) freeze(e, 1); } f.shots.length = 0; return true; }
const nearest = (f, r = 999) => { let b = null, m = r; for (const e of f.foes) { if (e.dead) continue; const d = dist(e, f) - e.r; if (d < m) { m = d; b = e; } } return b; };
function arts(f, dt) {
  const run = f.run; for (const k in f.arts) {
    const lv = run.arts[k], q = 1 + (lv - 1) * 0.36; if (k === "orb") { f.spin += dt * 3.1; const n = 2 + Math.floor(lv / 2); f.orbs = Array.from({ length: n }, (_, i) => { const a = f.spin + (i * T) / n; return { x: f.x + Math.cos(a) * 96, y: f.y + Math.sin(a) * 82, a }; }); for (const o of f.orbs) for (const e of f.foes) if (!e.dead && dist(o, e) < e.r + 17 && !(e.orb > f.t)) { e.orb = f.t + 0.45; hurt(f, e, 11 * q, "orb", (e.x - f.x) * 0.5, (e.y - f.y) * 0.5); } continue; }
    if (k === "step") { const l = f.trail.at(-1); if (f.walk && (!l || Math.hypot(l.x - f.x, l.y - f.y) > 46)) f.trail.push({ x: f.x, y: f.y, t: 1.1 }); for (const p of f.trail) { p.t -= dt; for (const e of f.foes) if (!e.dead && Math.hypot(p.x - e.x, p.y - e.y) < e.r + 30 && !(e.gust > f.t)) { e.gust = f.t + 0.4; hurt(f, e, 10 * q, "step"); } } f.trail = f.trail.filter((p) => p.t > 0); continue; }
    if ((f.arts[k] -= dt * run.spd ** 0.5) > 0) continue; if (k === "heal") { f.arts[k] = ARTS.heal.cd; const n = 5 + lv * 2.5; if (run.hp < run.top) { heal(run, n); f.ev.push({ t: "art", k }, { t: "heal", n }); } continue; } const e = nearest(f, 300); if (!e) { f.arts[k] = 0.2; continue; } f.arts[k] = ARTS[k].cd; f.ev.push({ t: "art", k }); const a0 = Math.atan2(e.y - f.y, e.x - f.x);
    const live = f.foes.filter((o) => !o.dead).sort((a, b) => dist(a, f) - dist(b, f));
    if (k === "own") own(f, live, e, a0, q, lv);
    if (k === "wind") f.gales.push({ x: e.x, y: e.y, t: 2.6, r: 150, d: 9 * q, next: 0 });
    if (k === "moon") for (let i = 0; i < 3 + Math.floor(lv / 2); i++) fly(f, { s: "moon", by: k, a: a0 + (i * T) / (3 + Math.floor(lv / 2)), v: 420, r: 40, t: 0.85, d: 24 * q, n: 99, push: 0.2 });
    if (k === "ice") for (const o of live.slice(0, 2 + lv)) f.drops.push({ k, x: o.x, y: o.y, r: 52, t: 0.22, d: 17 * q });
    if (k === "rain") for (let i = 0; i < 3 + lv; i++) { const o = live[Math.floor(f.R() * live.length)]; f.drops.push({ k, x: o.x + (f.R() - 0.5) * 40, y: o.y + (f.R() - 0.5) * 40, r: 60, t: 0.35 + i * 0.11, d: 21 * q }); }
    if (k === "wave") { const a = Math.atan2(e.y - f.y, e.x - f.x); f.waves.push({ x: f.x, y: f.y, a, w: 78 + lv * 7, t: 0.95, d: 16 * q, hit: new Set() }); }
    if (k === "bell") { f.ev.push({ t: "ring", x: f.x, y: f.y, r: 175 }); for (const o of live) { const d = dist(o, f); if (d < 175 + o.r) { hurt(f, o, 18 * q, "bell", ((o.x - f.x) / d) * 260, ((o.y - f.y) / d) * 260); o.stun = Math.max(o.stun, o.r > 45 ? 0.25 : 0.9); } } }
    if (k === "bolt") { let at = f; const done = []; for (let i = 0; i < 3 + lv; i++) { let b = null, m = i ? 150 : 300; for (const o of live) if (!o.dead && !done.includes(o) && dist(o, at) < m) { m = dist(o, at); b = o; } if (!b) break; f.ev.push({ t: "bolt", a: at.x, b: at.y, c: b.x, d: b.y, wet: b.wet > 0 }); hurt(f, b, 21 * q, "bolt"); done.push(b); at = { x: b.x, y: b.y }; } }
  }
}
const fly = (f, o) => f.shots.push({ mine: true, x: f.x, y: f.y, vx: Math.cos(o.a) * o.v, vy: Math.sin(o.a) * o.v, hit: new Set(), push: 0.12, ...o });
const burst = (f, x, y, r, d, by, stun = 0) => { for (const e of f.foes) { const m = Math.hypot(e.x - x, e.y - y); if (e.dead || m > r + e.r * 0.7) continue; hurt(f, e, d, by, ((e.x - x) / (m || 1)) * 150, ((e.y - y) / (m || 1)) * 150); if (stun) e.stun = Math.max(e.stun, e.r > 45 ? 0.25 : stun); } };
function own(f, live, e, a, q, lv) { // each weapon's own art
  const w = f.run.arm, ev = (s, o) => f.ev.push({ t: "own", s, ...o });
  if (w === "fist") for (const o of live.slice(0, 1 + Math.floor(lv / 2))) f.drops.push({ k: "own", s: "force", x: o.x, y: o.y, r: 88, t: 0.2, d: 34 * q });
  if (w === "sword") for (let i = 0; i < 5 + lv; i++) { const o = live[Math.floor(f.R() * Math.min(live.length, 6))]; f.drops.push({ k: "own", s: "petal", x: o.x + (f.R() - 0.5) * 50, y: o.y + (f.R() - 0.5) * 50, r: 48, t: 0.06 + i * 0.06, d: 17 * q }); }
  if (w === "glaive") fly(f, { s: "crescent", by: "own", a, v: 460, r: 74 + lv * 4, t: 0.9, d: 42 * q, n: 99, push: 0.3 });
  if (w === "spear") for (const u of lv > 3 ? [-0.22, 0, 0.22] : [0]) fly(f, { s: "spear", by: "own", a: a + u, v: 760, r: 26, t: 0.75, d: 44 * q * (lv > 3 ? 0.6 : 1), n: 99, push: 0.2 });
  if (w === "axe") { ev("quake", { x: f.x, y: f.y, r: 180 }); burst(f, f.x, f.y, 180, 32 * q, "own", 1); }
  if (w === "bow") for (const o of live.slice(0, 1 + Math.floor(lv / 3))) f.drops.push({ k: "own", s: "blast", x: o.x, y: o.y, x0: f.x, y0: f.y, r: 96, t: 0.32, d: 36 * q });
  if (w === "knife") for (let i = 0; i < 10 + lv; i++) fly(f, { s: "knife", by: "own", a: a + (i * T) / (10 + lv), v: 480, r: 12, t: 0.6, d: 17 * q, n: 2 });
}
function swing(f, dt) {
  const w = ARMS[f.run.arm], far = f.run.has.pavilion ? 1.3 : 1; if ((f.cd -= dt * f.run.spd) > 0) return; const r = w.r * far, e = nearest(f, w.wide ? r + 4 : r); if (!e) { f.cd = 0.05; return; } f.cd = w.cd; const a = (f.face = Math.atan2(e.y - f.y, e.x - f.x)); f.ev.push({ t: "swing", a, r, arm: f.run.arm });
  if (f.run.arm === "bow") { for (const s of far > 1 ? [-0.18, 0, 0.18] : [0]) fly(f, { s: "arrow", by: "arm", a: a + s, v: 640, r: 12, t: 0.62, d: w.d, n: 3 }); return; }
  if (f.run.arm === "knife") { for (const s of far > 1 ? [-0.36, -0.18, 0, 0.18, 0.36] : [-0.2, 0, 0.2]) fly(f, { s: "knife", by: "arm", a: a + s, v: 600, r: 12, t: 0.42, d: w.d, n: 1, push: 0.07 }); return; }
  for (const o of f.foes) { if (o.dead) continue; const dx = o.x - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy) || 1, q = Math.abs(((Math.atan2(dy, dx) - a + T * 1.5) % T) - T / 2), hit = f.run.arm === "spear" ? d < r + o.r && dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < 24 * far + o.r : d < r + o.r && q < w.wide; if (hit) hurt(f, o, w.d, "arm", (dx / d) * w.push, (dy / d) * w.push); }
}
function foe(f, e, dt) {
  e.hit -= dt; e.wet -= dt; e.x += e.px * dt * 3; e.y += e.py * dt * 3; e.px *= 1 - Math.min(1, dt * 6); e.py *= 1 - Math.min(1, dt * 6); if (e.k === "nest") { if ((e.next -= dt) <= 0 && f.foes.length < 16) { e.next = 2.3; const o = add(f, f.R() < 0.3 ? f.foe : "fish", e.x + (f.R() - 0.5) * 50, e.y + 40); f.ev.push({ t: "hatch", x: o.x, y: o.y }); } return; }
  if (e.ice > 0) { e.ice -= dt; return; } if (e.stun > 0) { e.stun -= dt; return; } const big = e.k === "chief" || e.k === "king", goal = f.ward && !(big || e.n % 2 || dist(e, f) < 130) ? f.ward : f, dx = goal.x - e.x, dy = goal.y - e.y, d = Math.hypot(dx, dy) || 1; e.look = dx;
  if (e.dash) { e.dash.t -= dt; if (e.dash.wait > 0) { e.dash.wait -= dt; return; } e.x += e.dash.x * dt; e.y += e.dash.y * dt; if (dist(e, f) < e.r + 16) sting(f, e.d * 1.35, e.x, e.y); if (f.ward && dist(e, f.ward) < e.r + f.ward.r) { f.ward.hp -= e.d * 1.2; e.dash.t = 0; f.ev.push({ t: "ward" }); } if (e.dash.t <= 0) e.dash = null; return; }
  e.act -= dt; const dash = (v, wait, t) => { e.dash = { x: (dx / d) * v, y: (dy / d) * v, wait, t: wait + t }; f.ev.push({ t: "line", e, a: Math.atan2(dy, dx), l: v * t, w: e.r * 1.5, wait }); };
  if (e.k === "boar" && e.act <= 0 && d < 250) { e.act = 3.2; dash(470, 0.7, 0.45); return; }
  if (e.k === "toad" && e.act <= 0) { e.act = 2.3; f.shots.push({ x: e.x, y: e.y - 8, vx: (dx / d) * 175, vy: (dy / d) * 175, t: 3, d: e.d }); f.ev.push({ t: "spit" }); }
  if (big && e.act <= 0) { const k = e.k === "king", low = e.hp < e.max * 0.5; e.turn = (e.turn || 0) + 1; e.act = k ? (low ? 2.1 : 2.7) : 3; const w = e.turn % (k ? 4 : 2); if (w === 1) { dash(k ? 480 : 440, k ? 1 : 1.05, 0.55); return; } if (w === 0) { const n = k ? (low ? 5 : 3) : 2; for (let i = 0; i < n; i++) f.marks.push({ x: f.x + (i ? (f.R() - 0.5) * 260 : 0), y: f.y + (i ? (f.R() - 0.5) * 260 : 0), r: k ? 74 : 66, t: 1.3 + i * 0.15, max: 1.3 + i * 0.15, d: e.d }); } if (w === 2) { const n = low ? 14 : 10, o = f.R() * T; for (let i = 0; i < n; i++) f.shots.push({ x: e.x, y: e.y, vx: Math.cos(o + (i * T) / n) * 150, vy: Math.sin(o + (i * T) / n) * 150, t: 4, d: e.d * 0.7 }); f.ev.push({ t: "spit" }); } if (w === 3) for (let i = 0; i < (low ? 5 : 3); i++) rim(f, i % 2 ? "boar" : "fish"); }
  const keep = e.k === "toad" && !(f.left <= 0 && f.foes.length < 4 && !f.end) ? (d > 190 ? 1 : d < 130 ? -0.8 : 0) : 1; e.x += (dx / d) * e.v * keep * dt * (e.wet > 0 ? 0.65 : 1); e.y += (dy / d) * e.v * keep * dt * (e.wet > 0 ? 0.65 : 1);
  e.bite -= dt; if (e.bite <= 0) { if (dist(e, f) < e.r + 17) { e.bite = big ? 1.3 : 0.85; e.snap = f.t; sting(f, e.d * (big ? 0.5 : 1), e.x, e.y); } else if (f.ward && dist(e, f.ward) < e.r + f.ward.r + 6) { e.bite = 0.85; e.snap = f.t; f.ward.hp -= e.d * 0.75; f.ev.push({ t: "ward" }); } }
}
const shove = (b, e) => { const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) || 1, q = b.r + (e.r || 15) * 0.7; if (d < q) { e.x = b.x + (dx / d) * q; e.y = b.y + (dy / d) * q; return true; } };
export function step(f, dt, stick) { // stick: where he is being pulled, or null
  if (f.over) return; const run = f.run; f.t += dt; f.safe -= dt; if (stick) { const v = 178 * ARMS[run.arm].run * run.spd ** 0.6 * (run.arts.step ? 1.12 + run.arts.step * 0.03 : 1) * dt; f.x += stick[0] * v; f.y += stick[1] * v; f.moved += v; f.go = Math.atan2(stick[1], stick[0]); } f.walk = !!stick; f.m = 20; for (const b of f.blocks) shove(b, f); lift(f, f);
  swing(f, dt); arts(f, dt); for (const e of f.foes) if (!e.dead) foe(f, e, dt);
  for (let i = 0; i < f.foes.length; i++) { const a = f.foes[i]; if (a.k === "nest") continue; for (let j = i + 1; j < f.foes.length; j++) { const b = f.foes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, q = (a.r + b.r) * 0.9; if (d < q) { const p = ((q - d) / d) * 0.4, wa = b.r / (a.r + b.r); a.x -= dx * p * wa; a.y -= dy * p * wa; if (b.k !== "nest") { b.x += dx * p * (1 - wa); b.y += dy * p * (1 - wa); } } } if (a.r < 45) for (const b of f.blocks) shove(b, a); if (f.ward) shove(f.ward, a); lift(f, a); }
  for (const s of f.shots) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.mine) { for (const e of f.foes) if (!e.dead && !s.hit.has(e) && dist(s, e) < e.r + s.r) { s.hit.add(e); hurt(f, e, s.d, s.by, s.vx * s.push, s.vy * s.push); if (!--s.n) s.t = 0; } } else { if (dist(s, f) < 23) { s.t = 0; sting(f, s.d, s.x, s.y); } if (f.ward && dist(s, f.ward) < f.ward.r) { s.t = 0; f.ward.hp -= s.d * 0.7; f.ev.push({ t: "ward" }); } for (const b of f.blocks) if (dist(s, b) < b.r) s.t = 0; } } f.shots = f.shots.filter((s) => s.t > 0);
  for (const w of f.waves) { w.t -= dt; w.x += Math.cos(w.a) * 350 * dt; w.y += Math.sin(w.a) * 350 * dt; for (const e of f.foes) if (!e.dead && !w.hit.has(e)) { const dx = e.x - w.x, dy = e.y - w.y, along = dx * Math.cos(w.a) + dy * Math.sin(w.a), side = Math.abs(-dx * Math.sin(w.a) + dy * Math.cos(w.a)); if (Math.abs(along) < 34 + e.r && side < w.w + e.r) { w.hit.add(e); e.wet = 4.5; hurt(f, e, w.d, "wave", Math.cos(w.a) * 240, Math.sin(w.a) * 240); } } } f.waves = f.waves.filter((w) => w.t > 0);
  for (const g of f.gales) { g.t -= dt; for (const e of f.foes) { const dx = g.x - e.x, dy = g.y - e.y, d = Math.hypot(dx, dy); if (e.dead || d > g.r + e.r) continue; if (e.r < 45 && e.k !== "nest" && d > 12) { e.x += (dx / d) * 150 * dt; e.y += (dy / d) * 150 * dt; } } if ((g.next -= dt) <= 0) { g.next = 0.35; for (const e of f.foes) if (!e.dead && dist(g, e) < g.r * 0.8 + e.r) hurt(f, e, g.d, "wind"); } } f.gales = f.gales.filter((g) => g.t > 0);
  for (const p of f.drops) { p.t -= dt; if (p.t > 0) continue; p.done = true; f.ev.push({ t: "drop", k: p.k, s: p.s, x: p.x, y: p.y, r: p.r }); for (const e of f.foes) if (!e.dead && dist(p, e) < p.r + e.r * 0.6) { hurt(f, e, p.d, p.k); if (p.k === "ice" && !e.dead) freeze(e, 1.9); } } f.drops = f.drops.filter((p) => !p.done);
  if (f.land === "hill" || f.land === "mill") { if ((f.hazard -= dt) <= 0) { f.hazard = f.land === "hill" ? 2.6 : 3.4; f.marks.push({ x: f.x + (f.R() - 0.5) * 150, y: f.y + (f.R() - 0.5) * 150, r: 56, t: 1.2, max: 1.2, d: 9 * f.mean, k: f.land, all: true }); } } // stones come down the hill, the works spit fire; the foe is hit too
  for (const m of f.marks) { m.t -= dt; if (m.t > 0) continue; f.ev.push({ t: "slam", x: m.x, y: m.y, r: m.r, k: m.k }); if (dist(m, f) < m.r + 8) sting(f, m.d, m.x, m.y); if (m.all) for (const e of f.foes) if (!e.dead && dist(m, e) < m.r + e.r) hurt(f, e, 34, "land"); } f.marks = f.marks.filter((m) => m.t > 0);
  f.foes = f.foes.filter((e) => !e.dead); const cap = Math.min(17, 9 + run.day * 0.6); if ((f.wait -= dt) <= 0) { if (f.task === "king") f.wait = 5; else { f.wait = f.task === "hold" ? 0.62 : f.task === "hunt" ? 2 : 0.34; if (f.foes.length < cap && (f.left > 0 || f.task === "hold")) { f.left--; rim(f, mix(f)); } } }
  if (f.over) return; if (f.ward && f.ward.hp <= 0) f.over = "lost"; if ((f.task === "wipe" || f.task === "guard") && f.left <= 0 && !f.foes.length) f.over = "win"; if (f.task === "hold" && f.t >= f.end) f.over = "win"; if (f.task === "nest" && !f.foes.some((e) => e.k === "nest")) f.over = "win";
}
// ---- somebody who plays by himself: for 자동 and for the simulator ----
export function lead(f, skill = 1) {
  let ax = 0, ay = 0; const push = (x, y, w) => { const d = Math.hypot(f.x - x, f.y - y) || 1; ax += ((f.x - x) / d) * w; ay += ((f.y - y) / d) * w; }; for (const m of f.marks) if (dist(m, f) < m.r + 34) push(m.x, m.y, 3 * skill); for (const s of f.shots) if (!s.mine && dist(s, f) < 95) { const q = s.vx * (f.y - s.y) - s.vy * (f.x - s.x); ax += (-s.vy / 170) * Math.sign(q || 1) * 1.3 * skill; ay += (s.vx / 170) * Math.sign(q || 1) * 1.3 * skill; }
  for (const e of f.foes) { if (e.dash?.wait > 0 || e.dash) { const q = e.dash.x * (f.y - e.y) - e.dash.y * (f.x - e.x), n = Math.hypot(e.dash.x, e.dash.y); if (dist(e, f) < 270) { ax += (-e.dash.y / n) * Math.sign(q || 1) * 2 * skill; ay += (e.dash.x / n) * Math.sign(q || 1) * 2 * skill; } } if (e.k !== "nest") { const d = dist(e, f) - e.r, w = { bow: 130, knife: 105, spear: 84 }[f.run.arm] || 62; if (d < w) push(e.x, e.y, (1 - d / w) * 1.5 * skill); } }
  const aim = f.task === "nest" ? f.foes.filter((e) => e.k === "nest").sort((a, b) => dist(a, f) - dist(b, f))[0] : nearest(f); if (aim) { const d = dist(aim, f) - aim.r, r = { bow: 210, knife: 150, spear: 120 }[f.run.arm] || 70, w = d > r ? 1 : 0; ax += ((aim.x - f.x) / (d + aim.r)) * w; ay += ((aim.y - f.y) / (d + aim.r)) * w; } if (f.ward && f.foes.length > 3 && dist(f, f.ward) > 105) { ax += (f.ward.x - f.x) / 70; ay += (f.ward.y - f.y) / 70; } ax -= (f.x / A) * 0.5; ay -= (f.y / B) * 0.5;
  const n = Math.hypot(ax, ay); return n < 0.25 ? null : [ax / n, ay / n];
}
