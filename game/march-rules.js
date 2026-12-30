// 고장 되찾기: the swordsman walks freely over the real map of one region (march-lands.js); a hex he stands on and fights in becomes ours, but a crowd that leans on our ground long enough takes it back. Rules only, no drawing (tools/sim_march.mjs plays them too).
// Everything that fights is placed on the screen; g.cam is where the screen's corner is on the map, and a taken hex moves it.
// The fish turned to stone are from the tale of 만어사 in 밀양; the fight, the arts and their numbers are made up.
import { LANDS, ARTS } from "./march-lands.js?v=10"; import { MOVES, SLOTS, SOUL, WEIGHT } from "./march-arms.js?v=10"; import { GROUND, ARM_EL, ART_EL, force, kingOf } from "./march-fate.js?v=10"; import * as SCENE from "./march-scenes.js?v=10"; export { MOVES, SLOTS, SOUL };
export const W = 540, H = 960, TOP = 170, HERO = { x: 270, y: 600 }, MAX = 620;
export const KIND = { // each 고장 has four of its own (LANDS[…].foes): the swarm, a quick one, one that hurts from afar, a hard one. do: what it can do besides biting
  fish: { r: 13, hp: 10, v: 62, bite: 0.21, pay: 1 }, guard: { r: 13, hp: 12, v: 52, bite: 0.23, pay: 1 }, lump: { r: 13, hp: 9, v: 70, bite: 0.19, pay: 1 },
  boar: { r: 17, hp: 34, v: 74, bite: 0.3, pay: 3, do: "dash", hurt: 9, rest: 3.4 }, imp: { r: 15, hp: 26, v: 84, bite: 0.32, pay: 3, do: "leap", hurt: 9, rest: 8 }, newt: { r: 15, hp: 24, v: 92, bite: 0.26, pay: 3, do: "dash", hurt: 7, rest: 2.8, fire: true },
  toad: { r: 16, hp: 26, v: 50, bite: 0.2, pay: 4, do: "lob", hurt: 9, rest: 3.4, from: 330 }, archer: { r: 14, hp: 20, v: 56, bite: 0.2, pay: 4, do: "shoot", hurt: 7, rest: 2.7, from: 350 }, urchin: { r: 15, hp: 24, v: 46, bite: 0.3, pay: 4, do: "burst", hurt: 6, rest: 3.6, from: 250 },
  crab: { r: 25, hp: 130, v: 50, bite: 0.9, pay: 9, hard: 0.4 }, lion: { r: 25, hp: 120, v: 58, bite: 0.8, pay: 9, hard: 0.4, do: "leap", hurt: 13, rest: 4.5 }, harubang: { r: 26, hp: 160, v: 36, bite: 0.9, pay: 9, hard: 0.35, do: "stomp", hurt: 13, rest: 3.8 },
  rock: { r: 34, hp: 330, v: 92, bite: 0, pay: 0, hard: 1 },
};
export const ART = {
  ice: { name: "얼음골 서리창", say: "얼음창 다섯 자루가 줄지어 꿰뚫고 얼립니다", cd: 3, evo: [["서리꽃", "얼음에 쓰러진 적이 터지며 옆의 적까지 터뜨립니다"], ["얼음 기둥", "거대한 얼음 기둥이 떨어져 넓게 얼립니다"]] },
  wave: { name: "밀양강 큰물결", say: "화면을 가득 채운 물결이 적을 밀어냅니다", cd: 6.4, evo: [["겹물결", "물결이 세 번 잇달아 몰아칩니다"], ["소용돌이", "적을 빨아들여 갈아 버리는 소용돌이가 생깁니다"]] },
  bolt: { name: "재약산 벼락", say: "벼락이 떨어져 옆으로 옮겨붙습니다", cd: 2.5, evo: [["벼락 숲", "벼락이 비처럼 쏟아집니다"], ["하늘을 가르는 빛", "굵은 빛줄기가 싸움터를 쓸고 지나갑니다"]] },
};
ART.bell = { name: "돌종 울림", say: "종소리가 퍼지며 둘레의 적을 밀쳐 냅니다", cd: 4, evo: [] };
Object.assign(ART, ARTS);
export const setArm = (arm) => SLOTS.forEach((k, i) => { ART[k] = (MOVES[arm] || MOVES.sword)[i]; }); setArm("sword"); // the slots keep their level when the weapon is changed
export const STAT = { // what coins raise besides the arts
  sword: { name: "공격력", say: "무기가 크게 세지고 무공도 세집니다" }, speed: { name: "속도", say: "더 빨리 걷고 더 자주 벱니다" }, body: { name: "체력", say: "최대 체력이 늘어납니다" },
};
export const ARMS = { // one is carried, and each fights in its own way; from 공격력 TURN on, every so many blows is a great one. hard: how much of its force gets through a hard shell; foot: how fast he walks with it
  fist: { name: "권", move: "태조권", full: "권법", say: "아주 짧고 아주 빠르다. 쉬지 않고 때릴수록 점점 세지고 발도 빠르다", great: "여덟 번째마다 장풍이 앞을 밀어 버린다", cd: 0.17, each: 8, foot: 1.12, hard: 0.7, near: 130 },
  glaive: { name: "도", move: "삼재도법", full: "대도", say: "둘레를 한꺼번에 베고 밀쳐 낸다. 벤 만큼 체력이 조금 돌아온다", great: "세 번째마다 두 배로 넓게 벤다", cd: 0.8, each: 3, near: 230 },
  sword: { name: "검", move: "삼재검법", full: "환도", say: "날아오는 화살과 침을 베어 없앤다. 많이 벨수록 무공이 빨리 돌아온다", great: "네 번째마다 큰 검기가 멀리 날아간다", cd: 0.33, each: 4, near: 360 },
  spear: { name: "창", move: "육합창법", full: "장창", say: "한 줄로 길게 꿰뚫는다. 단단한 껍질에도 잘 박힌다", great: "네 번째마다 창을 돌려 둘레를 쓸어 낸다", cd: 0.4, each: 4, hard: 0.9, near: 340 },
  axe: { name: "도끼", move: "벽력부법", full: "큰도끼", say: "가장 느리고 가장 아프다. 껍질을 부수고 맞은 적은 잠시 넋을 잃는다", great: "세 번째마다 땅이 앞으로 길게 갈라진다", cd: 1.05, each: 3, foot: 0.93, hard: 1, near: 220 },
  bow: { name: "활", move: "국궁 사법", full: "각궁", say: "멀리서 줄줄이 꿰뚫는다. 단단한 적과 보스에게 세 배로 아프다", great: "네 번째마다 화살 일곱 대가 부채꼴로 나간다", cd: 0.42, each: 4, hard: 1, near: 560 },
  knife: { name: "비도", move: "유엽비도", full: "던지는 칼", say: "저절로 적을 찾아가 세 번 튕긴다. 공격력이 오르면 자루가 늘어난다", great: "다섯 번째마다 사방으로 열두 자루를 던진다", cd: 0.36, each: 5, foot: 1.06, near: 420 },
};
export const elOf = (k, arm) => (k === "sword" ? ARM_EL[arm] : SLOTS.includes(k) ? ART_EL[arm][SLOTS.indexOf(k)] : ART_EL[k]); // which of the five forces a blow or an art carries
export const TOP_LV = 30, TURN = 5; // an art changes its shape at level TURN
export const levelOf = (own, k) => own[k] || (STAT[k] ? 0 : 1), price = (own, k, base = {}) => Math.round(HARD.price * HARD.dear ** (levelOf(own, k) - levelOf(base, k))); // base: what he set out with; only this fight's levels make the next one dearer
export function buy(g, k) { // one press on a cell: a level for coins, while the fight goes on
  if (g.over || g.choice || !(STAT[k] || g.arts[k]) || levelOf(g.rank, k) >= TOP_LV || g.money < price(g.rank, k, g.base)) return false;
  g.money -= price(g.rank, k, g.base); g.rank[k] = levelOf(g.rank, k) + 1; const top = g.top; fit(g); g.hp += Math.max(0, g.top - top); g.ev.push({ t: "buy", k }); turn(g, k); return true;
}
function fit(g) { // strength from what is owned
  const o = (k) => levelOf(g.rank, k); g.might = 0.85 * (1 + 0.14 * o("sword")); g.foot = (1 + 0.025 * o("speed")) * (ARMS[g.arm].foot || 1); g.fast = 0.955 ** o("speed"); g.top = 80 + 16 * o("body") + (g.has.berry ? 30 : 0); for (const k in g.arts) g.arts[k].lv = o(k) + (g.arts[k].more || 0);
}
function turn(g, k) { if (ART[k]?.evo.length && g.arts[k] && g.rank[k] >= TURN && g.arts[k].evo < 0) { g.choice = { k, list: ART[k].evo.map(([name, say], evo) => ({ k, name, say, evo })) }; g.ev.push({ t: "choice" }); } }

export let LAND, PLACE, START, GOAL; // the region being fought for
export function setLand(id) { HARD.land = LANDS[id].land || 15; LAND = LANDS[id] || LANDS.miryang; ({ places: PLACE, start: START, goal: GOAL } = LAND); return LAND; }
export const GOOD = { farm: ["논밭", "체력 회복"], mill: ["공장", "무기가 강해짐"], town: ["시내", "필살기 채움"], hill: ["산", "무공이 빨라짐"], wood: ["숲", "체력 조금"] };
export const key = (r, c) => r + "," + c;
const next = (r, c) => { const o = r & 1; return [[r, c - 1], [r - 1, c - 1 + o], [r - 1, c + o], [r, c + 1], [r + 1, c + o], [r + 1, c - 1 + o]].map(([a, b]) => key(a, b)); }; // left, up left, up right, right, down right, down left
export const far = (p, q) => { const cube = (k) => { const [r, c] = k.split(",").map(Number); const x = c - (r - (r & 1)) / 2; return [x, r]; }, [a, b] = cube(p), [c, d] = cube(q); return Math.max(Math.abs(a - c), Math.abs(b - d), Math.abs(a + b - c - d)); };
const id = (r, c) => r * 1000 + c;
export function hexAt(g, x, y) { // which hex a point of the map is on
  const u = g.F.u, gx = g.F.at[0] + x / u, gy = g.F.at[1] + y / (u * g.F.tilt), r0 = Math.floor(gy / 1.5); let best = 9e9, br = 0, bc = 0; for (let r = r0; r < r0 + 2; r++) { const o = 0.5 * (r & 1), c0 = Math.floor(gx / 1.7320508 - o); for (let c = c0; c < c0 + 2; c++) { const d = (gx - 1.7320508 * (c + o)) ** 2 + (gy - 1.5 * r) ** 2; if (d < best) { best = d; br = r; bc = c; } } } return [br, bc]; }
const ours = (g, x, y) => { const [r, c] = hexAt(g, x + g.cam.x, y + g.cam.y); return g.own.has(id(r, c)); }; // (a point on the screen)
export const cost = (g, k) => (HARD.need + g.taken * HARD.more2) * (g.has.rail ? 0.75 : 1) * (g.map.get(k).k === "hill" ? 1.25 : 1) * (g.got.has(k) ? 0.45 : 1);
const claim = (g, k) => { const c = g.map.get(k); g.mine.add(k); g.own.add(id(c.r, c.c)); g.siege.delete(k); };
function press(g, x, y, dt) { const [r, c] = hexAt(g, x + g.cam.x, y + g.cam.y), k = key(r, c); if (g.mine.has(k)) g.siege.set(k, (g.siege.get(k) || 0) + dt * (1 + (g.idle / 4) ** 2)); } // (the longer he hides on it, the harder they push)
function fall(g, dt) { // ground leant on by more than a few gives way, whichever it is
  for (const [k, v] of g.siege) { const n = v - dt * HARD.mend; if (n <= 0) g.siege.delete(k); else if (n < HARD.siege) g.siege.set(k, n); else { const c = g.map.get(k); g.siege.delete(k); g.mine.delete(k); g.own.delete(id(c.r, c.c)); g.fill.delete(k); g.lost++; g.ev.push({ t: "fall", k, c }); } } }
function take(g, k) { // the hex is ours: its good, and whatever it closes in
  const c = g.map.get(k), p = PLACE[k]; claim(g, k); g.fill.delete(k); const first = !g.got.has(k); g.got.add(k); if (first) { g.taken++; g.path.push(k); }
  if (first) { if (c.k === "farm") g.hp = Math.min(g.top, g.hp + 16); if (c.k === "wood") g.hp = Math.min(g.top, g.hp + 5); if (c.k === "mill") g.sword += 0.16; if (c.k === "town") g.rage = Math.min(100, g.rage + 34); if (c.k === "hill") g.quick += 0.05; }
  const side = []; for (const q of g.map.values()) { const kk = key(q.r, q.c); if (!g.mine.has(kk) && open(q) && !PLACE[kk] && next(q.r, q.c).every((n) => g.mine.has(n) || !g.map.get(n) || !open(g.map.get(n)))) { claim(g, kk); g.got.add(kk); side.push(kk); } } // what we surround is ours as well
  look(g, k, 2); for (const q of side) look(g, q, 1); g.ev.push({ t: "take", k, c, side, first }); regrid(g); const x = c.x - g.cam.x, y = c.y - g.cam.y; around(g, x, y, 130, (e) => { if (!e.boss) e.up = Math.max(e.up, 90); hurt(g, e, 30 * grow(g) * g.sword, "sword"); });
  if (p && first) { g.has[p.id] = g.has[p.power] = true; g.found = p; if (p.power === "berry") { fit(g); g.hp = g.top; } if (p.power === "stones") { const q = LAND.arts[3]; if (g.arts[q]) g.arts[q].more = 2; else g.arts[q] = { cd: 0.4, evo: 0, lv: 1 }; fit(g); } g.ev.push({ t: "place", p }); }
}
function pushed(g) { // out of strength: carried back to our own ground, twice; the third time it is over
  if (--g.lives <= 0) { g.hp = 0; g.over = "lose"; g.ev.push({ t: "lose" }); return; }
  g.hp = g.top * 0.85; g.safe = 3; g.siege.clear(); g.idle = 0; g.fill.delete(g.on); if (!g.mine.size) claim(g, START); for (const e of g.foes) if (e.k !== "rock") e.up = Math.max(e.up, 230); const k = [...g.mine].reduce((a, b) => { const d = (q) => { const c = g.map.get(q); return (c.x - g.cam.x - HERO.x) ** 2 + (c.y + 60 - g.cam.y - HERO.y) ** 2; }; return d(b) < d(a) ? b : a; }), c = g.map.get(k); g.back = { x: c.x, y: c.y }; g.ev.push({ t: "pushed" });
}
export function guide(g) { // where to walk when nobody holds the screen; the simulator walks by it too
  const hx = HERO.x + g.cam.x, hy = HERO.y + g.cam.y, go = (x, y, near = 8) => { const d = Math.hypot(x - hx, y - hy); return d < near ? null : [(x - hx) / d, (y - hy) / d]; }; g.weak = g.hp < g.top * (g.weak ? 0.75 : 0.35);
  const rock = g.foes.find((e) => e.k === "rock" && Math.hypot(e.x - HERO.x, e.y - HERO.y) < 260); if (rock) { const s = rock.vx * (HERO.y - rock.y) - rock.vy * (HERO.x - rock.x) > 0 ? 1 : -1, v = Math.hypot(rock.vx, rock.vy); return [(-rock.vy / v) * s, (rock.vx / v) * s]; }
  const front = (score) => { let b = null, m = 9e9; for (const k of g.mine) { const c = g.map.get(k); for (const q of next(c.r, c.c)) { const o = g.map.get(q); if (!o || g.mine.has(q) || !open(o)) continue; const v = score(q, o); if (v < m) { m = v; b = o; } } } return b; };
  for (const p of g.hits) { const dx = HERO.x - p.x, dy = HERO.y - p.y, d = Math.hypot(dx, dy) + 1; if (d < p.r + 24) { if (d > p.r * 0.5) return [dx / d, dy / d]; const c = g.map.get(g.pin || GOAL), a = c.x - hx, b = c.y - hy, m = Math.hypot(a, b) + 1; return [a / m, b / m]; } }
  for (const p of g.shots) { const dx = HERO.x - p.x, dy = HERO.y - p.y, d = Math.hypot(dx, dy) + 1, v = Math.hypot(p.vx, p.vy); if (d < 95 && (dx * p.vx + dy * p.vy) / d / v > 0.86) { const s = p.vx * dy - p.vy * dx > 0 ? 1 : -1; return [(-p.vy / v) * s, (p.vx / v) * s]; } }
  if (g.scene) return SCENE.lead(g); if (g.weak && !g.boss) { let b = null, m = 9e9; for (const k of g.mine) { const c = g.map.get(k), d = Math.hypot(c.x - hx, c.y - hy) - (c.r > (g.on ? +g.on.split(",")[0] : 0) ? 60 : 0) + (g.siege.get(k) || 0) * 2; if (d < m) { m = d; b = c; } } if (b) return go(b.x, b.y + 20); }
  if (g.boss) { const b = g.boss, dx = HERO.x - b.x, dy = HERO.y - b.y, d = Math.hypot(dx, dy); return d < 235 ? [dx / d, dy / d] : d > 300 ? [-dx / d, -dy / d] : null; }
  if (g.on && !(LAND.scenes && held(g) >= HARD.land && !PLACE[g.on]) && !g.mine.has(g.on) && !(g.on === GOAL && !ready(g)) && open(g.map.get(g.on)) && !(g.lost > 12 && g.got.has(g.on) && !PLACE[g.on])) { const c = g.map.get(g.on); return go(c.x, c.y, 14); }
  // where to: the pin, then enough places, then enough ground, then the king's gate. He holds on to a goal until it is his
  const left = Object.keys(LAND.scenes || PLACE).filter((k) => k !== GOAL && !g.got.has(k)), at = (k) => Math.hypot(g.map.get(k).x - hx, g.map.get(k).y - hy), sort = (l) => l.sort((a, b) => at(a) - at(b))[0];
  if (g.pin) g.target = g.pin; else if (ready(g)) g.target = GOAL; else if (sites(g) < HARD.sites && left.length) { if (!left.includes(g.target)) g.target = sort(left); } else { g.target = null; const o = front((k, c) => (k === GOAL ? 9e8 : Math.hypot(c.x - hx, c.y - hy) - next(c.r, c.c).filter((n) => g.mine.has(n)).length * 26)); if (o) return go(o.x, o.y); }
  const c = g.map.get(g.target || START); return go(c.x, c.y);
}
const home = (c) => c.city === LAND.city || key(c.r, c.c) === GOAL, open = (c) => home(c) && c.r >= parseInt(GOAL) - 1;
function look(g, k, n) { // the mist lifts from every hex within n of this one
  for (const [q, c] of g.map) if (!g.seen.has(q) && far(k, q) <= n) { g.seen.add(q); const p = PLACE[q]; if (p && open(c)) g.ev.push({ t: "spot", p, k: q }); else if (g.chests.has(q)) g.ev.push({ t: "spot", chest: true, k: q }); }
}
export const DIRS = ["동", "남동", "남", "남서", "서", "북서", "북", "북동"]; export const toward = (g, k) => { const c = g.map.get(k); return DIRS[(Math.round(Math.atan2(c.y - g.cam.y - HERO.y, c.x - g.cam.x - HERO.x) / (Math.PI / 4)) + 8) % 8]; };
function hide(g) { // what lies in the mist, elsewhere each game: chests, and captains who hold a hex
  const all = [...g.map].filter(([k, c]) => home(c) && c.r > parseInt(GOAL) && !PLACE[k] && !g.mine.has(k) && far(k, START) > 2 && far(k, GOAL) > 1 && Object.keys(LAND.scenes || {}).every((p) => far(k, p) > 3)).map(([k]) => k), draw = () => all.splice((g.rnd() * all.length) | 0, 1)[0];
  for (const what of ["coins", "ginseng", "scroll", "charm", "coins", "scroll"]) { const k = draw(); if (k) g.chests.set(k, what); }
  for (let i = 0; i < 3; i++) { const k = draw(); if (k) g.guards.set(k, { up: true, camp: true }); } for (const k in PLACE) if (k !== GOAL && !LAND.scenes?.[k]) g.guards.set(k, { up: true });
}
function treasure(g, k) { const w = g.chests.get(k); g.chests.delete(k); if (w === "coins") earn(g, Math.round(300 + g.t * 9)); if (w === "ginseng") { g.hp = g.top; g.lives = Math.min(4, g.lives + 1); } if (w === "scroll") g.fury = 25; if (w === "charm") for (const e of [...g.foes]) hurt(g, e, 120 * grow(g), "end"); g.ev.push({ t: "chest", w, k }); }
function guards(g) { // a captain stands on his hex and comes forward when he sees him
  for (const [k, q] of g.guards) { if (!q.up || !g.seen.has(k) || (g.scene && k !== g.scene.k)) continue; const c = g.map.get(k), x = c.x - g.cam.x, y = c.y - g.cam.y, d = Math.hypot(x - HERO.x, y - HERO.y); if (q.foe && (q.foe.gone || !g.foes.includes(q.foe))) { q.hp = q.foe.hp; q.foe = null; } if (!q.foe && d < 480) { spawn(g, LAND.foes[3], x, y); const e = g.foes[g.foes.length - 1], hp = KIND[e.k].hp * HARD.captain * grow(g) * tier(g); Object.assign(e, { elite: true, r: e.r * 1.55, max: hp, hp: q.hp ? Math.min(hp, q.hp) : hp, post: k, cd: 2, v: e.v * 1.1 }); q.foe = e; if (!q.told) g.ev.push({ t: "guard", e }); q.told = true; } }
}
export const held = (g) => { let n = 0; for (const k of g.mine) if (!g.first.has(k)) n++; return n; }, sites = (g) => Object.keys(LAND.scenes || PLACE).filter((k) => k !== GOAL && g.got.has(k)).length, ready = (g) => g.gate || held(g) >= HARD.land && sites(g) >= HARD.sites; // the king comes out only when enough ground is held and enough places are found

export function newGame(F, seed = Date.now(), { rank = {}, evo = {}, coins = 0, arts = LAND.arts.slice(0, 1), moves = SLOTS.slice(0, 3), arm = "sword", plus = {}, stage = 1 } = {}) {
  if (Object.keys(plus).length) rank = Object.fromEntries([...Object.keys(STAT), ...SLOTS, ...LAND.arts].map((k) => [k, (rank[k] || (STAT[k] ? 0 : 1)) + (plus[k] || 0)]));
  const soul = arts[0]; arts = [...moves, soul]; setArm(arm);
  let s = seed >>> 0; const rnd = () => ((s = (s + 0x6d2b79f5) | 0), (((Math.imul(s ^ (s >>> 15), 1 | s) + Math.imul(s ^ (s >>> 7), 61 | s)) ^ s) >>> 0) / 4294967296);
  const g = { rnd, arm: ARMS[arm] ? arm : "sword", blow: 0, t: 0, hp: 100, kills: 0, rage: 0, foes: [], slashes: [], spears: [], waves: [], pools: [], pillars: [], beam: null, boss: null, arts: Object.fromEntries(arts.map((k, i) => [k, { cd: 1.2 + i * 1.5, evo: ART[k].evo.length ? evo[k] ?? -1 : 0, lv: 1 }])), soul, iron: 0, target: null, rank: { ...rank }, base: { ...rank }, stage, king: kingOf(LAND.id, stage), ground: null, evo: { ...evo }, money: coins, earned: 0, choice: null, ult: 0, over: null, ev: [], due: 0, surge: 14, cut: 0, aim: -Math.PI / 2, best: 0, burst: [], grid: new Map(),
    F, own: new Set(), got: new Set(), siege: new Map(), lost: 0, idle: 0, fill: new Map(), on: START, home: true, safe: 0, back: null, map: new Map(F.cells.map((c) => [key(c.r, c.c), c])), mine: new Set(), path: [], taken: 0, has: {}, sword: 1, quick: 1, top: 100, lives: 3, mercy: 0, turn: 0, seen: new Set(), chests: new Map(), guards: new Map(), shots: [], hits: [], fires: [], met: new Set(), fury: 0, combo: 0, walk: 0, side: 0, found: null, bells: [], things: [], trail: 0, scene: null, deeds: {}, calls: {}, loose: [] };
  for (const c of F.cells) if (home(c) && c.r >= parseInt(START) && far(key(c.r, c.c), START) <= LAND.base && !PLACE[key(c.r, c.c)]) { claim(g, key(c.r, c.c)); g.got.add(key(c.r, c.c)); } g.first = new Set(g.mine); hide(g); for (const k of g.mine) look(g, k, 1); look(g, START, 2); for (const k in LAND.scenes || {}) look(g, k, 1); g.ev.length = 0; fit(g); g.hp = g.top; const h = g.map.get(START); g.cam = { x: h.x - HERO.x, y: h.y - HERO.y };
  for (let i = 0; i < 260; i++) spawn(g, LAND.foes[0], 20 + rnd() * (W - 40), TOP + rnd() * 330); return g;
}
export const HARD = { a: 0.1, b: 4.5, full: 290, more: 1.1, bite: 3.4, rest: 5, cut: 0.33, hit: 9, reach: 180, rage: 0.03, boss: 40000, sites: 2, need: 240, more2: 7, land: 15, price: 600, dear: 1.45, near: 150, siege: 75, mend: 3, flow: 0.006, fist: 0.75, axe: 4.4, spear: 1.9, knife: 2, captain: 9, sting: 0.75, mercy: 0.6, gap: 0.3, pole: 1.8, leech: 0.03, dart: 2, step: 1.85, fang: 0.2, wrath: 0.02, skin_fist: 1.55, skin_glaive: 0.88, skin_sword: 0.9, skin_spear: 0.78, skin_axe: 0.82, skin_bow: 0.42, skin_knife: 0.7 }; // skin_: how much of a blow reaches him, so that whoever fights from afar with little room lasts as long as whoever clears his own // (the simulator turns these)
const tier = (g) => (LAND.soft || 1) * HARD.step ** (g.stage - 1), fierce = (g) => (g.scene ? g.scene.bite : 1) * (g.boss ? 1 + (g.t - g.boss.born) * HARD.wrath : 1) * (1 + HARD.fang * (g.stage - 1)) * HARD["skin_" + g.arm]; // every stage: tougher, and it hurts more
const grow = (g) => 1 + g.t * HARD.a + (g.t / 60) ** 2 * HARD.b;
function spawn(g, k, x = 20 + g.rnd() * (W - 40), y = TOP - 40 - (g.sky || 0) + g.rnd() * 30) { if (arguments.length === 2 && g.rnd() < 0.4) { const a = g.rnd() < 0.5 ? -30 : W + 30, b = TOP + g.rnd() * 560; if (!ours(g, a, b)) { x = a; y = b; } } const q = KIND[k], hp = q.hp * grow(g) * tier(g); g.foes.push({ k, x, y, r: q.r, hp, max: hp, v: q.v * (0.85 + g.rnd() * 0.3), ice: 0, hit: 0, up: 0, ph: g.rnd() * 6, cd: 1 + g.rnd() * 3 }); }
const cellOf = (x, y) => ((y / 50) | 0) * 32 + ((x / 50) | 0);
function regrid(g) { g.grid.clear(); for (const e of g.foes) { const c = cellOf(e.x, e.y), a = g.grid.get(c); if (a) a.push(e); else g.grid.set(c, [e]); } }
function around(g, x, y, r, f) { // everyone touching a circle, the boss too
  const m = r + 46; for (let j = ((y - m) / 50) | 0; j <= ((y + m) / 50) | 0; j++) for (let i = Math.max(0, ((x - m) / 50) | 0); i <= ((x + m) / 50) | 0; i++) for (const e of g.grid.get(j * 32 + i) || []) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2) f(e);
  const b = g.boss; if (b && !b.dead && (b.x - x) ** 2 + (b.y - y) ** 2 < (r + b.r) ** 2) f(b);
}
function hurt(g, e, d, by) {
  if (e.dead) return; const whole = by === "scene" ? d : 0; if (g.scene && !whole && !e.boss && by !== "ult" && by !== "end") d *= 0.16; if (e.ice > 0 && by !== "ice") d *= 1.5; const shell = KIND[e.k]?.hard; if (shell && by !== "ult" && by !== "end" && by !== "land") d *= by === "sword" ? Math.max(shell, ARMS[g.arm].hard || 0) : Math.max(shell, 0.6); d *= force(elOf(by, g.arm), e.boss ? g.king : g.ground, e.boss); const w = WEIGHT[g.arm][by === "sword" ? "blow" : by]; if (w) d *= w[by === "sword" ? 0 : (g.arts[by]?.evo ?? -1) + 1][e.boss ? 1 : 0]; d *= g.might; if (g.arts[by]) d *= 1 + 0.22 * (g.arts[by].lv - 1); if (whole) d = whole; g.tally?.(Math.min(d, e.hp), by, e); e.hp -= d; if (d > 4) e.hit = 0.09; if (e.boss) g.ev.push({ t: "bossHit", d, by });
  if (e.hp > 0) return; e.dead = true; g.ev.push({ t: "kill", e, by }); if (e.boss) return win(g);
  g.kills++; g.now++; earn(g, KIND[e.k].pay * (e.elite ? 40 : 1)); if (e.elite) { const q = g.guards.get(e.post); q.up = false; g.ev.push({ t: "captain", e, camp: q.camp }); if (q.camp) { const c = g.map.get(e.post); for (const n of [e.post, ...next(c.r, c.c)]) { const o = g.map.get(n); if (o && open(o) && !PLACE[n] && !g.mine.has(n) && !g.guards.get(n)?.up) take(g, n); } } }
  if (!g.boss && !g.scene && g.on && !g.mine.has(g.on) && !g.guards.get(g.on)?.up) g.fill.set(g.on, (g.fill.get(g.on) || 0) + (Math.hypot(e.x - HERO.x, e.y - HERO.y) < HARD.near ? 1 : 0.35)); g.rage = Math.min(100, g.rage + (KIND[e.k].hard ? 0.15 : HARD.rage)); if (by === "ice" && g.arts.ice.evo === 0) g.burst.push([e.x, e.y]);
}
function win(g) { for (const e of g.foes) if (!e.dead) { e.dead = true; g.kills++; g.ev.push({ t: "kill", e, by: "end" }); } g.foes = []; g.beam = null; g.pools = []; g.waves = []; g.spears = []; g.things = []; g.over = "win"; g.has[PLACE[GOAL].id] = true; g.boss.dead = true; for (const c of g.map.values()) if (home(c)) g.mine.add(key(c.r, c.c)); g.path.push(GOAL); g.ev.push({ t: "win" }); }
const gap = (e) => (e.x - HERO.x) ** 2 + (e.y - HERO.y) ** 2, some = (g) => { const f = g.foes; if (!f.length) return g.boss; const a = f[(g.rnd() * f.length) | 0], b = f[(g.rnd() * f.length) | 0]; return g.boss && g.rnd() < 0.3 ? g.boss : gap(a) < gap(b) ? a : b; };

function strike(g, n) {for (let i = 0; i < n; i++) { const e = some(g); if (!e) break; const x = e.x + (e.boss ? g.rnd() * 120 - 60 : 0), y = e.y; let links = 0; const to = []; around(g, x, y, 100, (q) => { const near = (q.x - x) ** 2 + (q.y - y) ** 2 < (38 + q.r) ** 2; if (near) hurt(g, q, 34, "bolt"); else if (links < 4) { links++; to.push([q.x, q.y]); hurt(g, q, 20, "bolt"); } }); g.ev.push({ t: "bolt", x, y, to, wait: i * 0.045 }); } }
const CAST = {
  ice(g, evo) {
    if (evo === 1) { for (let i = 0; i < 4; i++) { const e = some(g); if (e) g.pillars.push({ x: Math.max(50, Math.min(W - 50, e.x)), y: e.y, t: 0.3 + i * 0.13 }); } g.ev.push({ t: "cast", k: "ice" }); return; }
    const n = 4 + Math.min(6, g.arts.ice.lv); for (let j = 0; j < n; j++) { const i = j - (n - 1) / 2, a = g.aim + i * 0.21; g.spears.push({ x: HERO.x, y: HERO.y - 30, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, a, hits: new Set() }); } g.ev.push({ t: "cast", k: "ice" });
  },
  wave(g, evo) {
    if (evo === 1) { for (let i = 0; i < 3; i++) { const e = some(g); if (e) g.pools.push({ x: e.x, y: e.y, t: 3.4 }); } } else for (let i = 0; i < (evo === 0 ? 3 : 1); i++) g.waves.push({ y: HERO.y + 60, wait: i * 0.55, hits: new Set() }); g.ev.push({ t: "cast", k: "wave" });
  },
  bolt(g, evo) {
    if (evo === 1) { g.beam = { t: 0, a: g.aim, d: g.rnd() < 0.5 ? 1 : -1 }; g.ev.push({ t: "cast", k: "beam" }); return; }
    strike(g, (evo === 0 ? 10 : 3) + Math.min(6, g.arts.bolt.lv));
    g.ev.push({ t: "cast", k: "bolt" });
  },
};
CAST.bell = (g) => { g.bells.push({ x: HERO.x, y: HERO.y, r: 30, hits: new Set() }); g.ev.push({ t: "cast", k: "bell" }); };
// one thing over the field: it may wait (a mark shows where), circle him, wander, bounce or come back; it hurts whoever it touches, and may burst at the end
const thing = (g, k, o) => { const big = o.s && g.soul === "wind" ? 1.22 : 1; g.things.push({ k, x: HERO.x, y: HERO.y, vx: 0, vy: 0, t: 1, age: 0, wait: 0, every: 9, push: 0, d: 10, seen: new Map(), ...o, r: (o.r || 30) * big, ...(o.burst ? { burst: o.burst * big } : {}) }); }, power = (g, k) => Math.min(6, g.arts[k]?.lv || 1);
const spot = (g) => { const e = some(g); return e ? { x: Math.max(30, Math.min(W - 30, e.x)), y: e.y } : { x: HERO.x + (g.rnd() - 0.5) * 300, y: HERO.y - 200 }; }, way = (a, v) => ({ vx: Math.cos(a) * v, vy: Math.sin(a) * v });
Object.assign(CAST, { // few: how many, when a pair calls it along
  star(g, evo) { if (evo === 1) thing(g, "star", { ...spot(g), wait: 0.6, burst: 185, bd: 150, t: 0, r: 185 }); else for (let i = 0; i < (3 + power(g, "star")) * (evo === 0 ? 2 : 1); i++) thing(g, "star", { ...spot(g), wait: 0.3 + i * 0.07, burst: 66, bd: 46, t: 0, r: 66 }); g.ev.push({ t: "cast", k: "star" }); },
  horse(g, evo) { for (const q of evo === 0 ? [-0.45, 0, 0.45] : [0]) thing(g, "horse", { ...way(g.aim + q, 430), r: evo === 1 ? 62 : 44, t: evo === 1 ? 2.4 : 1.4, turn: evo === 1 ? 1.2 : 0, d: 50 + 6 * power(g, "horse"), push: 46 }); g.ev.push({ t: "cast", k: "horse" }); },
  jade(g, evo) { const n = 3 + (power(g, "jade") >> 1); for (let j = 0; j < (evo === 0 ? 2 : 1); j++) for (let i = 0; i < n + j * 2; i++) thing(g, "jade", { a: (i / (n + j * 2)) * Math.PI * 2, R: j ? 158 : 96, w: j ? -3.1 : 4.2, r: 25, t: 3.8, every: 0.3, d: 20, push: 9, fly: evo === 1 }); g.ev.push({ t: "cast", k: "jade" }); },
  pagoda(g) { for (let i = 0; i < 1 + power(g, "pagoda") / 3; i++) thing(g, "pagoda", { ...spot(g), wait: 0.45 + i * 0.15, burst: 92, bd: 85, r: 112, t: 2.6, every: 0.5, d: 15, push: 18 }); g.ev.push({ t: "cast", k: "pagoda" }); },
  lava(g, evo) { if (evo === 1) { g.trail = 3.4; } for (let i = 0; i < 2 + (power(g, "lava") >> 1); i++) thing(g, "lava", { ...spot(g), wait: evo === 0 ? 0.4 + i * 0.12 : 0.15, burst: evo === 0 ? 82 : 0, bd: 70, r: 72, t: 3.4, every: 0.35, d: 17 }); g.ev.push({ t: "cast", k: "lava" }); },
  wind(g, evo) { for (let i = 0; i < (evo === 0 ? 3 : 1); i++) thing(g, "wind", { ...way(g.aim + (i - 1) * (evo === 0 ? 1.1 : 0), evo === 1 ? 95 : 140), roam: 1, r: evo === 1 ? 118 : 66, t: evo === 1 ? 6 : 4.4, every: 0.25, d: (evo === 1 ? 17 : 13) + power(g, "wind"), push: 24 }); g.ev.push({ t: "cast", k: "wind" }); },
  gul(g, evo) { if (evo === 1) thing(g, "gul", { ...way(g.aim, 270), r: 70, t: 2.6, every: 0.5, d: 48, push: 60, roll: 1 }); else for (let i = 0; i < 2 + (power(g, "gul") >> 1); i++) thing(g, "gul", { ...way(g.aim + (i - 1) * 0.5, 430), r: 21, t: 3, every: 0.15, d: 36, push: 20, jump: 8 + power(g, "gul"), split: evo === 0 }); g.ev.push({ t: "cast", k: "gul" }); },
  fall(g) { const n = 6 + (power(g, "fall") >> 1); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; thing(g, "fall", { x: HERO.x + Math.cos(a) * 128, y: HERO.y + Math.sin(a) * 118, wait: 0.12 + i * 0.05, burst: 76, bd: 58, bp: 95, r: 76, t: 0 }); } g.ev.push({ t: "cast", k: "fall" }); },
});
for (const k of SLOTS) CAST[k] = (g, evo) => { ART[k].cast(k, evo, power(g, k), { x: HERO.x, y: HERO.y, aim: g.aim, rnd: g.rnd, way, spot: () => spot(g), put: (n, o) => thing(g, n, o), tough: () => { const e = g.boss || g.foes.reduce((a, b) => (b.hp > (a?.hp || 0) && gap(b) < 420 ** 2 ? b : a), null); return e ? { x: e.x, y: e.y } : spot(g); } }); g.ev.push({ t: "cast", k }); };
function touch(g, e, d, k) { // a blow of one of the weapon's arts, coloured by the art of the 고장
  const q = g.soul, hit = g.rnd(), soft = !e.boss; if (q === "star" && hit < 0.12) d *= 3; if (q === "pagoda" && (e.boss || KIND[e.k].hard)) d *= 1.6; if (q === "lava") d *= 1.25; if (q === "horse") for (const a in g.arts) g.arts[a].cd -= 0.006; if (q === "jade") g.hp = Math.min(g.top, g.hp + 0.05); if (q === "gul" && hit < 0.06) earn(g, 1);
  if (soft) { if (q === "ice" && hit < 0.16) e.ice = Math.max(e.ice, 0.9); if (q === "bell" && hit < 0.16) e.daze = Math.max(e.daze || 0, 0.8); if (q === "wave") e.up = Math.max(e.up, 44); if (q === "fall" && hit < 0.3) e.daze = Math.max(e.daze || 0, 0.35); } if (q === "bolt" && hit < 0.1 && g.t > (g.crack || 0)) { g.crack = g.t + 0.3; strike(g, 1); } hurt(g, e, d, k);
}
function things(g, dt) {
  const up = (e, n) => { if (!e.boss) e.up = Math.max(e.up, n); }, grown = 1 + g.t * 0.008; if (g.trail > 0) { const was = Math.floor(g.trail / 0.2); g.trail -= dt; if (Math.floor(g.trail / 0.2) !== was) thing(g, "lava", { r: 54, t: 2.8, every: 0.35, d: 17 }); }
  for (const p of [...g.things]) {
    if (p.s && p.wait > 0 && !p.burst) { p.x = HERO.x; p.y = HERO.y; }
    if (p.wait > 0) { p.wait -= dt; if (p.wait > 0) continue; if (p.burst) { around(g, p.x, p.y, p.burst, (e) => { up(e, p.bp || 26); (p.s ? touch : hurt)(g, e, p.bd * grown * (e.boss ? 2 : 1), p.k); if (p.daze && !e.boss) e.daze = p.daze; }); g.ev.push({ t: "land", s: p.s, k: p.k, x: p.x, y: p.y, r: p.burst }); } }
    p.age += dt; p.t -= dt; if (p.a !== undefined) { p.a += p.w * dt; p.x = HERO.x + Math.cos(p.a) * p.R; p.y = HERO.y - 6 + Math.sin(p.a) * p.R * 0.88; } else { if (p.roam) { const q = (g.rnd() - 0.5) * 5 * dt * 3, c = Math.cos(q), s = Math.sin(q); [p.vx, p.vy] = [p.vx * c - p.vy * s, p.vx * s + p.vy * c]; if (p.x < 40) p.vx = Math.abs(p.vx); if (p.x > W - 40) p.vx = -Math.abs(p.vx); if (p.y < 150) p.vy = Math.abs(p.vy); if (p.y > H - 210) p.vy = -Math.abs(p.vy); } p.x += p.vx * dt; p.y += p.vy * dt; }
    if (p.grow) p.r += p.grow * dt; if (p.rs) p.R += p.rs * dt; if (p.heal) g.hp = Math.min(g.top, g.hp + p.heal * dt); if (p.iron) g.iron = g.t + 0.1; if (p.guard) g.shots = g.shots.filter((q) => { const no = (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < (p.r + 14) ** 2; if (no) g.ev.push({ t: "parry", x: q.x, y: q.y }); return !no; });
    if (p.turn && p.age > p.turn) { p.turn = 0; p.vx *= -1; p.vy *= -1; p.seen.clear(); }
    let hit = null; if (p.t > 0 && p.d) around(g, p.x, p.y, p.r, (e) => { if ((p.seen.get(e) ?? -9) > p.age - p.every || (p.jump !== undefined && hit)) return; p.seen.set(e, p.age); hit = e; up(e, p.push); (p.s ? touch : hurt)(g, e, p.d * grown * (e.boss ? 1.6 : 1), p.k); });
    if (hit && p.jump !== undefined) { if (--p.jump <= 0) p.t = 0; else { let to = null, m = 260 ** 2; for (let i = 0; i < 14 && g.foes.length; i++) { const e = g.foes[(g.rnd() * g.foes.length) | 0], d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2; if (!e.dead && e !== hit && d < m) { m = d; to = e; } } const a = to ? Math.atan2(to.y - p.y, to.x - p.x) : g.rnd() * 6.3; Object.assign(p, way(a, p.v || 430)); } }
    if (p.t <= 0 && p.end) { around(g, p.x, p.y, p.end, (e) => { up(e, 40); touch(g, e, p.bd * grown, p.k); }); for (let i = 0; i < (p.fire || 0); i++) thing(g, p.k, { s: "rain", x: p.x + Math.cos(i * 1.26) * 62, y: p.y + Math.sin(i * 1.26) * 48, r: 52, t: 2.6, every: 0.4, d: 11 }); g.ev.push({ t: "land", s: p.s, k: p.k, x: p.x, y: p.y, r: p.end }); }
    if (p.t <= 0 && p.out) thing(g, p.k, { s: "sword", x: p.x, y: p.y, ...way(p.a, p.out), r: 26, t: 0.8, d: 60, push: 30 });
    if (p.t <= 0) { if (p.fly) thing(g, "jade", { x: p.x, y: p.y, ...way(p.a, 520), r: 25, t: 0.7, d: 44, push: 30 }); if (p.split) for (let i = 0; i < 3; i++) thing(g, "gul", { x: p.x, y: p.y, ...way(g.rnd() * 6.3, 430), r: 14, t: 1.2, every: 0.15, d: 22, jump: 3 }); }
  }
  g.things = g.things.filter((p) => p.wait > 0 || p.t > 0); if (g.things.length > 160) g.things.splice(0, g.things.length - 160);
}
export const beamAngle = (b) => b.a + b.d * (b.t / 1.15 - 0.5) * 1.7;

export function rage(g) { if (g.rage < 100 || g.ult > 0 || g.over || g.choice) return false; g.rage = 0; g.ult = 1.15; g.ev.push({ t: "ult" }); return true; }
export function pick(g, i) { const c = g.choice; if (!c?.list[i]) return; g.arts[c.k].evo = g.evo[c.k] = i; g.arts[c.k].cd = 0.3; g.choice = null; g.ev.push({ t: "gift", k: c.k }); } // the shape an art takes
const earn = (g, n) => { g.money += n; g.earned += n; };
const move = (g, mx, my) => { g.cam.x += mx; g.cam.y += my; for (const l of [g.foes, g.shots, g.hits, g.fires, g.things, g.spears, g.slashes, g.pillars, g.pools, g.bells, g.waves, g.boss ? [g.boss] : []]) for (const e of l) { if (e.x !== undefined) e.x -= mx; e.y -= my; } g.ev.push({ t: "move", x: mx, y: my }); };
function sweep(g, r, half, d, f) { // everyone within r, and within half an angle of where he aims
  let n = 0; around(g, HERO.x, HERO.y - 6, r, (e) => { const a = Math.atan2(e.y - HERO.y, e.x - HERO.x) - g.aim; if (half < 3 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > half && gap(e) > (e.r + 26) ** 2) return; n++; hurt(g, e, d * (e.boss ? 1.2 : 1), "sword"); if (!e.boss) f?.(e); }); return n;
}
function blow(g, great) { // one blow of what he carries
  const wide = g.has.pavilion ? 1.25 : 1, lv = levelOf(g.rank, "sword"), edge = HARD.hit * (1 + g.t * 0.013) * g.sword * (1 + 0.05 * lv), ev = { t: "slash", great, r: 0, half: 3.2 }, push = (e, n) => { e.up = Math.max(e.up, n); }; g.ev.push(ev);
  const throws = (fan, o) => { for (const q of fan) g.slashes.push({ k: "blade", x: HERO.x, y: HERO.y - 10, a: g.aim + q, go: 0, hits: new Set(), v: 820, reach: HARD.reach, left: 26, wide: 1, d: 1, push: 14, ...o }); }, fans = (n, w) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * w);
  if (g.arm === "glaive") { ev.r = 128 * wide * (great ? 1.7 : 1); const n = sweep(g, ev.r, 9, edge * HARD.pole * (great ? 1.5 : 1), (e) => push(e, great ? 95 : 48)); g.hp = Math.min(g.top, g.hp + Math.min(n, 24) * HARD.leech); }
  if (g.arm === "fist") { ev.r = 98 * wide; ev.half = 1; g.combo = g.t - (g.struck || 0) < 0.8 ? Math.min(40, g.combo + 1) : 0; const n = sweep(g, ev.r, 1, edge * HARD.fist * (1 + g.combo * 0.04), (e) => push(e, 16)); if (n) g.struck = g.t; if (great) throws([0], { k: "palm", v: 560, reach: 420, left: 120, wide: 1.6 * wide, d: 2.4, push: 150 }); }
  if (g.arm === "axe") { ev.r = 150 * wide; ev.half = 1.35; sweep(g, ev.r, 1.35, edge * HARD.axe, (e) => { push(e, 34); e.daze = 0.9; }); if (great) for (let i = 1; i <= 6; i++) { const x = HERO.x + Math.cos(g.aim) * i * 78, y = HERO.y + Math.sin(g.aim) * i * 78; around(g, x, y, 62 * wide, (e) => { hurt(g, e, edge * HARD.axe * 0.9, "sword"); if (!e.boss) { e.daze = 1.2; push(e, 20); } }); g.ev.push({ t: "crack", x, y, r: 62 * wide, i }); } }
  if (g.arm === "spear") { if (great) { ev.r = 190 * wide; sweep(g, ev.r, 9, edge * HARD.spear * 1.3, (e) => push(e, 60)); } else throws(wide > 1 ? [-0.2, 0, 0.2] : [0], { k: "thrust", v: 1500, reach: 300, left: 99, d: HARD.spear, push: 22 }); }
  if (g.arm === "sword") throws(wide > 1 ? [-0.34, 0, 0.34] : [0], great ? { reach: 560, left: 90, wide: 1.9, d: 1.6 } : {});
  if (g.arm === "bow") throws(great ? fans(7, 0.16) : fans(wide > 1 ? 5 : 2, wide > 1 ? 0.12 : 0.14), { k: "arrow", v: 1150, reach: 620, left: 9, d: HARD.dart, push: 24 });
  if (g.arm === "knife") throws(great ? fans(12, Math.PI / 6) : fans(2 + Math.min(4, lv >> 2) + (wide > 1 ? 2 : 0), 0.16), { k: "knife", v: 700, reach: 430, left: 4, d: HARD.knife, push: 15 });
}
const sting = (g, d) => { if (g.safe > 0 || g.t < g.mercy) return; g.mercy = g.t + HARD.mercy; // a breath after each blow, so a crowd cannot land ten at once
  g.hp -= (g.iron > g.t ? 0.5 : 1) * d * HARD.sting * fierce(g) * (1 + g.t * 0.004); g.bit = 0.2; g.ev.push({ t: "ouch" }); };
function act(g, e, dt, dx, dy, d) { // what a foe does besides walking; true: it does not walk now
  const q = KIND[e.k]; if (!q.do && !e.elite) return false; e.cd -= dt;
  if (e.fly > 0) { e.fly -= dt; e.x += e.fx * dt; e.y += e.fy * dt; return true; }
  if (e.dash > 0) { e.dash -= dt; e.x += e.fx * dt; e.y += e.fy * dt; if (q.fire && (e.lit = (e.lit || 0) - dt) < 0) { e.lit = 0.09; if (g.fires.length < 60) g.fires.push({ x: e.x, y: e.y + 6, t: 3 }); } if (!e.bitten && d < e.r + 24) { e.bitten = true; sting(g, q.hurt); } return true; }
  if (e.aim > 0) { e.aim -= dt; if (e.aim <= 0) { e.dash = 0.62; e.bitten = false; } return true; }
  const range = e.elite ? 270 : q.from || 280; if (e.cd > 0 || d > range || g.safe > 0) return !!q.from && d < range * 0.72; if (!e.elite && !q.hard) { if (g.t < g.turn) { e.cd = 0.1 + g.rnd() * 0.5; return false; } g.turn = g.t + HARD.gap; } e.cd = ((q.rest || 3.6) * (0.8 + g.rnd() * 0.5)) / (e.elite ? 1.35 : 1); let what = q.do; if (e.elite) { e.n = (e.n || 0) + 1; what = e.n % 2 ? "stomp" : "burst"; }
  if (what === "dash") { e.aim = 0.55; e.fx = (dx / d) * 430; e.fy = (dy / d) * 430; } const hurtBy = e.elite ? 11 : q.hurt;
  if (what === "leap") { e.fly = 0.7; e.fx = (dx * 0.92) / 0.7; e.fy = (dy * 0.92) / 0.7; g.hits.push({ x: HERO.x - dx * 0.08, y: HERO.y - dy * 0.08, r: q.hard ? 74 : 46, t: 0.7, max: 0.7, d: hurtBy, k: "leap" }); }
  if (what === "lob") { const a = g.rnd() * 6.3, m = g.rnd() * 46; g.hits.push({ x: HERO.x + Math.cos(a) * m, y: HERO.y + Math.sin(a) * m, fx: e.x, fy: e.y, r: 50, t: 1.15, max: 1.15, d: hurtBy, k: "lob" }); g.ev.push({ t: "shot", k: "lob" }); }
  if (what === "stomp") g.hits.push({ x: e.x, y: e.y, r: e.elite ? 150 : 92, t: 0.85, max: 0.85, d: hurtBy, k: "stomp" });
  if (what === "shoot") { const a = Math.atan2(dy, dx); g.shots.push({ k: "arrow", x: e.x, y: e.y - 8, vx: Math.cos(a) * 270, vy: Math.sin(a) * 270, r: 8, t: 2.4, d: hurtBy }); g.ev.push({ t: "shot", k: "arrow" }); }
  if (what === "burst") { const n = e.elite ? 14 : 7, o = g.rnd(); for (let i = 0; i < n; i++) { const a = ((i + o) / n) * Math.PI * 2; g.shots.push({ k: LAND.shot, x: e.x, y: e.y - 6, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, r: 8, t: 2.4, d: hurtBy * (e.elite ? 0.7 : 1) }); } g.ev.push({ t: "shot", k: "burst" }); }
  return true;
}
function dangers(g, dt) { // arrows, spines, falling things and burning ground
  for (const p of g.shots) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; if ((p.x - HERO.x) ** 2 + (p.y - HERO.y) ** 2 < (p.r + 15) ** 2) { p.t = 0; sting(g, p.d); } } if (g.arm === "sword") for (const s of g.slashes) for (const p of g.shots) if ((p.x - s.x) ** 2 + (p.y - s.y) ** 2 < (62 * s.wide) ** 2) { p.t = 0; g.ev.push({ t: "parry", x: p.x, y: p.y }); } g.shots = g.shots.filter((p) => p.t > 0).slice(-90);
  for (const p of g.hits) { p.t -= dt; if (p.t <= 0) { g.ev.push({ t: "slam", x: p.x, y: p.y, r: p.r, k: p.k }); if ((p.x - HERO.x) ** 2 + ((p.y - HERO.y) * 1.25) ** 2 < (p.r + 8) ** 2) sting(g, p.d); } } g.hits = g.hits.filter((p) => p.t > 0);
  let on = false; for (const p of g.fires) { p.t -= dt; if ((p.x - HERO.x) ** 2 + (p.y - HERO.y - 20) ** 2 < 26 ** 2) on = true; } if (on && g.safe <= 0) { g.hp -= 7 * HARD.sting * dt; g.bit = 0.2; } g.fires = g.fires.filter((p) => p.t > 0);
}
const TOOLS = { look, hurt, around, take, sting: (g, d) => sting(g, d / (g.scene?.bite || 1)), captain: (g, k) => g.guards.set(k, { up: true }), shove: (g, x, y) => move(g, x, y) }; export const SCENES = SCENE.SCENES, summon = SCENE.call;
export function step(g, dt, stick) { // stick: which way he is sent, [x, y] no longer than 1, or null
  if (g.over || g.choice || g.found) return;
  if (g.ult > 0) { g.ult -= dt; if (g.ult <= 0) { regrid(g); g.now = 0; for (const e of [...g.foes]) hurt(g, e, 170 * grow(g), "ult"); if (g.boss) hurt(g, g.boss, g.boss.max * 0.09, "ult"); g.ev.push({ t: "ultEnd" }); g.best = Math.max(g.best, g.now); g.foes = g.foes.filter((e) => !e.dead); } return; }
  g.t += dt; g.now = 0; const live = g.foes.length;
  { // walking: slower on enemy ground, in the river and in a crowd
    const hx = HERO.x + g.cam.x, hy = HERO.y + g.cam.y; let vx = 0, vy = 0; if (g.back) { const dx = g.back.x - hx, dy = g.back.y - hy, d = Math.hypot(dx, dy); if (d < 8) g.back = null; else { vx = (dx / d) * 420; vy = (dy / d) * 420; } } else if (stick) { const o = g.on && g.map.get(g.on), v = 185 * g.foot * (g.on && g.mine.has(g.on) ? 1 : 0.78) * (o?.w ? 0.85 : 1) * Math.max(0.45, 1 - (g.press || 0) * 0.05); vx = stick[0] * v; vy = stick[1] * v * 0.9; }
    const may = (x, y) => { const [r, c] = hexAt(g, x, y), o = g.map.get(key(r, c)); return o && open(o); }; let mx = vx * dt, my = vy * dt; if (!may(hx + mx, hy + my)) { if (may(hx + mx, hy)) my = 0; else if (may(hx, hy + my)) mx = 0; else mx = my = 0; } if (mx || my) { move(g, mx, my); g.walk += Math.hypot(mx, my); }
    g.side += ((vx > 1 ? 1 : vx < -1 ? -1 : 0) - g.side) * Math.min(1, dt * 7); const [r, c] = hexAt(g, HERO.x + g.cam.x, HERO.y + g.cam.y); g.on = key(r, c); g.home = g.mine.has(g.on); g.ground = GROUND[g.map.get(g.on)?.k]; if (g.on !== g.was) { g.was = g.on; look(g, g.on, g.map.get(g.on)?.k === "hill" ? 2 : 1); } if (g.chests.has(g.on) && Math.hypot(g.map.get(g.on).x - hx, g.map.get(g.on).y - hy) < 62) treasure(g, g.on); g.fury -= dt; if (!g.gate && ready(g)) { g.gate = true; look(g, GOAL, 1); } if (g.pin && g.got.has(g.pin)) g.pin = null; g.idle = Math.max(0, g.idle + (g.home ? dt : -3 * dt)); g.safe -= dt; if (g.home && !(g.press > 0) && !g.siege.has(g.on)) g.hp = Math.min(g.top, g.hp + dt * HARD.rest); }
  // they come: a steady stream, and now and then a flood
  // the field is kept full: whatever is cut down is soon replaced, and they run until they are close
  if (g.t > g.surge) { g.surge += 19; g.flood = 5; g.ev.push({ t: "flood" }); } g.flood = (g.flood || 0) - dt;
  const want = (g.boss ? HARD.full * 0.72 : HARD.full + g.t * HARD.more) + (g.flood > 0 ? 130 : 0), full = g.scene ? 210 : MAX; g.due = Math.min(12, g.due + Math.max(6, Math.min(170, (want - live) * 1.5)) * dt);
  const [mob, quick, afar, tank] = LAND.foes; while (g.due > 1) { g.due--; if (g.foes.length >= full) continue; const q = g.rnd(), k = g.t > 40 && q < 0.045 ? tank : g.t > 22 && q > 0.93 && g.many < 16 ? afar : g.t > 34 && q < 0.2 ? quick : mob; if (k === afar) g.many++; spawn(g, k); if (!g.met.has(k)) { g.met.add(k); g.ev.push({ t: "meet", k }); } }
  if (g.has.paddy) g.hp = Math.min(g.top, g.hp + dt * 1.1); if (!g.boss && g.on === GOAL && ready(g)) { const hp = HARD.boss * (LAND.crown || 1) * tier(g) * (8 + g.t / 25); const c = g.map.get(GOAL); g.boss = { boss: true, x: c.x - g.cam.x, y: HERO.y - 420, r: 92, hp, max: hp, born: g.t, ice: 0, hit: 0, act: 5, up: 0 }; g.ev.push({ t: "boss" }); }
  guards(g); regrid(g); { const id = LAND.scenes?.[g.on]; if (id && !g.scene && !g.boss && !g.back && !g.deeds[id]?.done) SCENE.open(g, g.on, id, TOOLS); if (g.scene || g.loose.length || Object.keys(g.calls).length) SCENE.play(g, dt, TOOLS); } g.press = 0; g.many = 0; g.bit = (g.bit || 0) - dt;
  for (const e of g.foes) {
    e.hit -= dt; e.ice -= dt; if (e.k === "rock") { e.x += e.vx * dt; e.y += e.vy * dt; e.far = (e.far || 0) + e.v * dt; if (Math.hypot(e.x - HERO.x, e.y - HERO.y) < e.r + 16) { e.dead = true; sting(g, 15); g.ev.push({ t: "crash", x: e.x, y: e.y }); } else if (e.far > 900) e.dead = true; continue; }
    const dx = HERO.x - e.x, dy = HERO.y - e.y, d = Math.hypot(dx, dy) + 0.01; let mx = 0, my = 0; if (KIND[e.k].from) g.many++; e.daze = (e.daze || 0) - dt;
    if (e.elite) { e.up = 0; e.ice = Math.min(e.ice, 0.25); e.daze = Math.min(e.daze, 0.2); const c = g.map.get(e.post); if (Math.hypot(c.x - g.cam.x - e.x, c.y - g.cam.y - e.y) > 230 && !(e.fly > 0)) { const a = c.x - g.cam.x - e.x, b2 = c.y - g.cam.y - e.y, l = Math.hypot(a, b2); e.x += (a / l) * 90 * dt; e.y += (b2 / l) * 90 * dt; } }
    const busy = e.ice <= 0 && e.daze <= 0 && (act(g, e, dt, dx, dy, d) || false); if (e.fly > 0) continue;
    if (e.up > 0) { const q = Math.min(e.up, 420 * dt); e.up -= q; mx = (-dx / d) * q; my = (-dy / d) * q; } else if (!busy && e.ice <= 0 && e.daze <= 0 && d > e.r + 17) { const v = e.v * dt * (d > 430 ? 3 : d > 300 ? 1.8 : d > 170 ? 1.05 : 0.8); mx = (dx / d) * v; my = (dy / d) * v; e.ph += Math.min(v * 0.24, dt * 17); }
    if (e.ice <= 0 && d < e.r + 27) { g.press++; if (g.safe <= 0) { g.hp -= (g.iron > g.t ? 0.5 : 1) * KIND[e.k].bite * dt * HARD.bite * fierce(g); g.bit = 0.2; } }
    const ci = Math.floor(e.x / 50), cj = Math.floor(e.y / 50); for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const a = g.grid.get(j * 32 + i); if (a) for (const o of a) { if (o === e || o.k === "rock") continue; const ax = e.x - o.x, ay = e.y - o.y, m = (e.r + o.r) * 0.86, d2 = ax * ax + ay * ay; if (d2 < m * m && d2 > 0.01) { const q = Math.sqrt(d2), p = ((m - q) / q) * (o.r / (e.r + o.r)) * 0.5; mx += ax * p; my += ay * p * 0.8; } } }
    // our ground turns them away; whoever is caught on it burns up
    if (ours(g, e.x, e.y)) { e.x += mx; e.y += my; hurt(g, e, 45 * dt * grow(g), "land"); } else if (!ours(g, e.x + mx, e.y + my)) { e.x += mx; e.y += my; } else { if (e.up <= 0) press(g, e.x + mx, e.y + my, dt); if (!ours(g, e.x + mx, e.y)) e.x += mx; else if (!ours(g, e.x, e.y + my)) e.y += my; }
    if (e.y > H + 160 || e.x < -190 || e.x > W + 190 || e.y < -420 - (g.sky || 0)) e.gone = true;
  }
  if (g.foes.some((e) => e.gone)) g.foes = g.foes.filter((e) => !e.gone);
  fall(g, dt); dangers(g, dt);
  const b = g.boss; if (b) {
    b.hit -= dt; b.ice = 0; const c = g.map.get(GOAL), dx = HERO.x - b.x, dy = HERO.y - 40 - b.y, d = Math.hypot(dx, dy) + 0.01, wx = b.x + g.cam.x - c.x, wy = b.y + g.cam.y - c.y; if (d > 150) { b.x += (dx / d) * 34 * dt; b.y += (dy / d) * 34 * dt; } if (Math.hypot(wx, wy) > 300) { b.x -= wx * dt * 0.6; b.y -= wy * dt * 0.6; } if (d < b.r + 26 && g.safe <= 0) { g.hp -= 16 * fierce(g) * dt; g.bit = 0.2; } b.act -= dt;
    if (b.act <= 0) { b.act = b.hp < b.max / 2 ? 2.2 : 3.2; b.n = (b.n || 0) + 1; if (b.n % 4 === 0) { g.flood = 5; g.ev.push({ t: "roar" }); } else if (b.n % 2 === 0) { if (LAND.trick === "burst") for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { const a = ((i + j / 2) / 16) * Math.PI * 2; g.shots.push({ k: LAND.shot, x: b.x, y: b.y + 20, vx: Math.cos(a) * (150 + j * 60), vy: Math.sin(a) * (150 + j * 60), r: 9, t: 3.4, d: 8 }); } else for (let i = 0; i < (LAND.trick === "club" ? 3 : 7); i++) { const a = g.rnd() * 6.3, m = LAND.trick === "club" ? i * 40 : 60 + g.rnd() * 170; g.hits.push({ x: HERO.x + Math.cos(a) * m, y: HERO.y + Math.sin(a) * m, r: LAND.trick === "club" ? 96 : 66, t: 0.9 + i * (LAND.trick === "club" ? 0.45 : 0.14), max: 0.9 + i * (LAND.trick === "club" ? 0.45 : 0.14), d: 14, k: LAND.trick }); } g.ev.push({ t: "shot", k: "burst" }); } else { for (const o of b.hp < b.max / 2 ? [-0.32, 0.32] : [0]) { spawn(g, "rock", b.x, b.y + 30); const e = g.foes[g.foes.length - 1], a = Math.atan2(HERO.y - e.y, HERO.x - e.x) + o; e.v = 235; e.vx = Math.cos(a) * e.v; e.vy = Math.sin(a) * e.v; } g.ev.push({ t: "throw" }); } }
  }
  // the sword goes by itself for whoever is nearest, rocks first
  let goal = null; { const A = ARMS[g.arm]; let m = A.near ** 2; for (const e of g.foes) { const d = gap(e) * (e.k === "rock" ? 0.3 : 1); if (d < m) { m = d; goal = e; } } if (b && !b.dead && (!goal || g.rnd() < 0.4)) goal = gap(b) < (A.near + 90) ** 2 ? b : goal; }
  if (goal && g.cut < 0.08) { const a = Math.atan2(goal.y - HERO.y, goal.x - HERO.x); g.aim += Math.atan2(Math.sin(a - g.aim), Math.cos(a - g.aim)) * Math.min(1, dt * 30); }
  g.cut -= dt; if (g.cut <= 0 && goal) { const A = ARMS[g.arm], great = g.fury > 0 || (levelOf(g.rank, "sword") >= TURN && ++g.blow % A.each === 0); g.cut = A.cd * g.fast; blow(g, great); }
  const edge = HARD.hit * (1 + g.t * 0.013) * g.sword * (1 + 0.05 * levelOf(g.rank, "sword"));
  for (const s of g.slashes) { const d = s.v * dt; s.x += Math.cos(s.a) * d; s.y += Math.sin(s.a) * d; s.go += d; const nx = -Math.sin(s.a), ny = Math.cos(s.a), wide = s.k === "blade" || s.k === "palm"; let hop = null;
    for (const o of wide ? [-44, -15, 15, 44] : [0]) around(g, s.x + nx * o * s.wide, s.y + ny * o * s.wide, s.k === "thrust" ? 23 : 15 * s.wide, (e) => { if (s.left <= 0 || s.hits.has(e) || hop) return; s.hits.add(e); s.left--; if (s.k === "knife") hop = e; const big = e.boss || e.elite || KIND[e.k].hard; hurt(g, e, edge * s.d * (s.k === "arrow" && big ? 3 : 1) * (e.boss ? 0.6 : 1), "sword"); if (!e.boss) e.up = Math.max(e.up, s.push); if (s.k === "blade") for (const k in g.arts) g.arts[k].cd -= HARD.flow; });
    if (hop && s.left > 0) { let to = null, m = 230 ** 2; for (let i = 0; i < 18 && g.foes.length; i++) { const e = g.foes[(g.rnd() * g.foes.length) | 0], q = (e.x - s.x) ** 2 + (e.y - s.y) ** 2; if (!e.dead && !s.hits.has(e) && q < m) { m = q; to = e; } } if (to) { s.a = Math.atan2(to.y - s.y, to.x - s.x); s.go = Math.min(s.go, s.reach - 230); } else s.left = 0; } }
  g.slashes = g.slashes.filter((s) => s.left > 0 && s.go < s.reach && s.x > -40 && s.x < W + 40);
  for (const k in g.arts) { const a = g.arts[k]; a.cd -= dt * g.quick; if (a.cd <= 0 && (live || b)) { a.cd = ART[k].cd * 0.95 ** Math.min(12, a.lv - 1) * (a.evo === 1 && k === "bolt" ? 1.5 : 1); CAST[k](g, a.evo); } }
  things(g, dt);
  for (const s of g.spears) { s.x += s.vx * dt; s.y += s.vy * dt; around(g, s.x, s.y, 24, (e) => { if (s.hits.has(e)) return; s.hits.add(e); if (!e.boss) e.ice = 1.7; hurt(g, e, e.boss ? 60 : 19 * (1 + g.t * 0.01), "ice"); }); }
  g.spears = g.spears.filter((s) => s.y > TOP - 60 - (g.sky || 0) && s.y < H + 40 && s.x > -40 && s.x < W + 40);
  for (const p of g.pillars) { p.t -= dt; if (p.t <= 0) { around(g, p.x, p.y, 74, (e) => { if (!e.boss) e.ice = 2.4; hurt(g, e, e.boss ? 130 : 58, "ice"); }); g.ev.push({ t: "pillar", x: p.x, y: p.y }); } } g.pillars = g.pillars.filter((p) => p.t > 0);
  for (const w of g.waves) { if ((w.wait -= dt) > 0) continue; w.y -= 470 * dt; for (const e of b ? [...g.foes, b] : g.foes) if (!e.dead && !w.hits.has(e) && Math.abs(e.y - w.y) < 24 + (e.boss ? 60 : 0)) { w.hits.add(e); if (!e.boss) e.up = Math.max(e.up, e.k === "rock" ? 60 : g.arts.wave.evo === 0 ? 42 : 75); hurt(g, e, e.boss ? 170 : 25 * (1 + g.t * 0.006), "wave"); } } g.waves = g.waves.filter((w) => w.y > TOP - 20 - (g.sky || 0));
  for (const p of g.pools) { p.t -= dt; if (p.t <= 0) { around(g, p.x, p.y, 150, (e) => { if (!e.boss) e.up = Math.max(e.up, 150); }); g.ev.push({ t: "spout", x: p.x, y: p.y }); } around(g, p.x, p.y, 118, (e) => { if (!e.boss) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) + 1; e.x += ((dx + dy * 0.9) / d) * 190 * dt; e.y += ((dy - dx * 0.9) / d) * 190 * dt; } hurt(g, e, (e.boss ? 90 : 62 * (1 + g.t * 0.012)) * dt, "wave"); }); } g.pools = g.pools.filter((p) => p.t > 0);
  for (const w of g.bells) { w.r += 520 * dt; around(g, w.x, w.y, w.r, (e) => { if (w.hits.has(e)) return; w.hits.add(e); if (!e.boss) { e.up = Math.max(e.up, 34); } hurt(g, e, e.boss ? 150 : 30 * (1 + g.t * 0.012), "bell"); }); } g.bells = g.bells.filter((w) => w.r < (330 + 15 * Math.min(6, g.arts.bell?.lv || 1)));
  if (g.beam) { const q = g.beam; q.t += dt; const a = beamAngle(q), c = Math.cos(a), s = Math.sin(a); for (const e of b ? [...g.foes, b] : g.foes) { const dx = e.x - HERO.x, dy = e.y - HERO.y, l = dx * c + dy * s; if (!e.dead && l > 0 && Math.abs(dx * s - dy * c) < 34 + e.r) hurt(g, e, (e.boss ? 620 : 520) * dt, "bolt"); } if (q.t > 1.15) g.beam = null; }
  for (let n = 0; g.burst.length && n < 70; n++) { const [x, y] = g.burst.shift(); around(g, x, y, 27, (e) => hurt(g, e, e.boss ? 5 : 9 * (1 + g.t * 0.008), "ice")); if (n < 26) g.ev.push({ t: "bloom", x, y }); }
  g.best = Math.max(g.best, g.now); if (g.now >= 12) g.ev.push({ t: "many", n: g.now }); if (g.foes.some((e) => e.dead)) g.foes = g.foes.filter((e) => !e.dead);
  if (g.hp <= 0 && !g.over) pushed(g);
  if (!g.over && !g.boss && g.on !== GOAL && !g.mine.has(g.on) && (g.fill.get(g.on) || 0) >= cost(g, g.on)) take(g, g.on);
}
setLand("miryang");
