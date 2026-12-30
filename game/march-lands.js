// The 고장 one can take back: where one starts, who waits at the end, what is worth meeting there, and the four arts that belong to it (the last is learnt on the way).
// Every line about a place was looked up. The monsters, the kings, the arts and their numbers are made up.
// power: berry = more health, stones = the fourth art, paddy = health comes back, rail = hexes are won faster, pavilion = three blades of light
export const LANDS = {
  miryang: {
    id: "miryang", name: "밀양", obj: "밀양을", city: "밀양시", say: "강과 들, 돌강의 고장", start: "242,214", goal: "233,213", base: 9, arts: ["ice", "wave", "bolt", "bell"], king: "만어왕", kingSub: "돌이 된 물고기들의 왕", story: "돌이 된 물고기 떼가 밀양을 덮쳤다.", foes: ["fish", "boar", "toad", "crab"], shot: "bubble", trick: "burst", captain: "돌가재 장수", gate: "영남루", to: "영남루로", at: "영남루에서 만어왕이 기다린다",
    places: {
      "240,219": { id: "berry", clue: "달콤한 딸기 냄새가 난다", power: "berry", name: "삼랑진 딸기", tag: "특산물", say: "1943년, 우리나라에서 딸기 농사를 처음 시작한 곳으로 알려져 있다.", gift: "체력이 가득 차고 더 튼튼해집니다" },
      "236,219": { id: "stones", clue: "돌에서 종소리가 난다고 한다", power: "stones", name: "만어산 돌강", tag: "천연기념물", say: "빙하기에 비탈을 흘러내린 바위 무리. 두드리면 종소리가 난다. 물고기 떼가 돌로 변했다는 이야기가 내려온다.", gift: "새 무공 ‘돌종 울림’을 배웁니다" },
      "240,212": { id: "paddy", clue: "흙냄새가 짙고 들이 넓다고 한다", power: "paddy", name: "하남들", tag: "생산성", say: "낙동강과 밀양강이 실어 온 흙이 쌓여 생긴 넓은 들이다.", gift: "이제부터 체력이 저절로 돌아옵니다" },
      "234,215": { id: "rail", clue: "기적 소리가 들린다", power: "rail", name: "밀양역", tag: "교통", say: "1905년 경부선이 열리면서 기차가 다니기 시작했고, 밀양은 더욱 번성했다.", gift: "칸을 더 빨리 되찾습니다" },
      "232,215": { id: "pavilion", clue: "강에 비친 달이 기둥처럼 보인다고 한다", power: "pavilion", name: "월연대", tag: "명승", say: "1520년 무렵 이태가 벼슬을 버리고 내려와 지은 정자. 보름이면 강에 비친 달이 기둥처럼 보인다고 했다.", gift: "무기가 훨씬 넓게 나갑니다" },
      "233,213": { id: "yeongnam", name: "영남루", tag: "국보", say: "밀양강 절벽 위에 선 누각. 진주 촉석루, 평양 부벽루와 함께 조선 3대 누각으로 꼽힌다. 2023년에 국보가 되었다.", gift: "밀양을 모두 되찾았습니다" },
    },
  },
  gyeongju: {
    id: "gyeongju", name: "경주", obj: "경주를", city: "경주시", say: "별과 천마, 신라의 고장", start: "215,237", goal: "207,238", base: 2, arts: ["star", "horse", "jade", "pagoda"], king: "돌도깨비왕", kingSub: "무덤 밑에서 깨어난 왕", story: "땅속에서 깨어난 돌도깨비 떼가 경주를 덮쳤다.", foes: ["guard", "imp", "archer", "lion"], shot: "flame", trick: "club", captain: "돌사자 장수", soft: 0.68, land: 12, gate: "첨성대", to: "첨성대로", at: "첨성대에서 돌도깨비왕이 기다린다",
    places: {
      "211,238": { id: "yongjang", clue: "바위산 위에 탑이 서 있다고 한다", power: "paddy", name: "남산 용장사지", tag: "보물", say: "바위산 위에 선 삼층석탑. 김시습이 이 절에 머물며 ‘금오신화’를 지었다고 전해진다.", gift: "이제부터 체력이 저절로 돌아옵니다" },
      "209,237": { id: "poseok", clue: "돌 물길에 술잔을 띄웠다고 한다", power: "berry", name: "포석정", tag: "사적", say: "전복 모양으로 돌을 깎아 만든 물길만 남아 있다. 물에 술잔을 띄우고 시를 짓던 자리로 알려져 있다.", gift: "체력이 가득 차고 더 튼튼해집니다" },
      "216,243": { id: "oedong", clue: "쇠 두드리는 소리가 들린다", power: "rail", name: "외동 공단", tag: "생산성", say: "울산과 맞닿은 외동읍 둘레에 산업단지 열 곳이 모여 있다. 자동차 부품을 많이 만든다.", gift: "칸을 더 빨리 되찾습니다" },
      "210,244": { id: "bulguk", clue: "절에서 종소리가 들린다", power: "stones", name: "불국사", tag: "세계유산", say: "신라 재상 김대성이 751년에 짓기 시작했다고 전한다. 석굴암과 함께 1995년에 세계유산이 되었다.", gift: "새 무공 ‘돌탑 솟기’를 배웁니다" },
      "207,237": { id: "tomb", clue: "커다란 무덤에서 말이 날아올랐다고 한다", power: "pavilion", name: "대릉원 천마총", tag: "국보가 나온 무덤", say: "1973년에 파 보니 금관과 함께 하늘을 나는 말 그림이 나왔다. 그래서 천마총이라 부른다.", gift: "무기가 훨씬 넓게 나갑니다" },
      "207,238": { id: "cheomseong", name: "첨성대", tag: "국보", say: "선덕여왕 때 세워진 것으로 본다. 높이 약 9미터, 돌을 27단으로 쌓아 하늘을 살폈다.", gift: "경주를 모두 되찾았습니다" },
    },
  },
  seogwipo: {
    id: "seogwipo", name: "서귀포", obj: "서귀포를", city: "서귀포시", say: "폭포와 감귤, 한라산의 고장", start: "398,97", goal: "390,96", base: 2, arts: ["lava", "wind", "gul", "fall"], king: "현무암왕", kingSub: "식은 용암에서 일어난 왕", story: "바다에서 올라온 검은 돌 떼가 서귀포를 덮쳤다.", foes: ["lump", "newt", "urchin", "harubang"], shot: "spine", trick: "lava", captain: "돌하르방 장수", soft: 0.74, gate: "백록담", to: "백록담으로", at: "백록담에서 현무암왕이 기다린다",
    places: {
      "399,98": { id: "jeongbang", clue: "절벽에서 바다로 물 떨어지는 소리가 난다", power: "rail", name: "정방폭포", tag: "명승", say: "높이 23미터. 절벽에서 쏟아진 물이 바로 바다로 떨어지는 폭포다.", gift: "칸을 더 빨리 되찾습니다" },
      "397,100": { id: "gamgyul", clue: "새콤한 감귤 냄새가 난다", power: "berry", name: "서귀포 감귤", short: "감귤", tag: "특산물", say: "1911년 서귀포에 처음 만든 온주밀감 밭이 제주 감귤 농사의 시작으로 꼽힌다.", gift: "체력이 가득 차고 더 튼튼해집니다" },
      "399,101": { id: "soesokkak", clue: "민물과 바닷물이 만나는 깊은 못이 있다고 한다", power: "paddy", name: "쇠소깍", tag: "명승", say: "효돈천의 민물과 바닷물이 만나 생긴 깊은 못. 둘레에 용암이 굳은 바위가 늘어서 있다.", gift: "이제부터 체력이 저절로 돌아옵니다" },
      "395,98": { id: "donnaeko", clue: "숲에서 찬 물소리가 난다", power: "stones", name: "돈내코", tag: "계곡", say: "한라산 남쪽 자락의 숲 골짜기. 맑고 찬 물이 흐르고 원앙폭포가 있다.", gift: "새 무공 ‘폭포 물벼락’을 배웁니다" },
      "391,94": { id: "yeongsil", clue: "돌기둥 수백 개가 사람처럼 서 있다고 한다", power: "pavilion", name: "영실 오백나한", tag: "명승", say: "절벽 둘레에 돌기둥이 수없이 서 있다. 오백장군이라고도 부르며 설문대할망 이야기가 깃들어 있다.", gift: "무기가 훨씬 넓게 나갑니다" },
      "390,96": { id: "baengnok", name: "한라산 백록담", short: "백록담", tag: "천연보호구역", say: "한라산 꼭대기의 못. 흰 사슴을 탄 신선이 내려와 물을 마셨다는 이야기에서 이름이 왔다고 한다.", gift: "서귀포를 모두 되찾았습니다" },
    },
  },
};
// the arts of 경주 and 서귀포. cd: seconds between; each is one or more things moving over the field (thing() in march-rules.js)
export const ARTS = {
  star: { name: "첨성대 별똥별", say: "별똥별이 적 위로 떨어집니다", cd: 3, evo: [["별비", "별똥별이 비처럼 쏟아집니다"], ["혜성", "커다란 혜성 하나가 넓은 땅을 때립니다"]] },
  horse: { name: "천마 질주", say: "하늘을 나는 말이 적을 뚫고 달립니다", cd: 3.6, evo: [["천마 세 마리", "세 갈래로 달려 나갑니다"], ["돌아오는 천마", "더 커지고, 끝까지 갔다가 되돌아옵니다"]] },
  jade: { name: "금관 곡옥", say: "곡옥이 둘레를 돌며 적을 벱니다", cd: 5.6, evo: [["겹고리", "바깥에 고리가 하나 더 돕니다"], ["곡옥 날리기", "돌고 난 곡옥이 사방으로 날아갑니다"]] },
  pagoda: { name: "돌탑 솟기", say: "땅에서 돌탑이 솟아 둘레의 적을 울립니다", cd: 4.4, evo: [] },
  lava: { name: "한라산 용암", say: "발밑에서 용암이 솟아 적을 태웁니다", cd: 4.4, evo: [["화산탄", "불붙은 바위가 떨어지며 용암을 남깁니다"], ["용암길", "걸어간 자리마다 용암이 흐릅니다"]] },
  wind: { name: "바닷바람 회오리", say: "회오리가 돌아다니며 적을 휩쓸어 갑니다", cd: 5, evo: [["세 회오리", "회오리 셋이 흩어져 돕니다"], ["태풍", "커다란 회오리 하나가 오래 돕니다"]] },
  gul: { name: "감귤 튀기기", say: "감귤이 적에서 적으로 튀어 다닙니다", cd: 2.8, evo: [["터지는 감귤", "다 튄 감귤이 터져 셋으로 나뉩니다"], ["큰 감귤 굴리기", "커다란 감귤이 굴러가며 적을 밀어냅니다"]] },
  fall: { name: "폭포 물벼락", say: "물기둥이 둘레로 쏟아져 적을 밀쳐 냅니다", cd: 5, evo: [] },
};
// two of them together: [name, what it says, what happens, from, to]. hold: hits of `from` freeze; double: whoever `from` hit is hurt twice by `to`; echo: `to` goes off with `from`; big: `to` grows
export const PAIRS = {
  "horse+star": ["천마 별길", "천마가 달릴 때 별똥별이 함께 떨어집니다", "echo", "horse", "star"], "jade+star": ["별빛 곡옥", "별똥별에 맞은 적이 얼어붙습니다", "hold", "star"], "horse+jade": ["황금 안장", "곡옥에 맞은 적은 천마에게 두 배로 다칩니다", "double", "jade", "horse"],
  "pagoda+star": ["별 헤는 탑", "돌탑에 맞은 적은 별똥별에 두 배로 다칩니다", "double", "pagoda", "star"], "horse+pagoda": ["탑돌이 천마", "천마가 훨씬 커집니다", "big", "pagoda", "horse"], "jade+pagoda": ["금탑", "돌탑이 솟을 때 곡옥이 함께 돕니다", "echo", "pagoda", "jade"],
  "lava+wind": ["불회오리", "용암에 덴 적은 회오리에 두 배로 다칩니다", "double", "lava", "wind"], "gul+wind": ["귤바람", "회오리가 일 때 감귤이 함께 튑니다", "echo", "wind", "gul"], "gul+lava": ["구운 감귤", "용암에 덴 적은 감귤에 두 배로 다칩니다", "double", "lava", "gul"],
  "fall+lava": ["식은 용암", "폭포에 맞은 적이 굳어 버립니다", "hold", "fall"], "fall+wind": ["물회오리", "회오리가 훨씬 커집니다", "big", "fall", "wind"], "fall+gul": ["장마", "폭포가 쏟아질 때 감귤이 함께 튑니다", "echo", "fall", "gul"],
};
export const MOBS = { // a word on each the first time it comes
  fish: ["돌물고기", "떼로 몰려온다"], boar: ["멧돼지", "붉은 줄이 보이면 옆으로 피하세요"], toad: ["독두꺼비", "멀리서 독침을 뱉는다"], crab: ["돌가재", "껍질이 단단하다"],
  guard: ["얼굴 기와", "느리지만 단단하다"], imp: ["외뿔도깨비", "뛰어올라 내려찍는다"], archer: ["흙병사", "멀리서 활을 쏜다"], lion: ["돌사자", "껍질이 단단하고 뛰어든다"],
  lump: ["현무암 돌이", "빠르게 몰려온다"], newt: ["불도롱뇽", "달려간 자리에 불이 남는다"], urchin: ["가시성게", "사방으로 가시를 쏜다"], harubang: ["성난 돌하르방", "발을 구르면 둘레가 흔들린다"],
};
