# 🧸 복셀 장난감 상자 (Voxel Toy Box)

장난감을 톡 치면 와르르 무너집니다. 쏟아진 블록을 하나도 남기지 않고 다른 장난감으로 다시 만드는 3D 퍼즐입니다. 블록은 늘지도 줄지도 않습니다. API 키 없이 끝까지 할 수 있습니다.

**바로 플레이:** https://djai32521.github.io/Voxel_Toy_Box/
**데모 모드(AI 기능을 사전 준비된 예시로 체험):** https://djai32521.github.io/Voxel_Toy_Box/?demo

![복셀 장난감 상자 게임 화면](docs/game_ko.png)

> 장난감과 이야기는 모두 지어낸 것입니다.

## 주요 기능

| 기능 | 설명 |
|---|---|
| 💥 부수고 다시 만들기 | 오리를 치면 블록 30개가 와르르 쏟아지고, 바로 그 블록이 공룡, 자동차, 기린, 로봇이 됩니다. 상자와 장난감의 블록 수를 더하면 언제나 처음과 같습니다 |
| 🧩 열네 단계, 조건 하나씩 | 비친 본, 반쪽 본, 그림자 세 장, 개수로 찾는 색, 한 발로 서기, 쌍둥이, 네 개만 옮기기, 동전 숨기기, 거울, 같은 색 떨어뜨리기, 벽 구멍 통과까지 |
| ✅ 답이 아니라 조건으로 판정 | 그림자나 균형처럼 답이 여럿인 단계는 조건만 맞으면 어떤 모양이든 통과합니다 |
| 🤸 깨어나는 장난감 | 완성하면 태엽을 감아 깨웁니다. 폴짝, 뒤뚱, 부릉. 내가 만든 모양 그대로 도감에 남습니다 |
| 🖐️ 쓱쓱 채우기 | 끌어서 칠하기, 양쪽 같이 놓기, 층 고르기, 위에서 보기, 되돌리기, 힌트. 화면 방향 버튼이나 키보드만으로도 끝까지 됩니다 |
| 🎁 오늘의 꾸러미 · 내 맘대로 | 날마다 바뀌는 퍼즐과 조건 없이 만드는 곳. 이름을 붙여 선반에 올리고 그림으로 저장합니다 |
| 🎨 보기 편하게 | 색마다 다른 무늬 켜기, 움직임 줄이기, 가벼운 그래픽 |
| 🤖 말로 주문하기 | 키가 있으면 Gemini가 "우산 쓴 달팽이" 같은 말을 지금 가진 블록만으로 된 설계도로 바꿉니다. 개수와 색, 이어짐은 게임이 다시 확인합니다 |

## 플레이 방법

1. **톡 치기** 장난감을 누르면 블록이 쏟아져 상자에 담깁니다.
2. **채우기** 층과 색을 고르고 칸을 누르거나 끌어서 블록을 놓습니다. 놓인 블록을 누르면 그 위에 쌓입니다.
3. **깨우기** 블록을 모두 쓰고 조건이 맞으면 태엽을 감습니다.

별은 완성, 힌트 없이, 덜 떼어 내기로 셋까지 받습니다. 시간은 재지 않습니다.

키보드: 방향키 커서 · `W`/`S` 층 · `Space` 놓기 · `X` 떼기 · `1`~`6` 색 · `Q`/`E` 돌리기 · `V` 위에서 보기 · `Z` 되돌리기 · `H` 힌트 · `Enter` 깨우기 · `Esc` 처음으로

## 풀리는지 검사했습니다

검사 스크립트로 장난감 열일곱 개가 상자의 블록과 개수·색이 똑같은지, 열네 단계의 답이 실제로 조건을 통과하는지, 블록을 하나 뺀 모양은 통과하지 못하는지 확인했습니다. 오늘의 꾸러미는 씨앗 20,000개를 돌려 모두 풀리는 것을 확인했습니다.

## Gemini API 키 (선택)

[Google AI Studio](https://aistudio.google.com/apikey)에서 키를 만들어 앱의 **API 키** 창에 붙여 넣습니다. 키는 이 브라우저의 localStorage에만 저장되고 Google Gemini API로만 전송됩니다. 기본 모델은 `gemini-4-neon`이며 창에서 바꿀 수 있습니다. 주문하기는 적은 글과 상자의 블록 개수를, 이름 추천은 만든 장난감의 블록 배치를 전송합니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Voxel_Toy_Box.git
cd Voxel_Toy_Box
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조와 메타 정보
toys.js      색, 블록 세 벌, 장난감 설계도, 열네 단계
rules.js     블록 세기, 통과 조건, 오늘의 꾸러미, AI 설계도 손질 (화면과 분리된 순수 함수)
scene.js     Three.js 장면: 돌림판, 블록, 와르르 물리, 거울, 벽 구멍
iso.js       장난감 그림, 그림자 단서, 균형 그림
sound.js     WebAudio 합성음
app.js       화면 흐름, 입력, 결과, 결말, AI 기능
core.js      공통: 언어, Gemini REST 호출, 키 대화상자, 음량
i18n.js      한국어/영어 문구
```

## 라이선스

MIT. 3D는 [three.js](https://threejs.org/) 0.160.0(MIT, jsDelivr), 제목 글꼴은 Bagel Fat One(SIL OFL, Google Fonts)을 불러옵니다. 모델·그림·소리 파일은 없습니다.

---

**Voxel Toy Box** is a 3D puzzle about breaking toys. Tap the duck and it crumbles into thirty blocks; build a dino from exactly those blocks, then a car from the dino, and so on. No block is ever added or lost. Fourteen stages each change one thing: a see-through outline, half an outline to mirror, three shadows, colours you deduce by counting, no empty space below, standing on one foot, identical twins, moving only four blocks, hiding coins, building by reflection, keeping same colours apart, and fitting through a hole in a wall. Stages with many answers are judged by their rules, not against one stored solution. Finish a toy, wind it up and it comes alive. Includes a daily puzzle, free build with picture export, an album, colour patterns, reduced motion, full keyboard and on-screen button control, Korean and English. No API key needed; with a key, Gemini turns a short phrase into a plan that uses only the blocks you have, and the game recounts it. Built with three.js.
