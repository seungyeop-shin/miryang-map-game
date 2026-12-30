// The arts of the seven weapons: four each, three are taken along. cast(k, evo, n, t): k the slot, evo -1 | 0 | 1 its shape, n its power 1..6,
// t the tools of march-rules.js: put(k, {...}) sets a thing loose, way(angle, speed), spot() a place in the crowd, tough() the hardest foe, aim, rnd().
export const SLOTS = ["own", "m1", "m2", "m3"];
const row = (k, t, a, n, gap, f) => { for (let i = 1; i <= n; i++) t.put(k, { x: t.x + Math.cos(a) * i * gap, y: t.y + Math.sin(a) * i * gap * 0.92, ang: a, ...f(i) }); };
const orbit = (k, t, n, R, w, o) => { for (let i = 0; i < n; i++) t.put(k, { a: (i / n) * Math.PI * 2, R, w, ...o }); };
export const MOVES = {
  fist: [
    { name: "백보신권", say: "제자리에서 지른 주먹의 힘이 백 걸음 밖에서 터집니다", cd: 3, evo: [["연환백보", "다섯 곳에서 잇달아 터집니다"], ["백보붕산", "산이 무너지듯 한 곳에서 크게 터집니다"]],
      cast(k, evo, n, t) { const m = evo === 0 ? 5 : 1, r = evo === 1 ? 190 : evo === 0 ? 82 : 105; for (let i = 0; i < m; i++) t.put(k, { s: "force", ...t.spot(), wait: 0.14 + i * 0.12, burst: r, bd: evo === 1 ? 170 : evo === 0 ? 58 : 85 + n * 4, bp: 60, r, t: 0.3, d: 0 }); } },
    { name: "벽공장", say: "손바닥 바람이 점점 커지며 앞을 밀어 버립니다", cd: 3.6, evo: [["사방장", "네 방향으로 함께 밀어냅니다"], ["대수인", "하늘에서 거대한 손바닥이 찍어 누릅니다"]],
      cast(k, evo, n, t) { if (evo === 1) t.put(k, { s: "seal", ...t.spot(), wait: 0.6, burst: 195, bd: 185, r: 195, t: 0 }); else for (let i = 0; i < (evo === 0 ? 4 : 1); i++) t.put(k, { s: "palm", ...t.way(t.aim + (i * Math.PI) / 2, 380), r: 42, grow: 85, t: 1, every: 0.28, d: 30 + n * 2, push: 44 }); } },
    { name: "선풍각", say: "몸을 돌려 차며 둘레의 적을 날려 버립니다", cd: 4.2, evo: [["연환선풍각", "두 배로 오래 돕니다"], ["질풍각", "발차기 바람이 떨어져 나가 돌아다닙니다"]],
      cast(k, evo, n, t) { if (evo === 1) for (const q of [-0.6, 0.6]) t.put(k, { s: "kick", ...t.way(t.aim + q, 170), roam: 1, r: 78, t: 3.2, every: 0.24, d: 20 + n, push: 26 }); else t.put(k, { s: "kick", a: 0, w: 0, R: 0, r: 145, t: evo === 0 ? 2.4 : 1.2, every: 0.22, d: 22 + n, push: 40 }); } },
    { name: "금강부동", say: "금빛 기운이 몸을 감싸 닿는 적을 튕겨 내고 체력을 채웁니다", cd: 6.5, evo: [["금강불괴", "기운이 도는 동안 절반만 다칩니다"], ["사자후", "외침 한 번에 둘레의 적이 모두 넋을 잃습니다"]],
      cast(k, evo, n, t) { if (evo === 1) t.put(k, { s: "roar", wait: 0.12, burst: 290, bd: 80, daze: 2, r: 290, t: 0.35, d: 0 }); else t.put(k, { s: "aura", a: 0, w: 0, R: 0, r: 116, t: 3.4, every: 0.28, d: 15 + n, push: 30, heal: 3 + n, iron: evo === 0 }); } },
  ],
  glaive: [
    { name: "회오리 참", say: "몸을 돌리며 둘레를 거듭 벱니다", cd: 4.6, evo: [["큰 회오리 참", "훨씬 넓게, 더 오래 돕니다"], ["회선도", "도 세 자루가 날아갔다 돌아옵니다"]],
      cast(k, evo, n, t) { if (evo === 1) for (const q of [-0.5, 0, 0.5]) t.put(k, { s: "wheel", ...t.way(t.aim + q, 440), turn: 0.75, r: 66, t: 1.5, every: 0.16, d: 22, push: 14 }); else t.put(k, { s: "spin", a: 0, w: 0, R: 0, r: evo === 0 ? 225 : 160, t: evo === 0 ? 2.4 : 1.6, every: 0.22, d: 17 + n, push: 16 }); } },
    { name: "반월참", say: "커다란 반달 칼기운이 앞의 적을 모두 베고 나아갑니다", cd: 3.2, evo: [["삼월참", "반달 셋이 부채꼴로 나갑니다"], ["만월참", "보름달만 한 칼기운이 천천히 나아갑니다"]],
      cast(k, evo, n, t) { for (const q of evo === 0 ? [-0.4, 0, 0.4] : [0]) t.put(k, { s: "moon", ...t.way(t.aim + q, evo === 1 ? 330 : 540), r: evo === 1 ? 125 : 72, t: evo === 1 ? 2 : 1.1, every: evo === 1 ? 0.5 : 9, d: evo === 1 ? 70 : 62 + n * 3, push: 18 }); } },
    { name: "참마도", say: "앞을 일직선으로 길게 내리칩니다", cd: 3.8, evo: [["십자참", "앞뒤 좌우 네 방향을 함께 가릅니다"], ["단천도", "하늘을 가르듯 훨씬 넓고 길게 가릅니다"]],
      cast(k, evo, n, t) { const w = evo === 1 ? 105 : 66; for (let j = 0; j < (evo === 0 ? 4 : 1); j++) row(k, t, t.aim + (j * Math.PI) / 2, evo === 1 ? 7 : 5, w * 1.05, (i) => ({ s: "cleave", len: i === 1 ? (evo === 1 ? 7 : 5) * w * 1.05 : 0, wait: 0.16 + i * 0.012, burst: w, bd: evo === 1 ? 120 : 78 + n * 3, r: w, t: 0.3, d: 0 })); } },
    { name: "도산", say: "땅에 칼이 박혀 산을 이루고, 지나는 적을 벱니다", cd: 5, evo: [["도산검림", "두 배로 많이 박힙니다"], ["천근도", "집채만 한 칼 한 자루가 박힙니다"]],
      cast(k, evo, n, t) { const big = evo === 1; for (let i = 0; i < (big ? 1 : (evo === 0 ? 9 : 4) + (n >> 1)); i++) t.put(k, { s: "plant", ...t.spot(), wait: 0.3 + i * 0.05, burst: big ? 170 : 58, bd: big ? 150 : 40, r: big ? 140 : 56, t: big ? 4 : 3, every: 0.4, d: big ? 26 : 14 }); } },
  ],
  sword: [
    { name: "어검술", say: "칼 세 자루가 스스로 적을 찾아다닙니다", cd: 4.4, evo: [["검무", "칼 일곱 자루가 함께 춤춥니다"], ["천검", "하늘에서 거대한 칼이 떨어집니다"]],
      cast(k, evo, n, t) { if (evo === 1) t.put(k, { s: "giant", ...t.spot(), wait: 0.6, burst: 180, bd: 190, r: 180, t: 0 }); else for (let i = 0; i < (evo === 0 ? 7 : 3); i++) t.put(k, { s: "sword", ...t.way(t.aim + (i - 1) * 0.7, 560), v: 560, r: 24, t: 3.2, every: 0.15, d: 32, push: 6, jump: 8 + n * 2 }); } },
    { name: "매화검", say: "칼끝이 매화 꽃잎처럼 곳곳에서 번뜩입니다", cd: 3.2, evo: [["매화난무", "꽃잎이 두 배로 흩날립니다"], ["낙매", "떨어진 꽃잎이 한동안 남아 벱니다"]],
      cast(k, evo, n, t) { for (let i = 0; i < (evo === 0 ? 16 : 7) + n; i++) t.put(k, { s: "petal", ...t.spot(), ang: t.rnd() * 6.3, wait: 0.05 + i * 0.05, burst: 54, bd: 42, r: 54, t: evo === 1 ? 2 : 0.25, every: 0.35, d: evo === 1 ? 11 : 0 }); } },
    { name: "검막", say: "칼이 몸 둘레를 돌며 적을 베고 화살을 막습니다", cd: 5.4, evo: [["겹검막", "안팎 두 겹으로 돕니다"], ["만검귀종", "돌던 칼이 마지막에 사방으로 날아갑니다"]],
      cast(k, evo, n, t) { const m = 4 + (n >> 1); orbit(k, t, m, 92, 4.6, { s: "guard", r: 28, t: 3.6, every: 0.3, d: 20, push: 12, guard: 1, out: evo === 1 ? 560 : 0 }); if (evo === 0) orbit(k, t, m + 3, 158, -3.2, { s: "guard", r: 28, t: 3.6, every: 0.3, d: 20, push: 12, guard: 1 }); } },
    { name: "일섬", say: "눈 깜짝할 사이 앞을 한 줄로 가릅니다", cd: 2.8, evo: [["삼섬", "세 갈래로 가릅니다"], ["무영참", "보이지 않는 칼이 여러 곳을 크게 벱니다"]],
      cast(k, evo, n, t) { if (evo === 1) for (let i = 0; i < 4; i++) t.put(k, { s: "petal", big: 1, ...t.spot(), ang: t.rnd() * 6.3, wait: 0.05 + i * 0.1, burst: 105, bd: 82, r: 105, t: 0.3, d: 0 }); else for (const q of evo === 0 ? [-0.38, 0, 0.38] : [0]) row(k, t, t.aim + q, 9, 58, (i) => ({ s: "line", len: i === 1 ? 540 : 0, wait: 0.03 + i * 0.008, burst: 44, bd: 74 + n * 4, r: 44, t: 0.28, d: 0 })); } },
  ],
  spear: [
    { name: "땅창", say: "땅에서 창이 줄지어 솟습니다", cd: 3.4, evo: [["창숲", "세 갈래로 솟아오릅니다"], ["용창", "용 같은 창 하나가 끝까지 꿰뚫습니다"]],
      cast(k, evo, n, t) { if (evo === 1) t.put(k, { s: "dragon", ...t.way(t.aim, 820), r: 74, t: 1, d: 135, push: 60 }); else for (const q of evo === 0 ? [-0.5, 0, 0.5] : [0]) row(k, t, t.aim + q, 4 + (n >> 1), 78, (i) => ({ s: "stab", wait: 0.1 + i * 0.07, burst: 62, bd: 56, bp: 30, r: 62, t: 0.3, d: 0 })); } },
    { name: "연환창", say: "눈으로 못 좇을 만큼 빠르게 거듭 찌릅니다", cd: 3, evo: [["백조창", "두 배로 많이 찌릅니다"], ["회마창", "앞과 뒤를 번갈아 더 세게 찌릅니다"]],
      cast(k, evo, n, t) { for (let i = 0; i < (evo === 0 ? 18 : 9) + n; i++) t.put(k, { s: "jab", ...t.way(t.aim + (t.rnd() - 0.5) * 0.55 + (evo === 1 && i % 2 ? Math.PI : 0), 1250), wait: 0.01 + i * 0.045, r: 24, t: 0.27, d: evo === 1 ? 44 : 29, push: 10 }); } },
    { name: "풍차창", say: "창을 풍차처럼 돌려 적을 쓸고 화살을 막습니다", cd: 5, evo: [["철벽창", "더 크게, 더 오래 돌립니다"], ["비룡풍차", "도는 창이 날아갔다 돌아옵니다"]],
      cast(k, evo, n, t) { if (evo === 1) for (const q of [-0.35, 0.35]) t.put(k, { s: "mill", ...t.way(t.aim + q, 340), turn: 0.9, r: 95, t: 1.8, every: 0.2, d: 24, push: 16 }); else t.put(k, { s: "mill", a: 0, w: 0, R: 0, r: evo === 0 ? 185 : 145, t: evo === 0 ? 3 : 1.9, every: 0.22, d: 18 + n, push: 26, guard: 1 }); } },
    { name: "투창", say: "던진 창이 꿰뚫고 날아가 땅에 꽂히며 터집니다", cd: 3.4, evo: [["삼연투창", "세 자루를 부채꼴로 던집니다"], ["창비", "하늘에서 창이 쏟아져 꽂힙니다"]],
      cast(k, evo, n, t) { if (evo === 1) for (let i = 0; i < 9 + n; i++) t.put(k, { s: "plant", ...t.spot(), wait: 0.3 + i * 0.06, burst: 62, bd: 58, r: 62, t: 0.7, d: 0 }); else for (const q of evo === 0 ? [-0.32, 0, 0.32] : [0]) t.put(k, { s: "javelin", ...t.way(t.aim + q, 860), r: 32, t: 0.55, d: 72, push: 20, end: 105, bd: 72 + n * 4 }); } },
  ],
  axe: [
    { name: "지진", say: "땅을 내리쳐 둘레를 뒤흔듭니다. 맞은 적은 넋을 잃습니다", cd: 4.8, evo: [["세 번 울림", "점점 넓게 세 번 흔들립니다"], ["하늘 도끼", "거대한 도끼가 떨어집니다"]],
      cast(k, evo, n, t) { if (evo === 1) t.put(k, { s: "axe", ...t.spot(), wait: 0.6, burst: 195, bd: 180, daze: 1.6, r: 195, t: 0 }); else for (let i = 0; i < (evo === 0 ? 3 : 1); i++) t.put(k, { s: "quake", wait: 0.2 + i * 0.45, burst: 185 + i * 55, bd: 62 + n * 3, daze: 1.3, r: 185 + i * 55, t: 0 }); } },
    { name: "비부", say: "도끼가 빙글빙글 날아갔다 손으로 돌아옵니다", cd: 3.4, evo: [["쌍비부", "세 자루를 함께 던집니다"], ["벽력부", "적에게서 적으로 튀어 다닙니다"]],
      cast(k, evo, n, t) { if (evo === 1) for (const q of [-0.4, 0.4]) t.put(k, { s: "hatchet", ...t.way(t.aim + q, 520), v: 520, r: 40, t: 2.8, every: 0.12, d: 46, push: 12, jump: 9 + n }); else for (const q of evo === 0 ? [-0.5, 0, 0.5] : [0]) t.put(k, { s: "hatchet", ...t.way(t.aim + q, 440), turn: 0.7, r: 54, t: 1.4, every: 0.18, d: 36 + n * 2, push: 12 }); } },
    { name: "개산", say: "산을 쪼개듯 땅이 앞으로 갈라집니다", cd: 3.8, evo: [["삼분개산", "세 갈래로 갈라집니다"], ["화산개산", "갈라진 틈에서 불길이 솟아 남습니다"]],
      cast(k, evo, n, t) { for (const q of evo === 0 ? [-0.55, 0, 0.55] : [0]) row(k, t, t.aim + q, 6, 74, (i) => ({ s: "crack", wait: 0.1 + i * 0.05, burst: 74, bd: 66 + n * 4, daze: 0.8, r: 70, t: evo === 1 ? 2.8 : 0.5, every: 0.35, d: evo === 1 ? 16 : 0 })); } },
    { name: "선풍부", say: "도끼 두 자루가 몸 둘레를 크게 돕니다", cd: 5.4, evo: [["사방부", "네 자루가 돕니다"], ["소용돌이 도끼", "돌면서 점점 멀리 퍼져 나갑니다"]],
      cast(k, evo, n, t) { orbit(k, t, evo === 0 ? 4 : evo === 1 ? 3 : 2, evo === 1 ? 60 : 112, 5.4, { s: "hatchet", rs: evo === 1 ? 85 : 0, r: 46, t: 3.2, every: 0.22, d: 30 + n * 2, push: 20 }); } },
  ],
  bow: [
    { name: "화살비", say: "적이 몰린 곳에 화살이 쏟아집니다", cd: 4, evo: [["불화살비", "떨어진 자리가 불타오릅니다"], ["유성시", "별똥 같은 큰 화살이 떨어져 터집니다"]],
      cast(k, evo, n, t) { const c = t.spot(), big = evo === 1; for (let i = 0; i < (big ? 4 : 9 + n); i++) { const a = t.rnd() * 6.3, m = (big ? 190 : 135) * Math.sqrt(t.rnd()); t.put(k, { s: "rain", big, x: c.x + Math.cos(a) * m, y: c.y + Math.sin(a) * m * 0.8, wait: 0.3 + i * (big ? 0.14 : 0.05), burst: big ? 105 : 46, bd: big ? 88 : 36, r: big ? 100 : 40, t: evo === 0 ? 2 : 0, every: 0.4, d: 9 }); } } },
    { name: "관통시", say: "빛나는 큰 화살이 끝까지 모두 꿰뚫습니다", cd: 3, evo: [["삼연관통", "세 대를 부채꼴로 쏩니다"], ["관일시", "해를 꿰뚫을 만큼 굵은 화살 한 대"]],
      cast(k, evo, n, t) { for (const q of evo === 0 ? [-0.18, 0, 0.18] : [0]) t.put(k, { s: "ray", ...t.way(t.aim + q, 980), r: evo === 1 ? 70 : 32, t: 0.8, d: evo === 1 ? 190 : 92 + n * 4, push: 12 }); } },
    { name: "추혼시", say: "화살이 적을 따라다니며 거듭 맞힙니다", cd: 3.8, evo: [["백발백중", "여덟 대를 쏩니다"], ["불귀시", "떨어질 줄 모르고 훨씬 오래 쫓습니다"]],
      cast(k, evo, n, t) { for (let i = 0; i < (evo === 0 ? 8 : 4); i++) t.put(k, { s: "seek", ...t.way(t.aim + (i - 1.5) * 0.4, 600), v: 600, r: 20, t: evo === 1 ? 4.5 : 2.4, every: 0.1, d: 34, push: 16, jump: evo === 1 ? 20 + n : 6 + n }); } },
    { name: "벽력시", say: "화약을 매단 화살이 날아가 크게 터집니다", cd: 3.6, evo: [["연주벽력", "네 발을 잇달아 쏩니다"], ["화룡시", "터진 자리가 불바다가 됩니다"]],
      cast(k, evo, n, t) { for (let i = 0; i < (evo === 0 ? 4 : 1); i++) t.put(k, { s: "bomb", ...t.way(t.aim + (evo === 0 ? (i - 1.5) * 0.26 : 0), 700), wait: 0.01 + i * 0.08, r: 24, t: 0.42, d: 20, end: evo === 0 ? 100 : 130, bd: evo === 0 ? 72 : 100 + n * 5, fire: evo === 1 ? 5 : 0 }); } },
  ],
  knife: [
    { name: "만천화우", say: "비도가 소용돌이치며 사방으로 퍼집니다", cd: 3.8, evo: [["나비 비도", "나갔던 비도가 되돌아옵니다"], ["폭혈비", "끝까지 날아간 비도가 터집니다"]],
      cast(k, evo, n, t) { for (let i = 0; i < 14 + n; i++) t.put(k, { s: "knife", ...t.way(t.aim + i * 0.55, 470), wait: 0.01 + i * 0.03, r: 16, t: evo === 0 ? 1.5 : 0.85, turn: evo === 0 ? 0.75 : 0, d: 27, push: 8, ...(evo === 1 ? { end: 56, bd: 32 } : {}) }); } },
    { name: "추혼비도", say: "비도 세 자루가 적을 끝까지 쫓아다닙니다", cd: 3.4, evo: [["칠성추혼", "일곱 자루가 쫓습니다"], ["일격필살", "가장 강한 적의 급소에 꽂힙니다"]],
      cast(k, evo, n, t) { if (evo === 1) t.put(k, { s: "mark", ...t.tough(), wait: 0.35, burst: 62, bd: 300, r: 62, t: 0.3, d: 0 }); else for (let i = 0; i < (evo === 0 ? 7 : 3); i++) t.put(k, { s: "knife", ...t.way(t.aim + (i - 1) * 0.5, 620), v: 620, r: 18, t: 2.6, every: 0.1, d: 36, push: 12, jump: 8 + n }); } },
    { name: "독연막", say: "독 연기를 터뜨려 들어온 적을 서서히 쓰러뜨립니다", cd: 4.6, evo: [["만독진", "세 곳에서 피어오릅니다"], ["절명독", "훨씬 짙고 넓은 독이 퍼집니다"]],
      cast(k, evo, n, t) { for (let i = 0; i < (evo === 0 ? 3 : 1); i++) t.put(k, { s: "smoke", ...t.spot(), wait: 0.25 + i * 0.15, burst: 60, bd: 20, r: evo === 1 ? 140 : 98, t: 4, every: 0.35, d: evo === 1 ? 28 : 14 + n * 2 }); } },
    { name: "회선표", say: "톱니 표창이 몸 둘레를 돌며 벱니다", cd: 5, evo: [["육합표", "여섯 개가 돕니다"], ["나선표", "돌면서 멀리 퍼져 나갑니다"]],
      cast(k, evo, n, t) { orbit(k, t, evo === 0 ? 6 : 3 + (evo === 1 ? 2 : 0), evo === 1 ? 50 : 118, 6, { s: "chakram", rs: evo === 1 ? 95 : 0, r: 30, t: 3.4, every: 0.22, d: 22 + n, push: 9 }); } },
  ],
};
export const SOUL = { // the art of the 고장 lends its nature to the weapon's arts
  ice: "무기 무공에 맞은 적이 이따금 얼어붙습니다", wave: "무기 무공이 적을 더 멀리 밀어냅니다", bolt: "무기 무공이 맞을 때 이따금 벼락이 떨어집니다", bell: "무기 무공에 맞은 적이 이따금 넋을 잃습니다",
  star: "무기 무공이 이따금 세 배로 아픕니다", horse: "무기 무공이 맞을수록 무공이 빨리 돌아옵니다", jade: "무기 무공이 맞을 때마다 체력이 조금씩 찹니다", pagoda: "무기 무공이 단단한 적과 보스에게 더 아픕니다",
  lava: "무기 무공이 불타올라 더 아픕니다", wind: "무기 무공이 닿는 넓이가 넓어집니다", gul: "무기 무공으로 엽전이 더 나옵니다", fall: "무기 무공에 맞은 적이 물에 젖어 잠시 주춤합니다",
};
// how hard each lands, [on the crowd, on a king], for the plain shape and the two later ones: set by weighing (tools/weigh_arms.py), so that no weapon and no art outdoes the rest
export const WEIGHT = {
  fist: { blow: [[1.84, 1.57]], own: [[0.72, 1.45], [0.8, 1.26], [0.63, 1.56]], m1: [[0.86, 2.44], [0.66, 2.34], [1.0, 1.56]], m2: [[1.02, 1.56], [4.18, 1.89], [1.2, 1.64]], m3: [[1.9, 3.88], [6.29, 6.39], [2.47, 4.83]] },
  glaive: { blow: [[1.6, 2.87]], own: [[0.69, 1.52], [0.71, 1.42], [1.74, 0.88]], m1: [[0.91, 2.35], [0.53, 1.46], [0.8, 1.95]], m2: [[1.58, 0.52], [1.0, 0.69], [1.41, 1.11]], m3: [[0.3, 0.47], [0.37, 0.67], [0.47, 1.58]] },
  sword: { blow: [[1.39, 2.34]], own: [[3.92, 2.14], [1.84, 1.94], [0.82, 1.57]], m1: [[0.17, 0.3], [0.27, 0.36], [0.19, 0.26]], m2: [[1.06, 1.07], [1.49, 0.51], [1.52, 1.12]], m3: [[1.05, 0.42], [0.54, 0.21], [0.37, 0.66]] },
  spear: { blow: [[0.74, 1.7]], own: [[3.08, 1.21], [0.8, 0.69], [2.46, 2.33]], m1: [[1.12, 0.6], [1.55, 0.63], [1.44, 1.25]], m2: [[0.73, 1.11], [0.96, 1.38], [1.63, 1.4]], m3: [[3.95, 3.18], [2.24, 2.2], [0.61, 0.75]] },
  axe: { blow: [[0.93, 0.78]], own: [[1.51, 2.63], [0.5, 1.1], [0.93, 1.74]], m1: [[1.13, 0.65], [1.48, 0.49], [6.13, 2.25]], m2: [[1.08, 0.71], [0.57, 0.47], [1.1, 0.73]], m3: [[0.79, 1.03], [4.55, 0.93], [0.54, 1.42]] },
  bow: { blow: [[0.55, 0.37]], own: [[0.86, 0.53], [1.04, 0.45], [1.23, 1.43]], m1: [[2.52, 1.61], [2.28, 1.35], [1.94, 1.75]], m2: [[6.57, 4.01], [4.18, 1.98], [3.46, 1.78]], m3: [[2.6, 2.79], [2.34, 3.44], [2.05, 2.8]] },
  knife: { blow: [[1.69, 0.99]], own: [[0.44, 1.55], [0.67, 1.21], [0.68, 2.77]], m1: [[4.79, 1.12], [2.81, 1.28], [5.95, 0.62]], m2: [[0.38, 1.23], [0.31, 0.63], [0.56, 1.66]], m3: [[0.92, 1.29], [3.96, 1.39], [0.57, 1.5]] },
};
