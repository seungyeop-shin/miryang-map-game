// How the attacks of the monsters look in 길 따라 되찾기: what they throw, where it will land, their rush, and what is left. Sheets: tools/sprites/foe-shot.glsl; rules: route-rules.js (a shot and a mark say in `by` what they are)
import { S, put, glow, shine } from "./sprites.js?v=30"; import { brush } from "./arts-look.js?v=30";
const { P, F, al, turn, light, shade, wake, ring, puff, crater, chips, flame, sd } = brush, T = Math.PI * 2, { sin, cos, min, max, floor, atan2 } = Math;
export const FOEFX = { miryang: ["venom", "stone", "boulder", "ember"], gyeongju: ["arrow", "block", "spike", "boulder", "ember"], seogwipo: ["spine", "ember", "boulder"] }; // ember and boulder: also what the land itself throws
const LOOK = { venom: { hue: "venom", h: 56, n: 15, tail: 74, w: 42 }, arrow: { hue: "dust", h: 31, n: 9, tail: 84, w: 16, long: true }, spine: { hue: "venom", h: 32, n: 14, tail: 60, w: 18, long: true }, stone: { hue: "wet", h: 52, n: 9, tail: 70, w: 38 }, boulder: { hue: "dust", h: 56, n: 9, tail: 60, w: 40 }, ember: { hue: "fire", h: 50, n: 9, tail: 78, w: 42 }, block: { hue: "dust", h: 56, n: 8, tail: 60, w: 40 } };
const film = (x, by, i, a, b, h) => { const s = S["foe-" + by]; put(x, s, ((floor(i) % s.cols) + s.cols) % s.cols, 0, a, b, h); };
export function foeShot(x, s, now) { // it flies a little above its shadow, and comes out of the mouth small
  const o = LOOK[s.by] || LOOK.stone, a = atan2(s.vy, s.vx), age = (s.age = (s.age || 0) + 1 / 60), g = min(1, 0.45 + age * 5), y = s.y - 12, h = o.h * g; shade(x, s.x, s.y + 12, h * (o.long ? 0.5 : 0.36), 0.32);
  wake(x, o.hue, s.x - cos(a) * h * (o.long ? 0.5 : 0.1), y - sin(a) * h * (o.long ? 0.5 : 0.1), a, o.tail * g, o.w * g, now, o.hue === "dust" ? 0.45 : 0.8); light(x, o.hue === "dust" ? "fire" : o.hue, s.x, y, h * 0.85, h * 0.75, o.long ? 0.35 : 0.5);
  if (o.long) turn(x, s.x, y, a, () => film(x, s.by, now * o.n, 0, 0, h)); else { film(x, s.by, now * o.n, s.x, y, h * (1 + 0.05 * sin(now * 17 + s.x))); if (s.by === "ember") for (let i = 0; i < 2; i++) flame(x, now, s.x - cos(a) * (12 + i * 14), y + 12 - sin(a) * (12 + i * 14), h * (0.72 - i * 0.2), i, 0.8); }
}
// ---- where it will come down: the ground reddens and cracks, a rim closes in, and the thing itself falls ----
const DROP = 0.6, FALLS = { boulder: 1.3, ember: 1.25, block: 1.3 };
export function foeMark(x, m, now) {
  const u = min(1, max(0, 1 - m.t / m.max)), r = m.r, q = 0.84, beat = 0.5 + 0.5 * sin(now * (10 + u * 14));
  x.save(); x.translate(m.x, m.y); x.scale(1, q); const g = x.createRadialGradient(0, 0, r * 0.1, 0, 0, r); g.addColorStop(0, `rgba(255,70,30,${0.12 + 0.34 * u})`); g.addColorStop(0.72, `rgba(226,36,20,${0.18 + 0.26 * u})`); g.addColorStop(1, `rgba(120,10,10,${0.34 + 0.2 * u})`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, T); x.fill();
  x.lineWidth = 6; x.strokeStyle = "#2a0608b0"; x.stroke(); x.lineWidth = 2.6; x.strokeStyle = `rgba(255,${floor(130 + 90 * beat)},96,0.95)`; x.stroke(); x.rotate(now * 0.8); x.lineWidth = 5; x.strokeStyle = "#ffc890d0"; const c = r * (1.34 - 0.34 * u); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, c, i * (T / 4) + 0.35, i * (T / 4) + 1.1); x.stroke(); } x.restore();
  shine(x, () => al(x, 0.25 + 0.7 * u, () => P(x, "crater-lit", "red", 0, m.x, m.y, 1.55 * r * (0.5 + 0.5 * u)))); if (FALLS[m.by] && m.t < DROP) shade(x, m.x, m.y, r * (0.75 - 0.5 * (m.t / DROP)), 0.5 * (1 - m.t / DROP));
}
export function foeFall(x, m, now) { // drawn over everyone
  const k = FALLS[m.by]; if (!k || m.t > DROP || m.t <= 0) return; const o = LOOK[m.by], v = m.t / DROP, y = m.y - 10 - 620 * v * (0.35 + 0.65 * v), h = m.r * k; wake(x, o.hue, m.x, y + h * 0.1, T / 4, h * 2.3, h * 0.85, now, o.hue === "dust" ? 0.5 : 0.85); if (m.by === "ember") { light(x, "fire", m.x, y, h, h, 0.6); for (const i of [0, 1, 2]) flame(x, now, m.x + (i - 1) * h * 0.24, y - h * 0.1, h * (i === 1 ? 1.1 : 0.75), i, 0.85); } film(x, m.by, now * 11 + m.x, m.x, y, h);
}
// ---- the line of a rush: a band of dust and points that run along it ----
export function foeLine(x, a, b, r, l, w, u, now) {
  turn(x, a, b, r, () => { const g = x.createLinearGradient(0, 0, l, 0); g.addColorStop(0, `rgba(200,24,16,${0.1 + 0.2 * u})`); g.addColorStop(0.75, `rgba(240,50,26,${0.26 + 0.28 * u})`); g.addColorStop(1, "rgba(255,90,40,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(0, -w * 0.34); x.quadraticCurveTo(l * 0.5, -w * 0.56, l, -w * 0.2); x.lineTo(l, w * 0.2); x.quadraticCurveTo(l * 0.5, w * 0.56, 0, w * 0.34); x.fill();
    const s = min(46, w * 0.62); x.lineJoin = "round"; x.lineCap = "round"; for (let i = 0; i < 5; i++) { const q = (i / 5 + now * 1.5) % 1, d = q * l * 0.94; if (q > u * 1.5 + 0.15) continue; al(x, sin(q * Math.PI) * 0.95, () => { for (const [c, z] of [["#2a0608", 11], ["#ff9a5a", 5]]) { x.strokeStyle = c; x.lineWidth = z; x.beginPath(); x.moveTo(d - s * 0.3, -s * 0.42); x.lineTo(d + s * 0.16, 0); x.lineTo(d - s * 0.3, s * 0.42); x.stroke(); } }); } });
}
export function foeRush(x, e, now) { const a = atan2(e.dash.y, e.dash.x), l = e.r * 5; if (e.dash.air) return; for (const s of [-0.5, 0.5]) wake(x, e.as === "newt" ? "fire" : "dust", e.x - sin(a) * e.r * s, e.y + e.r * 0.3 + cos(a) * e.r * s, a, l, e.r * 1.3, now, 0.75); } // behind one that is rushing
export function foeBurn(x, b, now) { const m = min(1, b.t * 2); crater(x, "fire", 0, b.x, b.y, b.r * 0.95, m * 0.8, m * (0.75 + 0.25 * sin(now * 9 + b.x))); light(x, "fire", b.x, b.y, b.r * 1.5, b.r * 1.1, 0.5 * m); const n = b.r > 34 ? 3 : 1; for (let i = 0; i < n; i++) { const w = i * 2.1 + b.x; flame(x, now + w, b.x + (n > 1 ? cos(w) * b.r * 0.5 : 0), b.y + (n > 1 ? sin(w) * b.r * 0.3 : 0) + 8, b.r * (n > 1 ? 0.95 : 1.5), i, m * 0.9); } }
// ---- what is left: { foe, x, y, r, a, t, max }. Under everyone, and over them ----
export const LASTS = { splat: 0.4, spit: 0.28, slam: 0.8, claw: 0.26 };
export function foeAfterUnder(x, o, u) { if (o.foe !== "slam") return; const k = o.by === "ember" ? "fire" : null, m = min(1, (1 - u) * 2.6); crater(x, k || "red", 0, o.x, o.y, o.r * 0.98, m, k === "fire" ? (1 - u) * 1.2 : 0); ring(x, k === "fire" ? "fire" : "dust", u * 2.2, o.x, o.y, o.r * 1.2); }
export function foeAfter(x, o, u, now) {
  if (o.foe === "splat") { const h = (LOOK[o.by] || LOOK.stone).hue; if (h === "venom" || h === "wet" || h === "fire") F(x, "burst", h, u, o.x, o.y - 10, o.by === "spine" ? 62 : 92); else puff(x, u, o.x, o.y, 60); if (o.by === "venom") puff(x, u, o.x, o.y + 6, 70, "venom"); if (o.by !== "venom") chips(x, o, u, o.x, o.y, o.by === "stone" || o.by === "ember" ? 6 : 3, 42, 22, 15); }
  else if (o.foe === "spit") { const h = (LOOK[o.by] || LOOK.stone).hue; if (h === "dust") puff(x, u, o.x, o.y, 46); else F(x, "burst", h, u, o.x, o.y, 64); }
  else if (o.foe === "claw") turn(x, o.x, o.y, o.a, () => { for (const i of [-1, 0, 1]) F(x, "cut", "red", u * 1.02, (i === 0 ? 8 : 0), i * 17, 30, 0, 96); });
  else if (o.foe === "slam") { if (o.by === "spike") { const s = S["foe-spike"], h = o.r * 2.1, up = u < 0.1 ? u * 10 : u > 0.62 ? max(0, 1 - (u - 0.62) / 0.38) : 1; x.save(); x.beginPath(); x.rect(o.x - h, o.y - h * 1.2, h * 2, h * 1.2 + h * 0.16); x.clip(); put(x, s, 0, 0, o.x, o.y - h * 0.36 + h * (1 - up), h); x.restore(); }
    puff(x, u * 1.5, o.x - o.r * 0.45, o.y + 4, o.r * 1.3); puff(x, u * 1.5 - 0.1, o.x + o.r * 0.5, o.y + 8, o.r * 1.15); if (o.by === "ember") F(x, "boom", null, u * 1.8, o.x, o.y - o.r * 0.25, o.r * 2.3); chips(x, o, u * 1.3, o.x, o.y, o.by === "leap" ? 4 : 11, o.r * 1.1, 74, 22); }
}
