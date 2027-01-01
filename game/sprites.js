// The painted sheets (tools/sprites draws them): loading, and putting one picture of a film on the field.
import { SHEETS } from "./sprite-sheets.js?v=18";
export const S = {}; const ver = new URL(import.meta.url).search, T = Math.PI * 2;
// (unfolded once only, straight from the file: an <img> beside the bitmap would hold every sheet twice)
export const load = (names) => Promise.all(names.filter((n) => !S[n]).map(async (n) => { let img; for (let t = 0; ; t++) try { const u = new URL(`../assets/sprites/${n}.webp`, import.meta.url).href + ver + (t ? (ver ? "&" : "?") + "again=" + t : ""); if (globalThis.createImageBitmap) { const r = await fetch(u); if (!r.ok) throw new Error(n + " " + r.status); img = await createImageBitmap(await r.blob()); } else { img = new Image(); img.src = u; await img.decode(); } break; } catch (e) { if (t > 3) throw e; await new Promise((ok) => setTimeout(ok, 400 * (t + 1))); } const [w, h, cols] = SHEETS[n]; S[n] = { img, w, h, cols }; }));
export const face8 = (a) => (((Math.round((a - Math.PI / 2) / (Math.PI / 4)) % 8) + 8) % 8); // which row looks along this angle
export function put(x, s, i, r, a, b, h, w = (h * s.w) / s.h) { x.drawImage(s.img, i * s.w, r * s.h, s.w, s.h, a - w / 2, b - h / 2, w, h); }
export function film(x, n, q, a, b, h, w) { const s = S[n]; put(x, s, Math.max(0, Math.min(s.cols - 1, Math.floor(q * s.cols))), 0, a, b, h, w); } // q from 0 to 1
export function loop(x, n, t, a, b, h, w) { const s = S[n]; put(x, s, ((Math.floor(t) % s.cols) + s.cols) % s.cols, 0, a, b, h, w); }
export function frozen(n) { const s = S[n], c = document.createElement("canvas"); c.width = s.img.width; c.height = s.img.height; const q = c.getContext("2d"); q.drawImage(s.img, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = "#7fd4ffa8"; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = "soft-light"; q.drawImage(s.img, 0, 0); return { ...s, img: c }; }
const dyed = new Map(); export function tint(n, c, z = 0) { const k = n + c; if (dyed.has(k)) return dyed.get(k); const s = S[n], o = document.createElement("canvas"); o.width = z || s.w; o.height = z || s.h; const q = o.getContext("2d"); q.drawImage(s.img, 0, 0, s.w, s.h, 0, 0, o.width, o.height); q.globalCompositeOperation = "multiply"; q.fillStyle = c; q.fillRect(0, 0, o.width, o.height); q.globalCompositeOperation = "destination-in"; q.drawImage(s.img, 0, 0, s.w, s.h, 0, 0, o.width, o.height); dyed.set(k, o); return o; }
export const glow = (x, c, a, b, r, q = r) => x.drawImage(tint("fx-glow", c, 64), a - r, b - q, r * 2, q * 2);
export const ring = (x, c, a, b, r, q = r) => x.drawImage(tint("fx-ring", c), a - r * 1.16, b - q * 1.16, r * 2.32, q * 2.32); // r is where its rim is
export const shine = (x, f) => { const o = x.globalCompositeOperation; x.globalCompositeOperation = "lighter"; f(); x.globalCompositeOperation = o; };
export function arc(x, r) { const s = S["fx-slash"], h = (2 * r * s.h) / s.w; x.drawImage(s.img, -r, -0.42 * r - h, 2 * r, h); } // the mark of a blade whose hand is at 0, 0, going up
export function zap(x, a, b, c, d, seed, w, col = ["#ff9a1f", "#ffd84a", "#fff"]) { // lightning from one point to another
  const n = Math.max(3, Math.min(12, Math.hypot(c - a, d - b) / 46) | 0), j = Math.min(30, Math.hypot(c - a, d - b) * 0.09), p = [[a, b]]; for (let i = 1; i < n; i++) { const q = i / n; p.push([a + (c - a) * q + Math.sin(seed * 3.1 + i * 12.9) * j, b + (d - b) * q + Math.cos(seed * 1.7 + i * 7.3) * j * 0.4]); } p.push([c, d]);
  x.lineJoin = x.lineCap = "round"; const go = (l, m, k) => { x.beginPath(); l.forEach(([e, f], i) => (i ? x.lineTo(e, f) : x.moveTo(e, f))); x.strokeStyle = k; x.lineWidth = m; x.stroke(); };
  shine(x, () => { const o = x.globalAlpha; x.globalAlpha = o * 0.22; go(p, w * 5, col[0]); x.globalAlpha = o * 0.55; go(p, w * 2.2, col[1]); x.globalAlpha = o; }); go(p, w * 1.5, col[1]); go(p, w * 0.7, col[2]);
  if (w > 5) for (let i = 2; i < p.length - 1; i += 3) { const [e, f] = p[i], s = Math.sin(seed + i) > 0 ? 1 : -1; go([[e, f], [e + s * 22, f + 20], [e + s * 34, f + 52]], w * 0.45, col[1]); }
}
export { T };
