// The five forces and the forge: which ground suits which hand, what a won 고장 gives, and how likely a stone is to take. Rules only.
// 상극: 나무는 흙을, 흙은 물을, 물은 불을, 불은 쇠를, 쇠는 나무를 이긴다.
export const EL = { wood: ["나무", "木", "#6fce6a"], earth: ["흙", "土", "#e0b050"], water: ["물", "水", "#5aa8ff"], fire: ["불", "火", "#ff6a45"], metal: ["쇠", "金", "#d5dbe8"] };
const RING = ["wood", "earth", "water", "fire", "metal"]; // each beats the next
export const beats = (a) => RING[(RING.indexOf(a) + 1) % 5], turned = (a, n) => RING[(RING.indexOf(a) + n) % 5];
export const GROUND = { wood: "wood", mill: "fire", farm: "earth", hill: "metal", town: "water" }; // 숲 공장 논밭 산 시내
export const ARM_EL = { fist: "earth", glaive: "metal", sword: "water", spear: "wood", axe: "metal", bow: "fire", knife: "water" };
export const ART_EL = { // the four arts of a weapon are of four forces, so three of them never cover everything
  fist: ["earth", "wood", "fire", "metal"], glaive: ["wood", "water", "fire", "metal"], sword: ["metal", "wood", "water", "fire"], spear: ["earth", "wood", "metal", "fire"], axe: ["earth", "metal", "fire", "wood"], bow: ["fire", "metal", "wood", "water"], knife: ["wood", "metal", "fire", "water"],
  ice: "water", wave: "water", bolt: "fire", bell: "metal", star: "fire", horse: "earth", jade: "wood", pagoda: "earth", lava: "fire", wind: "wood", gul: "wood", fall: "water" };
export const KING_EL = { miryang: "water", gyeongju: "earth", seogwipo: "fire" };
export const GOOD_FOR = 1.5, BAD_FOR = 0.65, KING_GOOD = 1.9, KING_BAD = 0.5; // against a king it counts for more
export const fit = (mine, theirs) => (!mine || !theirs ? 0 : beats(mine) === theirs ? 1 : beats(theirs) === mine ? -1 : 0), force = (mine, theirs, king) => (king ? [KING_BAD, 1, KING_GOOD] : [BAD_FOR, 1, GOOD_FOR])[fit(mine, theirs) + 1];
export const kingOf = (land, stage = 1) => turned(KING_EL[land], (stage - 1) * 2); // another force at every stage

export const TOP_PLUS = 15, LUCK = 0.2, PITY = 0.05; // a charm adds LUCK, every failure on the same cell adds PITY until it takes
const ODDS = [1, 1, 0.95, 0.85, 0.75, 0.65, 0.55, 0.45, 0.4, 0.35, 0.3, 0.25, 0.2, 0.15, 0.1];
export const chance = (n, charm = false, missed = 0) => (n >= TOP_PLUS ? 0 : Math.min(1, ODDS[n] + (charm ? LUCK : 0) + missed * PITY)), stones = (n) => 1 + (n >> 1);
export function forge(camp, k, charm, rnd = Math.random) { // one try on a cell: "up", "miss", or null when it cannot be paid. A miss costs the stones and nothing else
  const n = camp.plus[k] || 0, c = stones(n); if (n >= TOP_PLUS || camp.stones < c || (charm && !camp.charms)) return null;
  camp.stones -= c; if (charm) camp.charms--; if (rnd() < chance(n, charm, camp.miss[k] || 0)) { camp.plus[k] = n + 1; delete camp.miss[k]; return "up"; } camp.miss[k] = (camp.miss[k] || 0) + 1; return "miss";
}
export const BOX = [["나무 상자", 6, 0.5, 0], ["은 상자", 11, 1, 0.25], ["금 상자", 20, 3, 1]]; // name, stones, charms, chance of a 비급 (a sure +1)
export function openBox(camp, stage, cells, rnd = Math.random) {
  const q = rnd() - (stage - 1) * 0.02, grade = q < 0.1 ? 2 : q < 0.4 ? 1 : 0, [name, st, ch, book] = BOX[grade], got = { grade, name, stones: Math.round(st * (1 + 0.25 * (stage - 1)) * (0.8 + rnd() * 0.5)), charms: Math.floor(ch + rnd()), book: null };
  camp.stones += got.stones; camp.charms += got.charms; const open = cells.filter((k) => (camp.plus[k] || 0) < TOP_PLUS); if (open.length && rnd() < book) { const k = open[(rnd() * open.length) | 0]; camp.plus[k] = (camp.plus[k] || 0) + 1; got.book = k; } return got;
}
