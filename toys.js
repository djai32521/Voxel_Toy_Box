/* toys.js — 색, 블록 세 벌, 지어낸 장난감의 설계도, 열네 단계.
 * 설계도는 바닥층부터 위로, 한 층은 뒤(z=0)에서 앞으로, 글자 하나가 블록 하나. "." = 빈칸 */
export const COL = {
  Y: { ko: "노랑", en: "yellow", hex: "#ffc62e", ink: "#7a4e00", sym: "dot" },
  O: { ko: "주황", en: "orange", hex: "#ff7f2a", ink: "#6d2300", sym: "tri" },
  R: { ko: "빨강", en: "red", hex: "#e23b3f", ink: "#ffe1dc", sym: "x" },
  P: { ko: "분홍", en: "pink", hex: "#ff94bd", ink: "#7d1b48", sym: "heart" },
  G: { ko: "초록", en: "green", hex: "#38b26a", ink: "#043d20", sym: "leaf" },
  B: { ko: "파랑", en: "blue", hex: "#3a86f0", ink: "#dcebff", sym: "wave" },
  W: { ko: "하양", en: "white", hex: "#fbf6ea", ink: "#8a7f6c", sym: "ring" },
  K: { ko: "남색", en: "navy", hex: "#2b3360", ink: "#c9d0ff", sym: "star" },
};
export const KEYS = Object.keys(COL);
/** 블록 세 벌. 어떤 장난감이든 이 개수를 하나도 남기지 않고 쓴다 */
export const BOX = { A: { Y: 20, O: 5, W: 2, K: 2, R: 1 }, B: { B: 12, R: 8, W: 8, G: 4, K: 2, P: 2 }, C: { P: 14, G: 10, W: 8, O: 6, K: 2 } };
const e = (n, w) => Array(n).fill(".".repeat(w));
export const TOYS = {
  duck: { box: "A", ko: "빨간 모자 오리", en: "Red-hat duck", mv: "waddle", L: [
    [".....", ".....", ".O.O.", ".....", "....."], ["..Y..", ".YYY.", "WYYYW", ".YYY.", "....."], [".....", ".....", ".YYY.", ".YYY.", ".OOO."], [".....", ".....", ".YYY.", ".KYK.", "....."], [".....", ".....", "..R..", ".....", "....."]] },
  dino: { box: "A", ko: "아기 공룡", en: "Baby dino", mv: "stomp", L: [
    ["...O..", "......", "...O.."], ["..YY..", "YYYYW.", "..YY.."], ["..YY..", ".OYYW.", "..YY.."], ["...YKY", "..OYYR", "...YKY"], ["......", "...O..", "......"]] },
  car: { box: "A", ko: "삐뽀 자동차", en: "Beepy car", mv: "drive", L: [
    [".YYY.", "OYYYO", ".YYY.", "OYYYO", ".KYK."], [".....", ".YYY.", ".YYY.", ".WOW.", "....."], [".....", "..Y..", "..R..", ".....", "....."]] },
  giraffe: { box: "A", ko: "멀리 보는 기린", en: "Far-seeing giraffe", mv: "sway", L: [
    ["..W..", ".Y.Y.", ".....", ".Y.Y.", "....."], ["..W..", ".YYY.", ".YOY.", ".YYY.", "....."], [".....", ".....", "..O..", "..Y..", "....."], [".....", ".....", ".....", "..O..", "....."], [".....", ".....", ".....", "..Y..", "..R.."], [".....", ".....", ".....", "YYYYY", ".KYK."], [".....", ".....", ".....", ".O.O.", "....."]] },
  robot: { box: "A", ko: "태엽 로봇", en: "Wind-up robot", mv: "march", L: [
    [".....", ".Y.Y.", ".O.O."], [".....", ".YYY.", "....."], [".YYY.", "OYYYO", "..R.."], [".....", "YYYYY", "....."], [".....", ".YYY.", ".K.K."], [".....", ".WYW.", "....."], [".....", "..O..", "....."]] },
  whale: { box: "B", ko: "선장 고래", en: "Captain whale", mv: "swim", L: [
    [".....", ".....", "GWWWG", "GWWWG", ".PWP."], [".BBB.", "..B..", ".BBB.", "RBBBR", ".K.K."], [".....", "..B..", "..B..", ".RRR.", "....."], [".....", ".....", ".RRR.", ".....", "....."], [".....", ".....", "..W..", ".....", "....."]] },
  rocket: { box: "B", ko: "달나라 로켓", en: "Moon rocket", mv: "launch", L: [
    ["..R..", ".....", "R.P.R", ".....", "..R.."], ["..R..", ".BBB.", "RBBBR", ".BBB.", "..R.."], ["..K..", ".WWW.", ".WBW.", ".WWW.", "..K.."], [".....", "..G..", ".GBG.", "..G..", "....."], [".....", ".....", "..B..", ".....", "....."], [".....", ".....", "..P..", ".....", "....."]] },
  castle: { box: "B", ko: "꼬마 성", en: "Little castle", mv: "hop", L: [
    ["WBBBW", "WB.BW", "WB.BW", "GGKGG"], ["WBBBW", "R...R", "B...B", "....."], ["R.R.R", ".....", "R...R", "....."], ["P.R.P", ".....", ".....", "....."], ["..K..", ".....", ".....", "....."]] },
  bird: { box: "B", ko: "외발 새", en: "One-legged bird", mv: "sway", L: [
    [...e(3, 5), "..G..", ...e(3, 5)], [...e(3, 5), "..G..", ...e(3, 5)], [...e(3, 5), "..G..", ...e(3, 5)],
    [".....", "..B..", ".BBB.", ".BGB.", ".BBB.", ".....", "....."], ["..R..", ".RRR.", "RWWWR", ".WWW.", "..W..", "..R..", "....."], [...e(5, 5), "..R..", "..P.."], [...e(4, 5), "..W..", ".KBK.", "..P.."], [...e(4, 5), "..B..", "..B..", "....."]] },
  twins: { box: "B", ko: "외눈이 쌍둥이", en: "One-eyed twins", mv: "hop", L: [
    [".........", "G.G...G.G", "........."], ["BBB...BBB", "BBB...BBB", ".P.....P."], [".R.....R.", "WKW...WKW", "........."], [".R.....R.", "WRW...WRW", "........."], [".........", ".R.....R.", "........."]] },
  cat: { box: "B", ko: "방석 고양이", en: "Cushion cat", mv: "sway", L: [
    [".....", "GRRRG", ".R.R.", "GRRRG", "....."], ["..B..", ".BBB.", ".BBB.", ".WWW.", "..P.."], ["..W..", ".....", ".BBB.", ".KWK.", "..P.."], ["..W..", ".....", ".B.B.", ".....", "....."], ["..W..", ...e(4, 5)], ["..W..", ...e(4, 5)]] },
  rabbit: { box: "B", ko: "방석 토끼", en: "Cushion rabbit", mv: "hop", L: [
    [".....", "GRRRG", ".R.R.", "GRRRG", "....."], ["..B..", ".BBB.", ".BBB.", ".WWW.", "..P.."], [".....", ".....", ".BBB.", ".KWK.", "..P.."], [".....", ".....", ".B.B.", ".....", "....."], [".....", ".....", ".W.W.", ".....", "....."], [".....", ".....", ".W.W.", ".....", "....."]] },
  flower: { box: "C", ko: "웃는 화분", en: "Smiling flowerpot", mv: "sway", L: [
    [".WWW.", ".WGW.", ".WWW."], ["..G..", ".GGG.", "..G.."], [".....", "..G..", "....."], [".....", ".GGG.", "....."], [".....", ".PPP.", "....."], [".....", "PPOPP", ".OOO."], [".....", "PPOPP", ".KOK."], [".....", ".PPP.", "....."]] },
  pig: { box: "C", ko: "돼지 저금통", en: "Piggy bank", mv: "stomp", L: [
    ["......", "......", ".GWWG.", ".GWWG.", "......", "......"], ["......", "..GG..", ".G..G.", ".G..G.", "..WW..", "..OO.."], ["..OO..", "..PP..", ".P..P.", ".P..P.", "..PP..", "..OO.."], ["......", "..WW..", "..PP..", ".PPPP.", "..KK..", "......"]] },
  snail: { box: "C", ko: "가방 멘 달팽이", en: "Snail with a satchel", mv: "slide", L: [
    [".......", ".GGGGG.", ".GGGGG.", "......."], [".......", ".PPPWW.", ".PPPWW.", "..O...."], [".......", ".POP.W.", ".POP.W.", "..O...."], [".......", ".PPO.W.", ".PPO.W.", "......."], [".......", ".....K.", ".....K.", "......."]] },
  butterfly: { box: "C", ko: "조각보 나비", en: "Patchwork butterfly", mv: "flutter", L: [ // 이웃한 색이 겹치지 않는 한 가지 답
    [".G.W.G.", ".W.O.W.", ".P.W.P."], [".......", "GP.G.PG", "...O..."], [".......", ".WOPOW.", "...W..."], [".......", "POPWPOP", "...G..."], [".......", "GPK.KPG", "...P..."], [".......", "PG...GP", "......."]] },
  train: { box: "C", ko: "꼬마 기관차", en: "Little engine", mv: "drive", L: [
    ["..G..", "OGGGO", ".GGG.", "OGGGO", ".....", "....."], ["PPPPP", ".PPP.", ".PPP.", ".PPP.", ".K.K.", "....."], [".WWW.", ".WWW.", ".....", "..O..", ".....", "....."], ["..W..", "..W..", ".....", "..O..", ".....", "....."]] },
};
export const DEX = Object.keys(TOYS);
/** 준비된 예시(데모): 말로 주문한 장난감 */
export const SAMPLES = [
  { box: "C", ko: "우산 쓴 달팽이", en: "A snail with an umbrella", name: { ko: "비 오는 날의 달팽이", en: "Rainy-day snail" }, line: { ko: "비를 피하는 게 아니라 우산을 자랑하러 나왔어요.", en: "Not hiding from the rain. Showing off the umbrella." }, mv: "slide", L: [
    ["......", ".GGGG.", ".GGGG.", "......"], ["......", ".OOWW.", ".OOWW.", "......"], ["......", ".OW.W.", ".WO.W.", "......"], ["......", "....K.", "..G.K.", "......"], ["......", "......", "..G...", "......"], ["..PP..", ".PPPP.", ".PPPP.", "..PP.."], ["......", "..P...", "..P...", "......"]] },
  { box: "A", ko: "아침 먹으러 가는 잠수함", en: "A submarine going to breakfast", name: { ko: "달걀 잠수함", en: "Egg submarine" }, line: { ko: "물속에서도 노른자는 노랗습니다.", en: "Even underwater, a yolk stays yellow." }, mv: "swim", L: [
    [".....", ".YYY.", ".YYY.", ".YYY.", "....."], [".OOO.", ".YYY.", "OYYYO", ".YYY.", ".KWK."], [".....", ".....", ".YWY.", ".....", "....."], [".....", ".....", "..R..", ".....", "....."]] },
];
/** 단계: from을 부숴 to(할머니의 답)를 만든다. ck = 통과 조건, clue = 보여 주는 단서, slack = 셋째 별까지 다시 떼어도 되는 블록 수 */
export const STAGES = [
  { id: "sweep", from: "duck", to: "dino", ck: ["match"], ghost: "color", auto: 1, slack: 10 },
  { id: "color", from: "dino", to: "car", ck: ["match"], ghost: "color", slack: 10 },
  { id: "half", from: "car", to: "giraffe", ck: ["half", "sym"], ghost: "half", slack: 10 },
  { id: "shadow", from: "giraffe", to: "robot", ck: ["shF", "shS", "shT", "link"], clue: ["F", "S", "T"], slack: 14 },
  { id: "count", from: "whale", to: "rocket", ck: ["shape", "region"], ghost: "region", slack: 14 },
  { id: "ground", from: "rocket", to: "castle", ck: ["shF", "shS", "under", "link"], clue: ["F", "S"], slack: 16 },
  { id: "balance", from: "castle", to: "bird", ck: ["part", "foot", "bal", "link"], ghost: "part", part: (x, y, z) => z >= 5 || (z === 4 && y >= 6), clue: ["bal"], slack: 16 },
  { id: "twins", from: "bird", to: "twins", ck: ["two", "same"], clue: ["pic"], slack: 16 },
  { id: "few", from: "cat", via: "twins", to: "rabbit", ck: ["shF", "shS", "shT", "moved", "link"], clue: ["F", "S", "T"], moves: 4, keep: 1, slack: 8 },
  { id: "hollow", from: "flower", to: "pig", ck: ["coin", "link"], clue: ["pic"], coins: ["2,1,2", "3,1,2", "2,1,3", "3,1,3", "2,2,2", "3,2,2", "2,2,3", "3,2,3"], slack: 16 },
  { id: "mirror", from: "pig", to: "snail", ck: ["match"], mirror: 1, slack: 16 },
  { id: "patch", from: "snail", to: "butterfly", ck: ["shape", "apart"], ghost: "shape", slack: 16 },
  { id: "tunnel", from: "butterfly", to: "train", ck: ["shF", "link"], clue: ["F"], wall: 1, slack: 16 },
  { id: "first", from: "robot", to: "duck", ck: ["front", "shS", "link"], clue: ["C", "S"], slack: 14 },
];
export const CHAP = [0, 4, 9, 13];
