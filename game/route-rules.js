// 길 따라 되찾기: pick the next hex on the map, win a short fight inside it, take what it gives, and reach the king before the days run out. Rules only; no drawing.
export const A = 250, B = 312, START = "242,214", GOAL = "233,213", DAYS = 14;
const EASY = 0.7, REST = 0.1; // how hard the foe hits; how much of his health comes back with every hex won
const T = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const ARMS = { // three ways to fight
  sword: { name: "검", say: "앞을 넓게 벤다", art: "매화검", cd: 0.52, d: 15, r: 126, hp: 105, skin: 0.7 },
  bow: { name: "활", say: "멀리서 꿰뚫는다", art: "관통시", cd: 0.48, d: 19, r: 330, hp: 92, skin: 1 },
  axe: { name: "도끼", say: "둘레를 크게 휩쓴다", art: "회선부", cd: 0.95, d: 30, r: 116, hp: 120, skin: 0.62 },
};
export const ARTS = {
  ice: { name: "얼음골 서리", say: "적을 얼립니다", cd: 4 }, wave: { name: "밀양강 물결", say: "적을 밀어내고 적십니다", cd: 4.6 }, bolt: { name: "마른벼락", say: "젖은 적에게 두 배", cd: 3 },
  orb: { name: "어검술", say: "칼이 몸 둘레를 돕니다", cd: 0 }, rain: { name: "별똥불", say: "불덩이가 떨어집니다", cd: 4.4 }, bell: { name: "돌종 울림", say: "언 적을 깨뜨려 세 배", cd: 5 },
};
export const PLACES = {
  "240,219": { id: "berry", name: "삼랑진 딸기", tag: "특산물", say: "1943년, 우리나라에서 딸기 농사를 처음 시작한 곳으로 알려져 있다.", gift: "최대 체력 +40, 체력 가득" },
  "236,219": { id: "stones", name: "만어산 돌강", tag: "천연기념물", say: "빙하기에 비탈을 흘러내린 바위 무리. 두드리면 종소리가 난다.", gift: "무공 ‘돌종 울림’" },
  "240,212": { id: "paddy", name: "하남들", tag: "생산성", say: "낙동강과 밀양강이 실어 온 흙이 쌓여 생긴 넓은 들이다.", gift: "이길 때마다 체력 +15" },
  "234,215": { id: "rail", name: "밀양역", tag: "교통", say: "1905년 경부선이 열리면서 기차가 다니기 시작했고, 밀양은 더욱 번성했다.", gift: "기차로 시간을 아껴 3일 더" },
  "232,215": { id: "pavilion", name: "월연대", tag: "명승", say: "1520년 무렵 이태가 벼슬을 버리고 내려와 지은 정자.", gift: "무기가 훨씬 넓게 나감" },
  "233,213": { id: "yeongnam", name: "영남루", tag: "국보", say: "밀양강 절벽 위에 선 누각. 2023년에 국보가 되었다.", gift: "밀양을 되찾습니다" },
};
export const GIFT = { sword: ["공격력", "공격력 +18%"], speed: ["빠르기", "걸음과 손놀림 +12%"], body: ["체력", "최대 체력 +18, 체력 +30"], coin: ["엽전", "엽전 150냥"], rest: ["샘터", "싸움 없이 체력 +45"], chief: ["센 장수", "가진 무공 모두 한 단계"] };
export const TASK = { wipe: ["적을 모두 물리치세요", 20], nest: ["알집을 모두 부수세요", 20], hold: ["끝까지 버티세요", 16], guard: ["볏가리를 지키세요", 20], hunt: ["돌가재 장수를 잡으세요", 25], king: ["만어왕을 쓰러뜨리세요", 50] };
export const KIND = { wood: "숲", hill: "산", mill: "공장", farm: "들", town: "시내" };
export const FOE = { // r: how big, v: how fast
  fish: { r: 19, hp: 24, v: 92, d: 6, coin: 3, name: "돌물고기 떼" }, boar: { r: 23, hp: 46, v: 70, d: 11, coin: 5, name: "멧돼지 떼" }, toad: { r: 22, hp: 30, v: 60, d: 8, coin: 5, name: "독두꺼비 떼" }, crab: { r: 34, hp: 150, v: 46, d: 13, coin: 12, name: "돌가재" },
  chief: { r: 50, hp: 820, v: 62, d: 17, coin: 70 }, king: { r: 74, hp: 8600, v: 56, d: 17, coin: 0 }, nest: { r: 34, hp: 150, v: 0, d: 0, coin: 14 },
};
export const random = (s) => () => ((s = (s * 16807) % 2147483647), (s - 1) / 2147483646);
export function board(F) { // the hexes of 밀양 and who touches whom
  const all = new Map(); for (const c of F.cells) if (c.city === "밀양시") all.set(c.r + "," + c.c, { ...c, key: c.r + "," + c.c, near: [] }); const l = [...all.values()]; for (const a of l) for (const b of l) if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < 130) a.near.push(b.key); return all;
}
export const TOP = 5; // 단계: each one hits harder
export function newRun(M, seed, arm, tier = 1) {
  const R = random((seed % 2147483000) + 11), gifts = ["sword", "sword", "sword", "speed", "speed", "body", "body", "coin", "coin", "rest", "chief", "chief", "art", "art", "art", "art", "art"], arts = ["ice", "wave", "bolt", "orb", "rain"], cells = {}; for (let i = 0; i < 9; i++) R();
  for (const [k, c] of M) { let g = gifts[Math.floor(R() * gifts.length)]; if (c.near.includes(START) && (g === "chief" || g === "rest")) g = "art"; const pick = { farm: ["guard", "guard", "wipe"], wood: ["wipe", "nest", "wipe", "hold"], hill: ["wipe", "hold", "nest"], mill: ["nest", "nest", "wipe"], town: ["hold", "guard", "wipe"] }[c.k] || ["wipe"], foe = { farm: ["boar", "fish"], wood: ["fish", "toad", "boar"], hill: ["crab", "fish", "boar"], mill: ["toad", "fish"], town: ["fish", "toad"] }[c.k] || ["fish"]; cells[k] = { gift: g === "art" ? "art:" + arts[Math.floor(R() * arts.length)] : g, task: g === "chief" ? "hunt" : pick[Math.floor(R() * pick.length)], foe: foe[Math.floor(R() * foe.length)] }; }
  Object.assign(cells["240,212"], { task: "guard", foe: "boar" }); Object.assign(cells["240,219"], { task: "guard", foe: "fish" }); Object.assign(cells["236,219"], { task: "hunt", foe: "crab" }); Object.assign(cells["234,215"], { task: "hold", foe: "toad" }); Object.assign(cells["232,215"], { task: "nest", foe: "toad" }); Object.assign(cells[GOAL], { task: "king", foe: "fish" });
  const near = [...M.get(START).near].filter((k) => M.get(k).r <= 242); near.forEach((k, i) => { cells[k].task = "wipe"; cells[k].foe = "fish"; if (!PLACES[k]) cells[k].gift = i % 3 === 0 ? "sword" : "art:" + arts[(Math.floor(R() * 5) + i) % 5]; });
  const hp = ARMS[arm].hp; return { v: 2, tier, seed, arm, hp, top: hp, atk: 1, spd: 1, coins: 0, days: DAYS, day: 0, arts: {}, up: { sword: 0, speed: 0, body: 0 }, has: {}, own: [START], at: START, cells, won: 0, kills: 0, over: "" };
}
export const isArt = (g) => g.startsWith("art:"); export const reach = (M, run) => { const own = new Set(run.own), o = new Set(); for (const k of run.own) for (const n of M.get(k).near) if (!own.has(n)) o.add(n); return o; };
export function far(M, a, to = GOAL) { const d = new Map([[a, 0]]), q = [a]; for (const k of q) { if (k === to) return d.get(k); for (const n of M.get(k).near) if (!d.has(n)) { d.set(n, d.get(k) + 1); q.push(n); } } return 99; }
export function known(M, run) { const o = new Set(run.own), r = reach(M, run); for (const k of r) { o.add(k); for (const n of M.get(k).near) o.add(n); } return o; }
export function walk(M, run, to) { const own = new Set([...run.own, to]), from = new Map([[run.at, null]]), q = [run.at]; for (const k of q) { if (k === to) break; for (const n of M.get(k).near) if (own.has(n) && !from.has(n)) { from.set(n, k); q.push(n); } } const p = []; for (let k = to; k; k = from.get(k)) p.unshift(k); return p; }
// ---- what coins buy ----
export const price = (run, k) => { const n = ARTS[k] ? run.arts[k] : run.up[k] + 1; return n >= 8 ? 0 : Math.round((ARTS[k] ? 70 : 60) * 1.42 ** (n - 1)); };
export function buy(run, k) { const p = price(run, k); if (!p || run.coins < p) return false; run.coins -= p; if (ARTS[k]) run.arts[k]++; else { run.up[k]++; if (k === "sword") run.atk *= 1.12; if (k === "speed") run.spd *= 1.07; if (k === "body") { run.top += 12; run.hp += 12; } } return true; }
export function take(run, key) { // he holds it now: what it gives
  const c = run.cells[key], p = PLACES[key]; run.own.push(key); run.at = key; let art = ""; heal(run, run.top * REST); if (run.has.paddy) heal(run, 15);
  if (p) { run.has[p.id] = true; if (p.id === "berry") { run.top += 40; run.hp = run.top; } if (p.id === "stones") art = "bell"; if (p.id === "rail") run.days += 3; }
  else { const g = c.gift; if (g === "sword") run.atk *= 1.18; if (g === "speed") run.spd *= 1.12; if (g === "body") { run.top += 18; heal(run, 30); } if (g === "coin") run.coins += 150; if (g === "rest") heal(run, 45); if (g === "chief") for (const k in run.arts) run.arts[k] = Math.min(8, run.arts[k] + 1); if (isArt(g)) art = g.slice(4); }
  if (art) run.arts[art] = Math.min(8, (run.arts[art] || 0) + 1); return art;
}
const heal = (run, n) => (run.hp = Math.min(run.top, run.hp + n));
export function fallen(run) { run.day++; run.falls = (run.falls || 0) + 1; run.hp = Math.round(run.top * 0.6); } // beaten on the way: a day more is gone, but he goes on
export const spend = (run) => { run.day++; return run.days - run.day; };
// ---- a fight ----
const lift = (f, e) => { const y = (B - e.m * 1.15) - (Math.abs(e.x) * B) / 2 / A; e.x = clamp(e.x, -A + e.m, A - e.m); const l = Math.max(10, y); e.y = clamp(e.y, -l, l); };
export function newFight(M, run, key, seed) {
  const c = run.cells[key], land = key === GOAL ? "town" : M.get(key).k, R = random(seed + 77 + run.day * 13), d = run.day, f = { key, task: c.task, foe: c.foe, land, t: 0, x: 0, y: 40, face: -1.57, cd: 0.3, safe: 0, rage: run.rage || 0, arts: {}, foes: [], shots: [], waves: [], drops: [], marks: [], blocks: [], nests: [], ward: null, ev: [], left: 0, wait: 0.5, over: "", R, run, hard: (0.9 + d * 0.14 + (d > 8 ? (d - 8) * 0.08 : 0)) * (1 + ((run.tier || 1) - 1) * 0.16), mean: EASY * (1 + ((run.tier || 1) - 1) * 0.42) * (1 + d * 0.065), moved: 0, spin: 0, hazard: 3 }; for (let i = 0; i < 5; i++) R();
  for (const k in run.arts) f.arts[k] = 0.8 + R() * 1.2;
  const n = { wood: 5, hill: 3, town: 3, mill: 2, farm: 0 }[land]; for (let i = 0; i < n * 9 && f.blocks.length < n; i++) { const b = { x: (R() * 2 - 1) * 190, y: (R() * 2 - 1) * 210, r: { wood: 20, hill: 34, town: 32, mill: 32 }[land], m: 46, k: land, n: i }; lift(f, b); if (Math.hypot(b.x, b.y - 40) > 105 && f.blocks.every((o) => dist(o, b) > 105)) f.blocks.push(b); }
  const t = f.task; if (t === "wipe") f.left = 20 + d; if (t === "guard") { f.left = 18 + d; f.ward = { x: 0, y: -10, r: 40, hp: 260 + d * 22, max: 260 + d * 22, m: 60 }; f.y = 70; } if (t === "hold") f.end = 16;
  if (t === "nest") for (let i = 0; i < 3 + (d > 6 ? 1 : 0); i++) { const a = -1.57 + (i * T) / (d > 6 ? 4 : 3) + 0.4, e = add(f, "nest", Math.cos(a) * 165, Math.sin(a) * 200); e.next = 1 + i * 0.6; }
  if (t === "hunt") { add(f, "chief", 0, -200); f.left = 8 + d; } if (t === "king") { const e = add(f, "king", 0, -190); f.left = 1e9; f.wait = 6; e.max = e.hp = FOE.king.hp * (1 + run.day * 0.02) * (1 + ((run.tier || 1) - 1) * 0.3); } return f;
}
function add(f, k, x, y) { const o = FOE[k], e = { k, x, y, r: o.r, m: o.r, v: o.v * (0.9 + f.R() * 0.2), hp: o.hp * f.hard, max: 0, d: o.d * f.mean, born: f.t, bite: 0, act: 1.4 + f.R() * 1.6, ice: 0, wet: 0, stun: 0, px: 0, py: 0, hit: 0, n: Math.floor(f.R() * 6) }; if (k === "chief") e.hp = o.hp * (0.55 + f.hard * 0.45); e.max = e.hp; lift(f, e); f.foes.push(e); return e; }
const rim = (f, k) => { const a = f.R() * T; const e = add(f, k, Math.cos(a) * 400, Math.sin(a) * 400); if (dist(e, f) < 120) { e.x = -e.x; e.y = -e.y; } f.ev.push({ t: "come", x: e.x, y: e.y }); return e; };
const mix = (f) => { const r = f.R(); return f.run.day > 2 && r < 0.22 ? ["boar", "toad"][Math.floor(f.R() * 2)] : f.foe === "crab" ? (r < 0.6 ? "crab" : "fish") : r < 0.62 ? f.foe : "fish"; };
export function hurt(f, e, d, by, kx = 0, ky = 0) {
  if (e.dead) return; if (by === "bell" && e.ice > 0) { d *= 3; e.ice = 0; f.ev.push({ t: "shatter", x: e.x, y: e.y }); } if (by === "bolt" && e.wet > 0) d *= 2; d *= f.run.atk * (0.92 + f.R() * 0.16); e.hp -= d; e.hit = 0.12; const h = e.k === "king" || e.k === "nest" ? 0 : e.k === "chief" ? 0.2 : e.k === "crab" ? 0.4 : 1; e.px += kx * h; e.py += ky * h; f.ev.push({ t: "hit", x: e.x, y: e.y - e.r, n: d, by });
  if (e.hp <= 0) { e.dead = true; f.run.kills++; const g = FOE[e.k].coin; f.run.coins += g; f.rage = Math.min(100, f.rage + (e.r > 30 ? 14 : 4.5)); f.ev.push({ t: "die", e, coin: g }); if (e.k === "king" || e.k === "chief") { f.over = "win"; } } else f.rage = Math.min(100, f.rage + 0.25);
}
function sting(f, d, x, y) { if (f.safe > 0 || f.over) return; d *= ARMS[f.run.arm].skin; f.run.hp -= d; f.safe = 0.55; f.ev.push({ t: "ouch", n: d, x, y }); if (f.run.hp <= 0) { f.run.hp = 0; f.over = "dead"; f.ev.push({ t: "fall" }); } }
const freeze = (e, s) => (e.ice = Math.max(e.ice, e.k === "king" ? s * 0.15 : e.k === "chief" ? s * 0.4 : s));
export function rage(f) { if (f.rage < 100 || f.over) return false; f.rage = 0; f.ev.push({ t: "rage" }); f.safe = 1; for (const e of f.foes) { hurt(f, e, 110, "rage", (e.x - f.x) * 1.5, (e.y - f.y) * 1.5); if (!e.dead) freeze(e, 1); } f.shots.length = 0; return true; }
const nearest = (f, r = 999) => { let b = null, m = r; for (const e of f.foes) { if (e.dead) continue; const d = dist(e, f) - e.r; if (d < m) { m = d; b = e; } } return b; };
function arts(f, dt) {
  const run = f.run, wide = 1; for (const k in f.arts) {
    const lv = run.arts[k], q = 1 + (lv - 1) * 0.36; if (k === "orb") { f.spin += dt * 3.1; const n = 2 + Math.floor(lv / 2); f.orbs = Array.from({ length: n }, (_, i) => { const a = f.spin + (i * T) / n; return { x: f.x + Math.cos(a) * 96, y: f.y + Math.sin(a) * 82, a }; }); for (const o of f.orbs) for (const e of f.foes) if (!e.dead && dist(o, e) < e.r + 17 && !(e.orb > f.t)) { e.orb = f.t + 0.45; hurt(f, e, 11 * q, "orb", (e.x - f.x) * 0.5, (e.y - f.y) * 0.5); } continue; }
    if ((f.arts[k] -= dt * run.spd ** 0.5) > 0) continue; const e = nearest(f, 300); if (!e) { f.arts[k] = 0.2; continue; } f.arts[k] = ARTS[k].cd; f.ev.push({ t: "art", k });
    const live = f.foes.filter((o) => !o.dead).sort((a, b) => dist(a, f) - dist(b, f));
    if (k === "ice") for (const o of live.slice(0, 2 + lv)) f.drops.push({ k, x: o.x, y: o.y, r: 52, t: 0.22, d: 17 * q });
    if (k === "rain") for (let i = 0; i < 3 + lv; i++) { const o = live[Math.floor(f.R() * live.length)]; f.drops.push({ k, x: o.x + (f.R() - 0.5) * 40, y: o.y + (f.R() - 0.5) * 40, r: 60, t: 0.35 + i * 0.11, d: 21 * q }); }
    if (k === "wave") { const a = Math.atan2(e.y - f.y, e.x - f.x); f.waves.push({ x: f.x, y: f.y, a, w: 78 + lv * 7, t: 0.95, d: 16 * q, hit: new Set() }); }
    if (k === "bell") { f.ev.push({ t: "ring", x: f.x, y: f.y, r: 175 }); for (const o of live) { const d = dist(o, f); if (d < 175 + o.r) { hurt(f, o, 18 * q, "bell", ((o.x - f.x) / d) * 260, ((o.y - f.y) / d) * 260); o.stun = Math.max(o.stun, o.r > 45 ? 0.25 : 0.9); } } }
    if (k === "bolt") { let at = f; const done = []; for (let i = 0; i < 3 + lv; i++) { let b = null, m = i ? 150 : 300; for (const o of live) if (!o.dead && !done.includes(o) && dist(o, at) < m) { m = dist(o, at); b = o; } if (!b) break; f.ev.push({ t: "bolt", a: at.x, b: at.y, c: b.x, d: b.y, wet: b.wet > 0 }); hurt(f, b, 21 * q, "bolt"); done.push(b); at = { x: b.x, y: b.y }; } }
  }
}
function swing(f, dt) {
  const w = ARMS[f.run.arm], wide = f.run.has.pavilion ? 1.35 : 1; if ((f.cd -= dt * f.run.spd) > 0) return; const r = w.r * wide, e = nearest(f, f.run.arm === "bow" ? r : r + 6); if (!e) { f.cd = 0.05; return; } f.cd = w.cd; const a = (f.face = Math.atan2(e.y - f.y, e.x - f.x)); f.ev.push({ t: "swing", a, r, arm: f.run.arm });
  if (f.run.arm === "bow") { for (const s of f.run.has.pavilion ? [-0.18, 0, 0.18] : [0]) f.shots.push({ mine: true, x: f.x, y: f.y, vx: Math.cos(a + s) * 640, vy: Math.sin(a + s) * 640, t: 0.62, d: w.d, hit: new Set(), n: 3 }); return; }
  for (const o of f.foes) { const d = dist(o, f), q = Math.abs(((Math.atan2(o.y - f.y, o.x - f.x) - a + T * 1.5) % T) - T / 2); if (d < r + o.r && (f.run.arm === "axe" || q < 1.25)) hurt(f, o, w.d, "arm", ((o.x - f.x) / (d || 1)) * (f.run.arm === "axe" ? 230 : 110), ((o.y - f.y) / (d || 1)) * (f.run.arm === "axe" ? 230 : 110)); }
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
  e.bite -= dt; if (e.bite <= 0) { if (dist(e, f) < e.r + 17) { e.bite = big ? 1.3 : 0.85; sting(f, e.d * (big ? 0.5 : 1), e.x, e.y); } else if (f.ward && dist(e, f.ward) < e.r + f.ward.r + 6) { e.bite = 0.85; f.ward.hp -= e.d * 0.75; f.ev.push({ t: "ward" }); } }
}
const shove = (b, e) => { const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) || 1, q = b.r + (e.r || 15) * 0.7; if (d < q) { e.x = b.x + (dx / d) * q; e.y = b.y + (dy / d) * q; return true; } };
export function step(f, dt, stick) { // stick: where he is being pulled, or null
  if (f.over) return; const run = f.run; f.t += dt; f.safe -= dt; if (stick) { const v = 178 * run.spd ** 0.6 * dt; f.x += stick[0] * v; f.y += stick[1] * v; f.moved += v; f.go = Math.atan2(stick[1], stick[0]); } f.walk = !!stick; f.m = 20; for (const b of f.blocks) shove(b, f); lift(f, f);
  swing(f, dt); arts(f, dt); for (const e of f.foes) if (!e.dead) foe(f, e, dt);
  for (let i = 0; i < f.foes.length; i++) { const a = f.foes[i]; if (a.k === "nest") continue; for (let j = i + 1; j < f.foes.length; j++) { const b = f.foes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, q = (a.r + b.r) * 0.9; if (d < q) { const p = ((q - d) / d) * 0.4, wa = b.r / (a.r + b.r); a.x -= dx * p * wa; a.y -= dy * p * wa; if (b.k !== "nest") { b.x += dx * p * (1 - wa); b.y += dy * p * (1 - wa); } } } if (a.r < 45) for (const b of f.blocks) shove(b, a); if (f.ward) shove(f.ward, a); lift(f, a); }
  for (const s of f.shots) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.mine) { for (const e of f.foes) if (!e.dead && !s.hit.has(e) && dist(s, e) < e.r + 12) { s.hit.add(e); hurt(f, e, s.d, "arm", s.vx * 0.12, s.vy * 0.12); if (!--s.n) s.t = 0; } } else { if (dist(s, f) < 23) { s.t = 0; sting(f, s.d, s.x, s.y); } if (f.ward && dist(s, f.ward) < f.ward.r) { s.t = 0; f.ward.hp -= s.d * 0.7; f.ev.push({ t: "ward" }); } for (const b of f.blocks) if (dist(s, b) < b.r) s.t = 0; } } f.shots = f.shots.filter((s) => s.t > 0);
  for (const w of f.waves) { w.t -= dt; w.x += Math.cos(w.a) * 350 * dt; w.y += Math.sin(w.a) * 350 * dt; for (const e of f.foes) if (!e.dead && !w.hit.has(e)) { const dx = e.x - w.x, dy = e.y - w.y, along = dx * Math.cos(w.a) + dy * Math.sin(w.a), side = Math.abs(-dx * Math.sin(w.a) + dy * Math.cos(w.a)); if (Math.abs(along) < 34 + e.r && side < w.w + e.r) { w.hit.add(e); e.wet = 4.5; hurt(f, e, w.d, "wave", Math.cos(w.a) * 240, Math.sin(w.a) * 240); } } } f.waves = f.waves.filter((w) => w.t > 0);
  for (const p of f.drops) { p.t -= dt; if (p.t > 0) continue; p.done = true; f.ev.push({ t: "drop", k: p.k, x: p.x, y: p.y, r: p.r }); for (const e of f.foes) if (!e.dead && dist(p, e) < p.r + e.r * 0.6) { hurt(f, e, p.d, p.k); if (p.k === "ice" && !e.dead) freeze(e, 1.9); } } f.drops = f.drops.filter((p) => !p.done);
  if (f.land === "hill" || f.land === "mill") { if ((f.hazard -= dt) <= 0) { f.hazard = f.land === "hill" ? 2.6 : 3.4; f.marks.push({ x: f.x + (f.R() - 0.5) * 150, y: f.y + (f.R() - 0.5) * 150, r: 56, t: 1.2, max: 1.2, d: 9 * f.mean, k: f.land, all: true }); } } // stones come down the hill, the works spit fire; the foe is hit too
  for (const m of f.marks) { m.t -= dt; if (m.t > 0) continue; f.ev.push({ t: "slam", x: m.x, y: m.y, r: m.r, k: m.k }); if (dist(m, f) < m.r + 8) sting(f, m.d, m.x, m.y); if (m.all) for (const e of f.foes) if (!e.dead && dist(m, e) < m.r + e.r) hurt(f, e, 34, "land"); } f.marks = f.marks.filter((m) => m.t > 0);
  f.foes = f.foes.filter((e) => !e.dead); const cap = Math.min(15, 8 + run.day * 0.5); if ((f.wait -= dt) <= 0) { if (f.task === "king") f.wait = 5; else { f.wait = f.task === "hold" ? 0.62 : f.task === "hunt" ? 2 : 0.34; if (f.foes.length < cap && (f.left > 0 || f.task === "hold")) { f.left--; rim(f, mix(f)); } } }
  if (f.over) return; if (f.ward && f.ward.hp <= 0) f.over = "lost"; if ((f.task === "wipe" || f.task === "guard") && f.left <= 0 && !f.foes.length) f.over = "win"; if (f.task === "hold" && f.t >= f.end) f.over = "win"; if (f.task === "nest" && !f.foes.some((e) => e.k === "nest")) f.over = "win";
}
// ---- somebody who plays by himself: for 자동 and for the simulator ----
export function lead(f, skill = 1) {
  let ax = 0, ay = 0; const push = (x, y, w) => { const d = Math.hypot(f.x - x, f.y - y) || 1; ax += ((f.x - x) / d) * w; ay += ((f.y - y) / d) * w; }; for (const m of f.marks) if (dist(m, f) < m.r + 34) push(m.x, m.y, 3 * skill); for (const s of f.shots) if (!s.mine && dist(s, f) < 95) { const q = s.vx * (f.y - s.y) - s.vy * (f.x - s.x); ax += (-s.vy / 170) * Math.sign(q || 1) * 1.3 * skill; ay += (s.vx / 170) * Math.sign(q || 1) * 1.3 * skill; }
  for (const e of f.foes) { if (e.dash?.wait > 0 || e.dash) { const q = e.dash.x * (f.y - e.y) - e.dash.y * (f.x - e.x), n = Math.hypot(e.dash.x, e.dash.y); if (dist(e, f) < 270) { ax += (-e.dash.y / n) * Math.sign(q || 1) * 2 * skill; ay += (e.dash.x / n) * Math.sign(q || 1) * 2 * skill; } } if (e.k !== "nest") { const d = dist(e, f) - e.r, w = f.run.arm === "bow" ? 130 : 62; if (d < w) push(e.x, e.y, (1 - d / w) * 1.5 * skill); } }
  const aim = f.task === "nest" ? f.foes.filter((e) => e.k === "nest").sort((a, b) => dist(a, f) - dist(b, f))[0] : nearest(f); if (aim) { const d = dist(aim, f) - aim.r, r = f.run.arm === "bow" ? 210 : 70, w = d > r ? 1 : 0; ax += ((aim.x - f.x) / (d + aim.r)) * w; ay += ((aim.y - f.y) / (d + aim.r)) * w; } if (f.ward && f.foes.length > 3 && dist(f, f.ward) > 105) { ax += (f.ward.x - f.x) / 70; ay += (f.ward.y - f.y) / 70; } ax -= (f.x / A) * 0.5; ay -= (f.y / B) * 0.5;
  const n = Math.hypot(ax, ay); return n < 0.25 ? null : [ax / n, ay / n];
}
