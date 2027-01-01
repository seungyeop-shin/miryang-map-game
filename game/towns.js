// The 고장 of 길 따라 되찾기: where one starts, who waits at the end, who stands in the way, what each place teaches and gives. Rules: route-rules.js
// What is said of a real place was looked up (see march-lands.js); monsters, kings, arts and their numbers are made up.
// pack: [the many, the one that charges, the one that shoots, the hard one]; `as` in a foe says which of these it behaves like.
// power: berry = more health, stones = hits harder, paddy = health after every win, rail = three more days, pavilion = the weapon reaches wider
const GIFTS = { berry: "최대 체력 +40, 체력 가득", stones: "공격력 +15%", paddy: "이길 때마다 체력 +15", rail: "길이 빨라져 3일 더", pavilion: "무기가 더 넓게 나감" };
const place = (id, power, art, name, tag, say, o) => ({ id, power, art, name, tag, say, gift: GIFTS[power], ...o });
const BIG = { chief: { r: 50, hp: 1150, v: 74, d: 17, coin: 70 }, king: { r: 74, hp: 9500, v: 66, d: 17, coin: 0 }, nest: { r: 34, hp: 210, v: 0, d: 0, coin: 14 } };
export const TOWNS = {
  miryang: {
    id: "miryang", name: "밀양", obj: "밀양을", city: "밀양시", say: "강과 들, 돌강의 고장", start: "242,214", goal: "233,213", days: 14, soft: 0.96, rise: 0.8, king: "만어왕", chief: "돌가재 장수", gate: "영남루", guard: "볏가리를", nest: "알집", shot: "spit", sheet: "king",
    pack: ["fish", "boar", "toad", "crab"],
    foes: { fish: { as: "fish", r: 19, hp: 24, v: 104, d: 6, coin: 3, name: "돌물고기 떼" }, boar: { as: "boar", r: 23, hp: 46, v: 80, d: 11, coin: 5, name: "멧돼지 떼" }, toad: { as: "toad", r: 22, hp: 30, v: 60, d: 8, coin: 5, name: "독두꺼비 떼" }, crab: { as: "crab", r: 34, hp: 150, v: 58, d: 13, coin: 12, name: "돌가재" }, ...BIG },
    weak: { toad: ["cut", "blunt"], boar: ["stab", "cut"], crab: ["blunt", "stab"], chief: ["blunt", "stab"], nest: ["cut", "stab"] }, fear: { fish: "bolt", boar: "rain", toad: "ice", crab: "bell", chief: "bell" },
    arts: {
      ice: { name: "서리 장막", say: "적을 얼립니다", cd: 4, home: "얼음 골짜기" }, wave: { name: "밀양강 물결", say: "적을 밀어내고 적십니다", cd: 4.6, home: "강나루" }, bolt: { name: "마른벼락", say: "젖은 적에게 두 배", cd: 3, home: "벼락 맞은 고목" }, rain: { name: "별똥불", say: "불덩이가 떨어집니다", cd: 4.4, home: "별 떨어진 들" },
      bell: { name: "돌종 울림", say: "언 적을 깨뜨려 세 배", cd: 5, home: "만어산" }, wind: { name: "황금 들바람", say: "적을 한데 끌어모아 휘감습니다", cd: 5.4, home: "하남들" }, moon: { name: "월영참", say: "달빛 칼기운이 여러 갈래로 나갑니다", cd: 3.6, home: "월연대" },
      step: { name: "축지보", say: "발이 빨라지고, 지나간 자리의 바람이 벱니다", cd: 0, home: "밀양역" }, heal: { name: "홍과 운기", say: "붉은 기운이 돌며 체력을 채웁니다", cd: 6, home: "삼랑진" },
    },
    lessons: { ice: [["hill"], "hold"], wave: [["farm", "town"], "nest"], bolt: [["wood"], "hunt"], rain: [["farm", "mill"], "nest"] },
    places: {
      "240,219": place("berry", "berry", "heal", "삼랑진 딸기", "특산물", "1943년, 우리나라에서 딸기 농사를 처음 시작한 곳으로 알려져 있다.", { task: "guard", foe: 0, land: "farm" }),
      "236,219": place("stones", "stones", "bell", "만어산 돌강", "천연기념물", "빙하기에 비탈을 흘러내린 바위 무리. 두드리면 종소리가 난다.", { task: "hunt", foe: 3 }),
      "240,212": place("paddy", "paddy", "wind", "하남들", "생산성", "낙동강과 밀양강이 실어 온 흙이 쌓여 생긴 넓은 들이다.", { task: "guard", foe: 1, land: "farm" }),
      "234,215": place("rail", "rail", "step", "밀양역", "교통", "1905년 경부선이 열리면서 기차가 다니기 시작했고, 밀양은 더욱 번성했다.", { task: "hold", foe: 2, gift: "기차로 시간을 아껴 3일 더" }),
      "232,215": place("pavilion", "pavilion", "moon", "월연대", "명승", "1520년 무렵 이태가 벼슬을 버리고 내려와 지은 정자.", { task: "nest", foe: 2 }),
      "233,213": { id: "yeongnam", name: "영남루", tag: "국보", say: "밀양강 절벽 위에 선 누각. 2023년에 국보가 되었다.", gift: "밀양을 되찾습니다" },
    },
  },
  gyeongju: {
    id: "gyeongju", name: "경주", obj: "경주를", city: "경주시", say: "별과 천마, 신라의 고장", start: "215,237", goal: "207,238", days: 14, soft: 1, rise: 0.75, king: "돌도깨비왕", chief: "돌사자 장수", gate: "첨성대", guard: "제사상을", nest: "도깨비 알집", shot: "arrow", sheet: "kinggy",
    pack: ["guard", "imp", "archer", "lion"],
    foes: { guard: { as: "fish", r: 20, hp: 30, v: 88, d: 6, coin: 3, name: "얼굴 기와 떼" }, imp: { as: "imp", r: 23, hp: 44, v: 84, d: 11, coin: 5, name: "외뿔도깨비 떼" }, archer: { as: "archer", r: 21, hp: 32, v: 58, d: 7, coin: 5, name: "흙병사 떼" }, lion: { as: "lion", r: 34, hp: 140, v: 62, d: 12, coin: 12, name: "돌사자" }, ...BIG, king: { ...BIG.king, hp: 11600, d: 20 } },
    weak: { imp: ["stab", "blunt"], archer: ["cut", "stab"], lion: ["blunt", "cut"], chief: ["blunt", "cut"], nest: ["cut", "stab"] }, fear: { guard: "bell", imp: "star", archer: "horse", lion: "pagoda", chief: "pagoda" },
    arts: {
      star: { name: "첨성 유성", say: "별똥별이 떨어집니다. 울린 적에게 두 배", cd: 4, home: "별 보던 언덕" }, jade: { name: "곡옥 고리", say: "곡옥이 둘레를 돌며 벱니다", cd: 6, home: "이름 없는 옛 무덤" }, bolt: { name: "마른벼락", say: "적에서 적으로 벼락이 옮겨 갑니다", cd: 3, home: "벼락 맞은 고목" }, bell: { name: "신라 종 울림", say: "둘레의 적을 울려 멈추게 합니다", cd: 5, home: "종 치던 절터" },
      horse: { name: "천마 질주", say: "하늘을 나는 말이 적을 뚫고 달립니다", cd: 4, home: "천마총" }, pagoda: { name: "돌탑 솟기", say: "돌탑이 솟아 적을 울리고 화살을 막습니다", cd: 5, home: "불국사" }, gear: { name: "쇠톱니 회전", say: "쇠톱니가 둘레를 돌며 밀어냅니다", cd: 6, home: "외동 공단" },
      moon: { name: "남산 월영참", say: "달빛 칼기운이 여러 갈래로 나갑니다", cd: 3.6, home: "용장사지" }, heal: { name: "곡수 운기", say: "맑은 기운이 돌며 체력을 채웁니다", cd: 6, home: "포석정" },
    },
    lessons: { star: [["hill"], "hold"], jade: [["town", "wood"], "nest"], bolt: [["wood"], "hunt"], bell: [["hill", "wood"], "nest"] },
    places: {
      "211,238": place("yongjang", "paddy", "moon", "남산 용장사지", "보물", "바위산 위에 선 삼층석탑. 김시습이 이 절에 머물며 ‘금오신화’를 지었다고 전해진다.", { task: "nest", foe: 2 }),
      "209,237": place("poseok", "berry", "heal", "포석정", "사적", "전복 모양으로 돌을 깎아 만든 물길만 남아 있다. 물에 술잔을 띄우고 시를 짓던 자리로 알려져 있다.", { task: "guard", foe: 1 }),
      "216,243": place("oedong", "rail", "gear", "외동 공단", "생산성", "울산과 맞닿은 외동읍 둘레에 산업단지 열 곳이 모여 있다. 자동차 부품을 많이 만든다.", { task: "hold", foe: 0 }),
      "210,244": place("bulguk", "stones", "pagoda", "불국사", "세계유산", "신라 재상 김대성이 751년에 짓기 시작했다고 전한다. 석굴암과 함께 1995년에 세계유산이 되었다.", { task: "hunt", foe: 3 }),
      "207,237": place("tomb", "pavilion", "horse", "대릉원 천마총", "국보가 나온 무덤", "1973년에 파 보니 금관과 함께 하늘을 나는 말 그림이 나왔다. 그래서 천마총이라 부른다.", { task: "hold", foe: 2 }),
      "207,238": { id: "cheomseong", name: "첨성대", tag: "국보", say: "선덕여왕 때 세워진 것으로 본다. 높이 약 9미터, 돌을 27단으로 쌓아 하늘을 살폈다.", gift: "경주를 되찾습니다" },
    },
  },
  seogwipo: {
    id: "seogwipo", name: "서귀포", obj: "서귀포를", city: "서귀포시", say: "폭포와 한라산의 고장", start: "398,97", goal: "390,96", days: 14, soft: 0.88, rise: 0.72, king: "현무암왕", chief: "돌하르방 장수", gate: "백록담", guard: "감귤 바구니를", nest: "용암 알집", shot: "spine", sheet: "kingsg",
    pack: ["lump", "newt", "urchin", "harubang"],
    foes: { lump: { as: "fish", r: 19, hp: 21, v: 114, d: 6, coin: 3, name: "현무암 돌이 떼" }, newt: { as: "newt", r: 23, hp: 44, v: 80, d: 10, coin: 5, name: "불도롱뇽 떼" }, urchin: { as: "urchin", r: 22, hp: 34, v: 52, d: 7, coin: 5, name: "가시성게 떼" }, harubang: { as: "harubang", r: 34, hp: 165, v: 52, d: 13, coin: 12, name: "성난 돌하르방" }, ...BIG },
    weak: { newt: ["stab", "blunt"], urchin: ["cut", "stab"], harubang: ["blunt", "cut"], chief: ["blunt", "cut"], nest: ["cut", "stab"] }, fear: { lump: "wave", newt: "fall", urchin: "gul", harubang: "pillar", chief: "pillar" },
    arts: {
      lava: { name: "한라 용암", say: "용암이 솟습니다. 젖은 적에게 두 배", cd: 5, home: "용암 굳은 오름" }, gale: { name: "바닷바람 회오리", say: "회오리가 돌아다니며 휩씁니다", cd: 5.4, home: "바람 센 언덕" }, wave: { name: "서귀포 물결", say: "적을 밀어내고 적십니다", cd: 4.6, home: "작은 포구" }, bolt: { name: "마른벼락", say: "젖은 적에게 두 배", cd: 3, home: "벼락 맞은 고목" },
      fall: { name: "폭포 물벼락", say: "물기둥이 쏟아져 적을 적십니다", cd: 4.4, home: "정방폭포" }, gul: { name: "감귤 튀기기", say: "감귤이 적에서 적으로 튀어 다닙니다", cd: 3.6, home: "감귤밭" }, heal: { name: "맑은 물 운기", say: "푸른 기운이 돌며 체력을 채웁니다", cd: 6, home: "쇠소깍" },
      step: { name: "물살 걸음", say: "발이 빨라지고, 지나간 자리의 바람이 벱니다", cd: 0, home: "돈내코" }, pillar: { name: "오백장군", say: "돌기둥이 솟아 적을 멈추고 가시를 막습니다", cd: 5, home: "영실" },
    },
    lessons: { lava: [["hill"], "hold"], gale: [["hill", "farm"], "nest"], wave: [["town", "farm"], "nest"], bolt: [["wood", "hill"], "hunt"] },
    places: {
      "399,98": place("jeongbang", "rail", "fall", "정방폭포", "명승", "높이 23미터. 절벽에서 쏟아진 물이 바로 바다로 떨어지는 폭포다.", { task: "hold", foe: 2 }),
      "397,100": place("gamgyul", "berry", "gul", "서귀포 감귤", "특산물", "1911년 서귀포에 처음 만든 온주밀감 밭이 제주 감귤 농사의 시작으로 꼽힌다.", { task: "guard", foe: 0, land: "farm" }),
      "399,101": place("soesokkak", "paddy", "heal", "쇠소깍", "명승", "효돈천의 민물과 바닷물이 만나 생긴 깊은 못. 둘레에 용암이 굳은 바위가 늘어서 있다.", { task: "nest", foe: 2 }),
      "395,98": place("donnaeko", "stones", "step", "돈내코", "계곡", "한라산 남쪽 자락의 숲 골짜기. 맑고 찬 물이 흐르고 원앙폭포가 있다.", { task: "guard", foe: 1, land: "wood" }),
      "391,94": place("yeongsil", "pavilion", "pillar", "영실 오백나한", "명승", "절벽 둘레에 돌기둥이 수없이 서 있다. 오백장군이라고도 부르며 설문대할망 이야기가 깃들어 있다.", { task: "hunt", foe: 3 }),
      "390,96": { id: "baengnok", name: "한라산 백록담", tag: "천연보호구역", say: "한라산 꼭대기의 못. 흰 사슴을 탄 신선이 내려와 물을 마셨다는 이야기에서 이름이 왔다고 한다.", gift: "서귀포를 되찾습니다" },
    },
  },
};
