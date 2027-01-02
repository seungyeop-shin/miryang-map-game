// How far he has come, over all the 고장: which are won back, and on which stage. The next stage opens when every one has been won back on this one.
import { TOWNS } from "./towns.js?v=30"; export const LAST = 5;
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
export const saveOf = (t) => "gojang-route" + (t === "miryang" ? "" : "-" + t), wonAt = (t) => +read(saveOf(t) + "-won") || 0, win = (t, i) => write(saveOf(t) + "-won", Math.max(wonAt(t), i));
export const stage = () => Math.min(LAST, 1 + Math.min(...Object.keys(TOWNS).map(wonAt))), rest = (i) => Object.values(TOWNS).filter((t) => wonAt(t.id) < i);
export const chosen = () => Math.max(1, Math.min(stage(), +read("gojang-route-stage") || stage())), choose = (i) => write("gojang-route-stage", i);
export const midway = (t) => { try { const o = JSON.parse(read(saveOf(t))); return o?.v === 6 && !o.over ? o : null; } catch { return null; } };
export const last = () => read("gojang-route-town"), enter = (t) => { write("gojang-route-town", t); location.href = location.pathname + "?town=" + t; }, home = (won) => { location.href = location.pathname + (won ? "?won=" + won : ""); };
