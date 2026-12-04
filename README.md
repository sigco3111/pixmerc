# pixmerc

부위 조립 방식의 도트 용병 생성기. 의존성 없는 JS 한 파일이고, 브라우저와 Node 둘 다 쓸 수 있어요.

- 32x32 전신 스프라이트 (직업 13종: 검사, 궁수, 마법사, 사제, 도적, 기사, 무투가, 연금술사, 음유시인, 소환사, 무사, 네크로맨서, 총잡이)
- 24x24 초상 + 표정 7종 (평온, 기쁨, 분노, 공포, 교활, 허기, 지배)
- 애니메이션 37종 (대기, 걷기, 달리기, 공격 변형 14종, 직업별 스킬, 방어, 휴식, 승리 등). 직업마다 기본 공격과 스킬 모션이 따로 있고, 직업별 무기 선택지와 의상 색 변형 4종이 있어요
- 종족(인간, 엘프, 오크, 수인, 뿔족), 피부, 머리 모양/색, 수염, 흉터, 망토, 머리 장비
- 시드 하나로 같은 용병이 항상 같게 나와요 (저장 데이터는 시드와 덮어쓴 값만)
- 64색 팔레트 제한 옵션

## 라이선스와 출처

코드와 생성되는 도트 이미지는 모두 이 저장소의 직접 작성물이에요. 외부 이미지 에셋을 쓰지 않아요. MIT (LICENSE 참고). 생성 이미지는 출처 표기 없이 상업적으로도 쓸 수 있어요. lintlands 같은 다른 프로젝트의 코드는 복사하지 않았고, "코드로 도트를 그린다"는 접근 방식만 참고했어요.

## 사용

브라우저:

```html
<script src="src/pixmerc.js"></script>
<script>
  const m = PixMerc.create(1234, 'mage');            // 시드, 직업(생략하면 무작위)
  const c = PixMerc.renderSprite(m, 'walk', 2);        // 32x32 Canvas 객체
  PixMerc.blitTo(ctx, PixMerc.quantize(c), 0, 0, 4);   // 4배로 그리기, 64색 제한
</script>
```

ESM: `import { create, renderSprite } from './dist/pixmerc.mjs'` (`npm run build`로 만들어요).

Node: `const P = require('./src/pixmerc.js')`.

### API

| 함수 | 설명 |
|---|---|
| `create(seed, cls?, overrides?)` | 용병 스펙을 만들어요. overrides 예: `{race:'elf', skin:'tan', hair:'red', hairStyle:'ponytail', headgear:'hood', beard:true}` |
| `renderSprite(spec, anim, frame, expr)` | 32x32 전신 한 프레임. anim: idle, walk, attack, hit |
| `drawPortrait(spec, expr)` | 24x24 초상 |
| `spriteAtlas(spec, expr)` / `portraitAtlas(spec)` | 시트와 메타데이터 `{canvas, meta}` |
| `quantize(canvas, palette?)` | 팔레트 제한 (기본 64색) |
| `toRGBA(canvas)` / `blitTo(ctx, canvas, x, y, scale)` | ImageData용 배열 / 2D 컨텍스트에 그리기 |
| `OPTIONS`, `EXPRESSIONS`, `ANIMS` | 선택 가능한 값 목록 |

Canvas 객체는 `{w, h, px}`이고 px는 0xRRGGBB, 투명은 -1이에요.

### 내보내기

```
node scripts/export.js 11 warrior out/   # sprite_atlas.png, portraits.png, merc.json
```

## 데모

`demo/index.html`을 브라우저로 열어요. 시드, 직업, 종족, 머리, 장비를 골라 미리 보고, 전체 ZIP(전신 시트, 애니메이션별 PNG, 초상 7표정 PNG, 4배 확대본, JSON)을 한 번에 받을 수 있어요.

## 한계

- 정면 시점만 있어요. 방향 전환은 좌우 반전으로 해결해야 해요.
- 무기와 장비는 직업당 한 종류예요.
- 실기기(iPhone) 터치와 성능은 아직 확인하지 못했어요.


## 타일/맵 생성기 (pixmerc-world)

`src/pixmerc-world.js` (`PixWorld`): 16x16 타일 7종(풀, 흙, 물, 모래, 돌길, 벽, 바닥) x 테마 5종(meadow, autumn, snow, desert, cave), 변형, 8방향 가장자리 오토타일, 건물/나무/상자/횃불 등 소품, 시드 기반 필드/던전 맵 생성(충돌 데이터 포함), BFS 검증과 자동 수리, ASCII 미리보기, PNG/JSON/타일셋 ZIP 내보내기. 데모: `world.html`.

```js
const W = require('./src/pixmerc-world.js');
const map = W.generateValid('dungeon', 40, 30, 1234, { theme: 'cave' });
console.log(W.asciiMap(map), W.validateMap(map).ok);
```
모든 코드는 직접 작성, 외부 에셋 없음 (MIT).


## 게임 개발 도구 (pixmerc-tools)

`src/pixmerc-tools.js` (`PixTools`), 데모 `tools.html`. 전부 직접 작성.
1. 맵 검증 + ASCII 미리보기 (`PixWorld.validateMap/repairMap/asciiMap`)
2. 효과음 13종 + BGM 4곡 + 텍스트 패턴 시퀀서 (`PixTools.Audio`, 오실레이터 합성 후 WebAudio 재생, WAV 저장)
3. 도트 한글 폰트 (`PixTools.Text`, 갈무리9 글리프 데이터, SIL OFL: `fonts/OFL.txt`, `fonts/NOTICE.md`)
4. 조명 + 파티클 프리셋 9종 (`PixTools.Light`)
5. 히트스톱, 데미지 숫자, 화면 흔들림, 화면 전환 5종 (`PixTools.Feel`)
6. 미니맵, 말풍선/대화창, 시드 난수 + 밸류 노이즈 (`PixTools.UI`, `PixTools.RNG`)

폰트 글리프 데이터(`src/galmuri9-data.js`)는 MIT가 아니라 OFL 1.1을 따릅니다.


## AI 에이전트용 스킬

`skills/pixmerc/SKILL.md`에 다른 AI 에이전트가 이 저장소를 쓰는 방법(생성기, 도구 1~6, 시드, 내보내기, 라이선스, 한계)을 정리했어요. 실행 예제는 `skills/pixmerc/examples.js`.
