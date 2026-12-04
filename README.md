# pixmerc

코드로만 그리는 도트 용병 생성기 + 타일/맵 생성기 + 게임 개발 도구 모음. 이미지 에셋이 하나도 없고, 스프라이트·타일·효과음·한글 폰트 렌더링까지 전부 자바스크립트가 계산해서 그려요. 의존성 없는 JS 파일 몇 개로 브라우저와 Node 어디서든 돌아가고, 결과물은 PNG/ZIP/JSON/WAV로 보낼 수 있어요.

**라이브 데모:** [용병 생성기](https://sigco3111.github.io/pixmerc/) · [타일/맵 생성기](https://sigco3111.github.io/pixmerc/world.html) · [도구 모음](https://sigco3111.github.io/pixmerc/tools.html)

## 실제 실행 화면

![용병 생성기: 시드/직업/종족/장비 선택과 전신·초상 미리보기](https://raw.githubusercontent.com/sigco3111/pixmerc/main/docs/screens/index-main.png)

|  |  |
|---|---|
| ![전체 애니메이션 시트 미리보기](https://raw.githubusercontent.com/sigco3111/pixmerc/main/docs/screens/index-sheet.png) | ![초상 7표정과 용병 로스터](https://raw.githubusercontent.com/sigco3111/pixmerc/main/docs/screens/index-roster.png) |
| ![필드 맵 생성 (연못/숲/길/집)](https://raw.githubusercontent.com/sigco3111/pixmerc/main/docs/screens/world-field.png) | ![던전 맵 생성 (방+복도)](https://raw.githubusercontent.com/sigco3111/pixmerc/main/docs/screens/world-dungeon.png) |
| ![맵 검증 + ASCII 미리보기](https://raw.githubusercontent.com/sigco3111/pixmerc/main/docs/screens/tools-map.png) | ![조명 + 파티클 프리셋](https://raw.githubusercontent.com/sigco3111/pixmerc/main/docs/screens/tools-lighting.png) |

## 주요 기능

### 1. 용병 생성기 (`src/pixmerc.js`)

- 32x32 전신 스프라이트, 직업 13종: 검사, 궁수, 마법사, 사제, 도적, 기사, 무투가, 연금술사, 음유시인, 소환사, 무사, 네크로맨서, 총잡이
- 24x24 초상 + 표정 7종 (평온, 기쁨, 분노, 공포, 교활, 허기, 지배)
- 애니메이션 37종: 대기, 걷기, 달리기, 공격 변형 14종(베기, 찌르기, 활 쏘기, 시전, 발도, 사격 등), 직업별 스킬, 방어, 회피, 피격, 쓰러짐, 승리 등
- 종족(인간, 엘프, 오크, 수인, 뿔족), 피부, 머리 모양/색, 수염, 흉터, 망토, 머리 장비, 직업별 무기와 의상 색 변형
- 시드 하나로 항상 같은 용병. 저장 데이터는 시드와 덮어쓴 값뿐
- 64색 팔레트 제한 옵션, 전체 ZIP(시트 + 애니메이션별 PNG + 초상 7표정 + JSON)보내기

### 2. 타일/맵 생성기 (`src/pixmerc-world.js`)

- 16x16 타일 7종(풀, 흙, 물, 모래, 돌길, 벽, 바닥) x 테마 5종(초원, 가을, 설원, 사막, 던전)
- 8방향 가장자리 오토타일, 건물/나무/상자/횃불 소품, 물/횃불 애니메이션
- 시드 기반 필드/던전 맵 생성, 충돌·출발/도착 데이터 포함
- BFS 도달 검증 + 자동 수리, ASCII 미리보기, 타일셋+맵 전체 ZIP / 맵 PNG / JSON보내기

### 2.5 몬스터 생성기 (`src/pixmerc-monster.js`, 도구 7번)
종 규칙표(이름 키워드 → 종족/AI 유형/가문), ID 해시로 고정되는 외형과 장단점 특성 쌍, 졸개/정예/우두머리 등급, 챔피언 승급, 보스 가문 호칭, 동시 공격 제한(`attackToken`). 몸은 용병 모델의 변형이라 정면 도트이고 슬라임 같은 다른 체형은 못 그린다. 다른 저장소의 코드와 스프라이트는 쓰지 않았고 개념만 참고했다.

### 3. 게임 개발 도구 (`src/pixmerc-tools.js`)

1. 맵 검증 + ASCII 미리보기
2. 효과음 13종 + BGM 4곡 + 텍스트 패턴 시퀀서 (오실레이터 합성, WAV 저장)
3. 도트 한글 폰트 렌더링 (갈무리9 글리프 데이터, SIL OFL)
4. 조명(횃불/마우스 빛, 어두운 조명 모드) + 파티클 프리셋 9종 (fire, smoke, spark, explosion, heal, magic, snow, rain, dust)
5. 히트스톱, 데미지 숫자, 화면 흔들림, 화면 전환 5종
6. 미니맵, 말풍선/대화창, 시드 난수 + 밸류 노이즈

### 4. AI 에이전트용 스킬

`skills/pixmerc/SKILL.md`에 다른 AI 에이전트가 이 저장소를 쓰는 방법(생성기, 도구 1~6, 시드,보내기, 라이선스, 한계)을 정리했어요. 실행 예제는 `skills/pixmerc/examples.js`.

## 설치와 실행

```bash
git clone https://github.com/sigco3111/pixmerc.git
cd pixmerc
npm test     # 스프라이트 4019 + 클래스 6013 + 월드 1050 + 도구 265개 검증
```

빌드가 필요 없어요. `index.html`(용병), `world.html`(맵), `tools.html`(도구)을 브라우저로 열면 바로 동작해요.

브라우저에서 라이브러리로 쓰기:

```html
<script src="src/pixmerc.js"></script>
<script>
  const m = PixMerc.create(1234, 'mage');            // 시드, 직업(생략하면 무작위)
  const c = PixMerc.renderSprite(m, 'walk', 2);      // 32x32 Canvas 객체
  PixMerc.blitTo(ctx, PixMerc.quantize(c), 0, 0, 4); // 64색 제한 후 4배로 그리기
</script>
```

Node / ESM:

```js
const P = require('./src/pixmerc.js');                       // CommonJS
import { create, renderSprite } from './dist/pixmerc.mjs';   // ESM (npm run build)
const W = require('./src/pixmerc-world.js');
const map = W.generateValid('dungeon', 40, 30, 1234, { theme: 'cave' });
console.log(W.asciiMap(map), W.validateMap(map).ok);
```

CLI로 PNG보내기:

```bash
node scripts/export.js 11 warrior out/   # sprite_atlas.png, portraits.png, merc.json
```

### API 요약

| 함수 | 설명 |
|---|---|
| `create(seed, cls?, overrides?)` | 용병 스펙 생성. overrides 예: `{race:'elf', hairStyle:'ponytail', headgear:'hood', beard:true}` |
| `renderSprite(spec, anim, frame, expr)` | 32x32 전신 한 프레임 |
| `drawPortrait(spec, expr)` | 24x24 초상 |
| `spriteAtlas(spec)` / `portraitAtlas(spec)` | 시트와 메타데이터 `{canvas, meta}` |
| `quantize(canvas, palette?)` | 팔레트 제한 (기본 64색) |
| `toRGBA(canvas)` / `blitTo(ctx, canvas, x, y, scale)` | ImageData 배열 / 2D 컨텍스트에 그리기 |
| `OPTIONS`, `EXPRESSIONS`, `ANIMS` | 선택 가능한 값 목록 |

Canvas 객체는 `{w, h, px}`이고 px는 0xRRGGBB, 투명은 -1이에요.

## 기술 상세

- **언어**: 순수 자바스크립트(ES2019), HTML, CSS. 런타임/빌드 의존성 0 (Node는 테스트와 PNG보내기에만 사용)
- **동작 방식**
  - 용병: 시드 → 결정론적 난수로 종족/직업/외형 부위를 고르고, 부위별 픽셀 절차적 드로잉을 조립해 `{w,h,px}` 버퍼에 렌더. 애니메이션은 프레임별 관절 오프셋 + 무기 궤적으로 생성
  - 맵: 시드 난수 + 밸류 노이즈로 지형을 만들고 오토타일 규칙으로 가장자리를 정리. 던전은 방+복도 배치 후 BFS로 시작→출구 도달을 검증하고, 막힌 길은 자동 수리
  - 사운드: WebAudio 오실레이터 합성(사전 렌더 버퍼), WAV 인코딩 내장
  - ZIP: 무압축(store) ZIP 라이터와 PNG 인코더를 직접 구현 (`src/pixmerc-zip.js`)
- **외부 데이터**: 갈무리9 비트맵 글리프 데이터(`src/galmuri9-data.js`) 하나뿐. 이미지/오디오 에셋 없음
- **테스트**: `npm test` 한 번에 용병 10,032건, 월드 1,050건, 도구 265건 검증

### 구조

```
index.html / world.html / tools.html   데모 3종 (site.css, site.js 공통)
src/pixmerc.js        용병 생성기 코어
src/pixmerc-world.js  타일/맵 생성기
src/pixmerc-tools.js  오디오/폰트/조명/타격감/UI 도구
src/pixmerc-monster.js  몬스터 생성기 (규칙표, 시드 변형, 등급, 특성)
src/pixmerc-zip.js    ZIP + PNG writer
src/galmuri9-data.js  갈무리9 글리프 데이터 (OFL)
dist/pixmerc.mjs      ESM 번들 (npm run build)
scripts/              build, export, test 3종
skills/pixmerc/       AI 에이전트용 스킬 + 예제
fonts/                OFL.txt, NOTICE.md
docs/screens/         README 스크린샷 (실행 화면 캡처)
```

## 라이선스와 크레딧

- 코드와 생성되는 이미지/사운드: **MIT** © 2026 sigco3111 (LICENSE). 생성 이미지는 출처 표기 없이 상업적 사용 가능
- 갈무리9 폰트 글리프 데이터: **SIL Open Font License 1.1** (원본: [quiple/galmuri](https://github.com/quiple/galmuri), `fonts/OFL.txt`, `fonts/NOTICE.md`)
- 모든 코드는 이 저장소에서 직접 작성했어요. 외부 프로젝트의 코드를 복사하지 않았고, "코드로 도트를 그린다"는 접근 방식만 참고했어요

## 한계

- 정면 시점만 제공. 방향 전환은 좌우 반전으로 처리해야 해요
- 효과음/BGM은 테스트로 합성을 검증했지만 실제 청감 튜닝은 아직이에요
- iPhone 실기기 터치/성능은 아직 확인하지 못했어요

