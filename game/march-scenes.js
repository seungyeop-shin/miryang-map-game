// Places where something else is done than cutting: at 만어산 stones are pushed down on the crowd, at 밀양역 it is led before the train. Rules only.
// Everything here lies on the map (not on the screen): a stone or a train is at x, y whatever the camera does.
const HERO = { x: 270, y: 600 }, W = 540;
export const SCENES = {
  stones: { name: "만어산 돌강", call: "돌강", how: "바위로 다가가 밀면 굴러갑니다", tip: "돌이 된 적은 무기가 잘 안 듣는다", unit: "깔린 적", need: 240, bite: 0.28 },
  rail: { name: "밀양역", call: "기차", how: "적을 선로로 모으고 피하세요", tip: "종이 울리면 붉은 선로에서 비켜서세요", unit: "치인 적", need: 200, bite: 0.28 },
};
export const WARN = 2.7, SPAN = 950, FAST = 1150, LANE = 66; // how long the bell rings, how long and how fast a train is, how far the two tracks are from the middle
const SPOTS = [[-170, -130], [-45, -205], [110, -150], [215, -40], [-215, 40]], CALM = 22; // where the stones lie; seconds between two calls
const at = (g) => [HERO.x + g.cam.x, HERO.y + g.cam.y];
const hitting = (g, t, e, share) => t.hurt(g, e, e.boss ? e.max * share.king : e.elite ? e.max * share.captain : 1e9, "scene");

export function open(g, k, id, t) { // he sets foot in the place
  const c = g.map.get(k), old = g.deeds[id]; g.scene = { id, k, x: c.x, y: c.y, n: old?.n || 0, boss: old?.boss || 0, t: 0, next: 3.2, stones: id === "stones" ? SPOTS.map(([a, b], i) => ({ slot: i, x: c.x + a, y: c.y + b, r: 50, drop: 0.2 + i * 0.12, vx: 0, vy: 0, roll: 0, n: 0 })) : [], lane: null, ...SCENES[id] }; g.siege.clear(); t.look(g, k, 2); for (const q of g.guards.values()) if (q.foe) { q.foe.gone = true; q.hp = q.foe.hp; q.foe = null; } g.ev.push({ t: "scene", id });
}
function crush(g, t, x, y, r, m, share) { // whoever is under it now; m: the thing itself, which hits a big one only once
  const a = x - g.cam.x, b = y - g.cam.y; let n = 0; t.around(g, a, b, r, (e) => { if (e.k === "rock") return; if (e.boss || e.elite) { if (m.hit?.has(e)) return; (m.hit ||= new Set()).add(e); hitting(g, t, e, share); g.ev.push({ t: "slam", x: e.x, y: e.y, r: 90, k: "stomp" }); } else { hitting(g, t, e, share); } if (e.dead) n++; }); if (n) { m.n += n; const s = g.scene; if (s && !m.called) s.n += n; } return n;
}
function roll(g, t, s, dt) { // a loose stone: downhill is toward the foot of the screen, so what is pushed up comes back
  s.vy += 330 * dt; const v = Math.hypot(s.vx, s.vy), top = 640; if (v > top) { s.vx *= top / v; s.vy *= top / v; } s.x += s.vx * dt; s.y += s.vy * dt; s.go = (s.go || 0) + dt; s.roll += (v * dt) / 95; crush(g, t, s.x, s.y, s.r, s, { king: 0.03, captain: 0.5 });
  const [hx, hy] = at(g); if (!s.called && s.go > 0.7 && !s.bit && Math.hypot(s.x - hx, s.y - hy) < s.r + 12) { s.bit = true; t.sting(g, 14); }
  return s.go > 3.4 || Math.abs(s.x - g.cam.x - W / 2) > 520 || s.y - g.cam.y > 1130;
}
function train(g, t, m, dt) { // m: { y, dir, head } — head is where its front is
  m.head += m.dir * FAST * dt; const len = SPAN, tail = m.head - m.dir * len, lo = Math.max(Math.min(m.head, tail), g.cam.x - 40), hi = Math.min(Math.max(m.head, tail), g.cam.x + W + 40), [hx, hy] = at(g);
  if (hi > lo) { for (let x = lo; x <= hi; x += 46) crush(g, t, x, m.y, 34, m, { king: 0.07, captain: 0.5 }); if (!m.called && !m.bit && hx > lo && hx < hi && Math.abs(hy - m.y) < 44) { m.bit = true; t.sting(g, 26); t.shove(g, 0, hy < m.y ? -70 : 70); } }
  return m.dir > 0 ? tail > g.cam.x + W + 60 : tail < g.cam.x - 60;
}
export function play(g, dt, t) { // one moment of the place he is in, and of whatever he has called
  for (const k in g.calls) g.calls[k] = Math.max(0, g.calls[k] - dt);
  g.loose = g.loose.filter((m) => { if ((m.wait -= dt) > 0) return true; const done = m.head === undefined ? roll(g, t, m, dt) : train(g, t, m, dt); if (done && m.n > 9) g.ev.push({ t: "swept", n: m.n }); return !done; });
  const s = g.scene; if (!s) return; s.t += dt; const [hx, hy] = at(g), away = Math.hypot(hx - s.x, hy - s.y);
  if (away > 720 || g.back) { g.deeds[s.id] = { n: s.n, boss: s.boss === 1 ? 0 : s.boss }; g.scene = null; g.ev.push({ t: "left", id: s.id }); return; }
  if (s.id === "stones") for (const m of s.stones) {
    if (m.drop > 0) { m.drop -= dt; if (m.drop <= 0) { Object.assign(m, { x: s.x + SPOTS[m.slot][0], y: s.y + SPOTS[m.slot][1], vx: 0, vy: 0, n: 0, go: 0, bit: false, hit: null, moving: false }); g.ev.push({ t: "thud", x: m.x - g.cam.x, y: m.y - g.cam.y }); } continue; }
    if (m.moving) { if (roll(g, t, m, dt)) { if (m.n > 5) g.ev.push({ t: "swept", n: m.n }); m.moving = false; m.drop = 1.7; } continue; }
    const dx = m.x - hx, dy = m.y - hy, d = Math.hypot(dx, dy) + 0.01; if (d < m.r + 24 && g.walk !== m.was) { m.moving = true; m.vx = (dx / d) * 430; m.vy = (dy / d) * 430; g.ev.push({ t: "push", x: m.x - g.cam.x, y: m.y - g.cam.y }); }
  }
  if (g.scene?.id === "stones") for (const m of s.stones) m.was = g.walk;
  if (s.id === "rail") {
    if (s.lane) { s.lane.warn -= dt; if (s.lane.warn <= 0) { g.loose.push({ y: s.lane.y, dir: s.lane.dir, head: s.lane.dir > 0 ? g.cam.x - 60 : g.cam.x + W + 60, n: 0, wait: 0 }); g.ev.push({ t: "train" }); s.lane = null; s.next = Math.max(2.6, 4.6 - s.t * 0.02); } }
    else if (!g.loose.some((m) => m.head !== undefined) && (s.next -= dt) <= 0) { const up = g.rnd() < 0.5; s.lane = { y: s.y + (up ? -LANE : LANE), dir: g.rnd() < 0.5 ? 1 : -1, warn: WARN }; g.ev.push({ t: "warn" }); }
  }
  if (!s.boss && s.n >= s.need / 2) { s.boss = 1; t.captain(g, s.k); } if (s.boss === 1 && !g.guards.get(s.k)?.up) s.boss = 2;
  if (s.n >= s.need && s.boss === 2) { g.scene = null; g.deeds[s.id] = { done: true }; g.calls[s.id] = 0; g.ev.push({ t: "cleared", id: s.id }); t.take(g, s.k); }
}
export function call(g, id) { // what was won here comes when he calls
  if (!(id in g.calls) || g.calls[id] > 0 || g.over || g.scene || g.ult > 0) return false; g.calls[id] = CALM; const b = g.boss, near = g.foes.filter((e) => Math.hypot(e.x - HERO.x, e.y - HERO.y) < 360), mid = b && !b.dead ? b : near.length ? { x: near.reduce((a, e) => a + e.x, 0) / near.length, y: near.reduce((a, e) => a + e.y, 0) / near.length } : HERO;
  if (id === "rail") { const dir = g.rnd() < 0.5 ? 1 : -1; g.loose.push({ y: g.cam.y + Math.max(120, mid.y + (b ? 30 : 0)), dir, head: dir > 0 ? g.cam.x - 60 : g.cam.x + W + 60, n: 0, wait: 0.7, called: true }); }
  if (id === "stones") for (let i = 0; i < 5; i++) { const x = Math.max(50, Math.min(W - 50, mid.x + (i - 2) * 105)); g.loose.push({ x: g.cam.x + x, y: g.cam.y - 60 - (g.sky || 0), r: 50, vx: (g.rnd() - 0.5) * 60, vy: 420, roll: g.rnd(), n: 0, wait: 0.15 + i * 0.16, called: true }); }
  g.ev.push({ t: "called", id }); return true;
}
export function lead(g) { // how the one who walks by himself does it
  const s = g.scene, [hx, hy] = at(g), to = (x, y, near = 6) => { const d = Math.hypot(x - hx, y - hy); return d < near ? null : [(x - hx) / d, (y - hy) / d]; };
  if (s.id === "rail") { const l = s.lane, run = g.loose.find((m) => m.head !== undefined); if (run || (l && l.warn < 1.1)) { const y = (l || run).y, side = Math.abs(hy - y) < 8 ? (y < s.y ? -1 : 1) : Math.sign(hy - y); return Math.abs(hy - y) > 92 ? null : [0, side]; } const y = l ? l.y : s.y; return to(s.x + Math.sin(g.t * 0.9) * 110, y, 10); }
  for (const m of s.stones) if (m.moving && m.vy > 0 && Math.abs(m.x - hx) < 80 && hy > m.y && hy - m.y < 330) return [m.x > hx ? -1 : 1, 0];
  if (Math.hypot(s.x - hx, s.y - hy) > 330) return to(s.x, s.y); const chief = s.boss === 1 && g.foes.find((e) => e.elite && !e.dead && Math.hypot(e.x + g.cam.x - s.x, e.y + g.cam.y - s.y) < 520);
  let best = null, top = -9e9; for (const m of s.stones) { if (m.moving || m.drop > 0) continue; let a = 0, b = 0, n = 0; for (const e of chief ? [chief] : g.foes) { const p = e.x + g.cam.x - m.x, q = e.y + g.cam.y - m.y; if (p * p + q * q < 420 ** 2) { a += p; b += q; n++; } } const d = Math.hypot(a, b) || 1, u = [a / d, b / d], v = n - Math.hypot(m.x - hx, m.y - hy) * 0.35; if (v > top) { top = v; best = { m, u }; } }
  if (!best) return to(s.x, s.y); const { m, u } = best, dx = m.x - hx, dy = m.y - hy, d = Math.hypot(dx, dy); if ((dx * u[0] + dy * u[1]) / d > 0.55) return [dx / d, dy / d]; const px = m.x - u[0] * 96, py = m.y - u[1] * 96; if (d < 92) { const w = Math.sign(dx * u[1] - dy * u[0]) || 1; return [(-dy / d) * w * 0.9 - (dx / d) * 0.4, (dx / d) * w * 0.9 - (dy / d) * 0.4]; } return to(px, py, 10) || [dx / d, dy / d];
}
