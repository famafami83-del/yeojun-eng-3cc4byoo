# 🧰 클로드코드 수정 안내서 — 여준이 영어 1호선

이 문서는 혜경님이 **클로드코드(Claude Code)** 로 앱을 고칠 때 그대로 복사해 붙여넣는 지시문 모음이에요.
(아이폰에서는 화면을 길게 눌러 복사 → 클로드코드에 붙여넣기)

> **v10 (2026-12-30)**: **🎤 따라 읽기 정밀 피드백** — 통과 기준 45% → **70%**(`rdSpeechEval` · `ratio >= 0.7`, 짧은 1~2단어 문장은 모두 일치), 불일치 시 못 알아들은 단어만 문장에 **빨간 표시**(`.rd-w.miss` · `#C62828`/`#FDECEA`), 맞힌 단어는 은은한 초록(`.rd-w.hit`), **`🔊 다시 듣기`**(`#btnRdReplay` · 녹음 여부와 상관없이 `🎤` 옆에 항상 · `RS.speed1` 0.7x로 다시 듣기 + 단어별 노란 하이라이트), `sw.js` 캐시 v10.
> **v9 (2026-12-24)**: **🎫 40일 도장판**(40일 기차표 스탬프 달력) 추가. 홈(오늘의 복습 아래 `#btnStampHome` · `N/40` · 진행 막대 · `Day N 차례`)과 전체 노선도 화면(`#btnStampMap`)에서 한 번에 열려요(`viewStamp`). Day 1~40칸을 1~4과 노선 색으로 10일씩 4구간 × 5열 × 2행, 칸 탭으로 수동 토글(`stamp40Toggle`), 미션 완료·수행평가 완료·본문 통읽기 완주 시 오늘 차례 칸에 자동 도장 1개(`stamp40Auto`, 같은 날 중복 없음 · `🎫 Day N 도장 쾅!`), 10·20·30·40일 마일스톤 배지·배너. 저장 키 `yeojun_stamp40_v1`(기존 `eng_*` 와 분리 · 백업/복원 `stamp40`), `sw.js` 캐시 v9.
> **v8 (2026-12-24)**: 검증된 수도권 전철 18개 노선 데이터(`_build/subway_data.py` → `subway_data.json` → `subway_data.js` + `#subway-inline`)로 6가지 지하철 퀴즈를 추가. 시작 전 🎫 입장 티켓(1문제) · 미션 중간 🎁 보너스(세션 큐 `t:'subway'`, 3번째 단어쯤, 트랙 +1칸) · 도착 화면 🏆 종점 보스(+5 XP·스탬프) · 노선도 화면 🚇 지하철 퀴즈 도전(10문제 회전). 저장 키 `eng_subway_stats`(recent 48·스탬프·typeIdx), `sw.js` 캐시 v8 + `./subway_data.js`.

## 0. 이 앱이 만들어진 원리 (꼭 기억해 주세요)

- 대상: 여준(예비 중1) **전용** · 교과서 **동아출판 중학교 영어 1(윤정미)** · **Lesson 1~4 (p.10~73)**
- 여준이 특성: 언어이해 강점 / 시공간·유동추론·작업기억·시공간운동(VMI) 약함 / 부주의·불안 민감 / **파닉스 규칙 불가(통째로 소리로 익힘)** / 듀오링고 300일 연속 / **철도·버스 좋아함** / 반복 학습이 잘 맞음 / 손쓰기 싫어함
- 적용한 영어 학습 원리 6가지 (앱 안 🧭 학습 안내에도 그대로 들어 있음, 2026-12-23 듀오링고식 게임형 업그레이드 → v4 홈 초단순화 + 🗺️ 전체 노선도):
  1. **소리 먼저, 글자 나중 (Audio-First)** — 파닉스 규칙 설명 0%. 모든 단어에 한글 소리 가이드 `pronKo`(예: happy → 해피), `🔊 보통(0.85x)` / `🐢 느리게(0.65x)` / `🗣️ 따라 말하기!`
  2. **문장 속 맥락 청킹 + 해석** — 교과서 실제 예문 속 해당 단어를 `<mark>` 노란색 강조 + 예문 전체 듣기 + **예문 해석 게임**(🎧 예문 듣고 해석 고르기 / 🧱 뜻 보고 문장 조립하기 — 짧은 문장만, 2~5블록)
  3. **작업기억·시공간·불안 보호 + 놓치면 못 넘어감** — 한 화면에 1개, 타이머 없음, 빨간 X·부저음 없음. 오답은 “괜찮아요, 다시 들어 볼까요?” + 바로 다시 듣기. **새 단어 맛보기 카드는 `🔊 단어 듣기`(또는 천천히) 1번 AND `예문 듣기`(또는 예문 천천히) 1번을 둘 다 눌러야 `알았어요! 출발 →` 버튼이 열림**(`node.wordHeard` && `node.exHeard` → `node.heard` · 자동 재생만으로는 안 열림 · 예문 없는 4개 단어는 예문 듣기 자동 통과). 버튼 위 `#listenChecks`의 `✓ 단어 듣기` · `○ 예문 듣기` 힌트가 둘 다 초록 ✓가 되면 열려요. 퀴즈는 고르기 전에는 절대 다음으로 못 넘어감.
  4. **듀오링고식 게임 리듬(인터리빙)** — 새 단어 1개 맛보기(소리 필수) → 바로 그 단어가 나오는 미니게임 1~2판 → 다음 단어. 5단어 세션 = 13문제(기본 11 + 소문자 스펠링 2). 미니게임 6종: 🎧 소리 듣고 뜻 고르기 · ⚡ O/X 스피드 퀴즈 · 🧩 예문 빈칸 블록 끼우기 · 🧠 3쌍 짝 맞추기(맞히면 초록 반짝 후 사라짐) · 🎧 예문 듣고 해석 고르기 · 🧱 뜻 보고 문장 조립하기. 상단 **기차 노선 트랙**이 정답마다 한 칸 전진, **콤보**(2연속 좋아! ✨ · 3연속 3콤보! 🔥 · 5연속 퍼펙트! 🚀) + 별/컨페티 이펙트, 하단 **피드백 바**(정답=초록 / 오답=따뜻한 주황)가 쑥 올라오고 `계속 →`, **오답은 큐 맨 뒤로 재도전**(모두 맞혀야 역 도착), Web Audio 효과음(설정에서 음소거). **소문자 스펠링 블록**은 교과서 실제 표기 그대로(일반 단어 소문자, 고유명사·`I`만 대문자 유지 · 괄호/공백/부호는 걸러 알파벳만 26px 블록)이고, 5단어 미션 마지막(도착 직전)에 7글자 이하 짧은 단어 1~2문제 + 도착 화면의 보너스 도전이 있어요. `💡 첫 글자 힌트` / `👀 정답 보기` 버튼, 타이핑 0%, 빨간 X 없음 — 틀리면 그 자리에서 그 블록을 빼고 다시 골라요.
  5. **에빙하우스 간격 반복 + 하루 작은 미션 2개** — **홈(v4)에는 오늘 할 일만 딱 3구역**: ①상단 한 줄 상태(`🔥 연속 N일 · ⭐ N XP · 오늘 X/2 완료`) ②오늘의 미션 2개(🎧 오늘의 새 단어 5개 / 🔁 오늘의 복습) ③조용한 메뉴 4개 2×2(🗺️ 전체 노선도 · 📖 본문 통읽기 · 🏆 수행평가 · 🎧 반복 듣기). 역 카드·수행평가 카드·긴 안내문은 홈에서 숨겼어요(역 카드는 `viewMap`으로 이동). 오늘 복습할 단어가 없으면 복습은 저절로 완료로 쳐요. 맞힌 단어 `level 1(1일)→2(3일)→3(7일)→4(14일)→5(마스터)`. 그날 헷갈린 단어(`S.missed`)는 레벨 유지 + 내일 다시(wrong++).
  6. **철도·버스 노선 테마(黃輿儁의 輿=수레)** — 1~4과 = 1호선 4개 역, 스트릭·XP·도장. **🗺️ 전체 노선도 화면(`viewMap`)** 맨 위에 「여준이 영어 1호선」 지하철 노선도 SVG(`#mapSvg`, `viewBox 0 0 360 526`, `MAP_SEGS` 4구간 베지어 곡선 · 지나온 길은 컬러 실선 · 아직 안 간 길은 회색 점선 · `#mapTrain` 🚆 이 전체 진도 위치) · 역별 진행 링·도장·단어 수 · 상단 요약 한 줄(`#mapSummary`) · 노선도 아래 역 카드(`#stationLine`, 다시 타기·이어 타기·반복 듣기). **반복 듣기(라디오)** 모드(단어→예문 자동 연속 재생).
- 운영 리듬 2단계:
  - **1단계 · 겨울방학(1~2월)**: 하루 5~10분으로 1학기 단어 한 바퀴 귀·눈 예습 (“어, 들어 본 단어!” 수준, 완벽 암기 X). 2월 상하이 여행 땐 쉬어도 스트릭이 부담 되지 않게 따뜻하게.
  - **2단계 · 학기 중(3월~)**: 학교 진도보다 반 걸음~다음 과만 미리, 배운 단원은 자동 복습(1·3·7·14일).
- **🏆 상원중 수행평가 대비 모드** (홈 아래 🏆 수행평가 메뉴 → `viewPerf`, 홈 배지 `N/5 완료`): 2026학년도 1학기 상원중 영어과 운영계획(p.6 공시) 기준 `PERF_MISSIONS` 5개 미션(3월 말하기 L1 · 4월 쓰기 L1 · 5월 말하기 L3 · 6월 쓰기 L4 · 7월 읽기 L1~4, 영역 배점 20/40/20/40/20). 미션 단계는 `pChoice`(빈칸/3지선다 고르기) · `pSpeak`(듣기/느리게/따라 말하기 체크) · `pMatch`(현재형↔과거형 3쌍) · `pBuild`(문장 덩어리 블록) · `pRead`(지문 + 영어 듣기/한글 듣기)를 `PERF_MISSIONS[].steps` 배열에 적으면 돼요. 문장은 반드시 교과서에 실제 인쇄된 문장만 쓸 것(지어낸 문장 금지). 2027학년도 세부 주제는 달라질 수 있다는 안내 문구를 화면에 유지해 줘.
- **📖 도착 화면 → 이 단원 본문 통읽기**: 5단어 일반 미션(새 단어·복습·다시 타기)의 도착 화면(`finishSession`) 맨 위에 가장 큰 버튼 **`📖 이 단원 본문 통읽기 출발! →`**(`#btnFinishRead`, 보너스·홈보다 위)를 두고, 누르면 `openReadingForLesson(finishReadingLesson())`으로 해당 과의 첫 미완주 본문 3단계 화면으로 바로 이어져요(과는 `S.lesson` 우선, 없으면 이번 단어들의 다수 과). 수행평가 도착 화면(`finishPerfSession`)에는 이 버튼이 없어요. 홈의 `📖 본문 통읽기` 버튼은 그대로 유지.
- **📖 본문 통읽기 (3단계 잠금 · v7 · 0.7x 기본 · 단어별 노란 하이라이트 · 따라 읽기 마이크 체크 · 내 목소리 녹음 듣기 · 조작 버튼 상단 고정)** (홈 아래 📖 본문 통읽기 메뉴 → `viewReading`, 홈 배지 `N/15 완주`): 교과서 1~4과 Reading 실제 본문 = `vocab_data.json`의 `readings` 15개 본문 · 106문장(1과 3 · 2과 4 · 3과 5 · 4과 3). 각 문장 `{ en, ko, page, who? }`(대화는 화자 턴, 해설은 who:'해설'). 흐름: **① 🔁 흘려듣기**(항상 열림 · 노란 줄 `.rd-line.on`이 현재 문장을 따라가며 연속 재생 · 1.0x/0.7x · 한글 해석 보기/숨기기 · 끝까지 들으면 `listenDone=true`, `다 들었어요!` 버튼은 마지막 문장 도달 후 활성화) → **② 🗣️ 따라 읽기**(`listenDone`일 때 열림 · 한 문장 듣고 3초 카운트다운 말풍선 `따라 읽어 봐요! 🗣️` · `읽었어요! 다음 ▶` 또는 자동 카운트 · 끝까지 마치면 `repeatDone=true`) → **③ 👤 섀도잉**(`repeatDone`일 때 열림 · 기본 0.7x/0.85x/1.0x · 멈춤 없이 노란 줄 따라 읽기 · 완주 시 `shadowDone=true`, `repeats++`, **+15 XP**, 스트릭 · `🏅 본문 마스터 도장`). 진도 저장 키 `eng_read_{passageId}`(예 `eng_read_l1_p1`) → `{listenDone, repeatDone, shadowDone, repeats}`. **기본값은 무조건 잠금**이고, ⚙️ 설정의 ‘본문 단계 전체 열어두기 (엄마용)’ 토글(`eng_settings.readAllOpen`, 기본 false)로만 전체 단계를 열어 둬요. 본문을 추가할 때는 `_build/build_readings.py`의 `READINGS`에 넣고 `python3 _build/build_readings.py && python3 _build/inject_inline.py` 실행(문장은 반드시 교과서 인쇄 그대로, 지어내지 말 것). **v7 추가**: 2단계에서 `rdRecStart()`가 `getUserMedia({audio:true})` + `MediaRecorder`로 목소리를 메모리(`RDV.chunks → Blob → objectUrl`)에만 녹음 → `🔊 내 목소리 듣기`/`🔊 원어민 발음`/`⏹ 멈추기`/`🎤 다시 녹음`(`rdVoiceToggle` · `rdNativeReplay` · `rdRecStop`). 녹음은 서버·localStorage에 절대 저장하지 않고 `rdRecRelease()`(다음 문장·단계 이동·`rdStopAll`·`rdStopPlayback`·`pagehide`)가 `URL.revokeObjectURL()` + `track.stop()`으로 즉시 해제해요. `MediaRecorder`/`getUserMedia` 미지원·권한 거부·예외·빈 데이터는 `rdRecordFail()`이 조용히 `rdRecordSupported = false`로 녹음 버튼만 숨김. 세 단계 템플릿 모두 `#rdControls`(`.rd-controls` sticky top:0 z-index:20, 불투명 크림 배경)가 `${linesBox}`(rdLines)보다 앞에 있어 재생·속도·한글 토글·마이크·다음 버튼이 예문 위에 고정돼요.
- **🎫 40일 도장판 (v9)** (홈 `#btnStampHome` · 노선도 `#btnStampMap` → `viewStamp`): 상단 요약(`N / 40일 완주` · `🔥 연속 N일` · 진행률 바 · 마일스톤 배지 10·20·30·40일 · 축하 배너) + Day 1~40칸이 `LESSONS` 4구간(1~4과) × 10일, 5열 × 2행 그리드(`.stamp-grid`, `.stamp-cell` 최소 높이 76px). 도장 칸은 개찰구 원형 스탬프(`✓ 완료` + `M/D` · `rotate(-7deg)` · `@keyframes stampPop` scale 1.35→1), 오늘(다음 차례 = 비어 있는 가장 앞 번호) 칸은 점선(`.stamp-cell.next`) + `오늘 차례`. **함수**: `stamp40Get/Save/Count/NextDay/ShortDate/Streak/HighestMilestone/NextMilestone/NewMilestone/Summary/EntrySub/Toast/Auto/Clear/Toggle` · `openStampBoard(origin)` · `renderStampBoard()`. **자동**: `finishSession()`(`stamp40Auto('words')`) · `finishPerfSession()`(`stamp40Auto('perf')`) · `rdFinishShadow()`(`stamp40Auto('reading')`) — 오늘 날짜 도장이 없을 때만 다음 빈 칸에 1개(`src:'auto'`), 도착/마스터 화면에 `.finish-stamp-note`·`.rd-master-stamp`, 토스트 `🎫 Day N 도장 쾅!`. **수동**: 칸 탭 → `stamp40Toggle(day)` 찍기↔취소. **저장**: `localStorage['yeojun_stamp40_v1'] = { v:1, stamps:{ "1":{date:"YYYY-MM-DD", src:'auto'|'manual'} } }`(`eng_*` 키와 분리). 백업/복원 `stamp40` 필드 포함, ⚙️ 전체 초기화와 도장판 맨 아래 `#stampReset`(confirm) 둘 다 `stamp40Clear()`. 연속일(`stamp40Streak`)은 도장 날짜 기준 오늘(없으면 어제)부터 거슬러 연속 일수.

## 1. 파일 구조와 “꼭 지킬 규칙”

```
yeojun-english-1sem/
├─ index.html            ← 앱 본체 (CSS·JS·데이터 인라인 전부 들어 있음, 단독 실행 가능)
├─ data.js               ← window.VOCAB_DATA (vocab_data.json을 JS로 바꾼 것)
├─ vocab_data.json       ← ⭐ 단어 데이터 원본 (UTF-8 JSON)
├─ manifest.json         ← 홈 화면 추가(PWA) 설정
├─ sw.js                 ← 오프라인 캐시(https에서만 동작)
├─ icon-180/192/512.png  ← 아이콘
├─ _build/
│   ├─ vocab_source.py   ← (참고) 처음 데이터를 만든 원본 목록
│   ├─ build_vocab.py    ← vocab_source.py → vocab_data.json, data.js 생성 (초기 생성용)
│   ├─ build_readings.py ← 교과서 1~4과 Reading 통읽기 본문 15개 → vocab_data.json 의 `readings`
│   └─ inject_inline.py  ← ⭐ vocab_data.json → data.js + index.html 인라인 JSON 반영
├─ CLAUDE_CODE_GUIDE.md  ← 이 문서
└─ README.md
```

- **단어 추가·수정은 `vocab_data.json`만 고치고, 반드시 아래를 실행**해야 `data.js`와 `index.html` 인라인에 같이 반영돼요:
  ```
  python3 _build/inject_inline.py
  ```
- `_build/vocab_source.py`·`build_vocab.py`는 **처음 만들 때만** 쓴 것이에요. 나중에 `build_vocab.py`를 다시 돌리면 `vocab_data.json`의 수정이 덮어써지니 **다시 돌리지 마세요**(필요하면 vocab_source.py도 같이 고치기).
- 앱은 `file://`로 열어도 되고 GitHub Pages/Cloudflare Pages에 올려도 돼요. **서버·로그인 없음**, 학습 기록은 그 기기 브라우저 `localStorage`에만 저장:
  - 단어별: 키 `eng_srs_{id}` → `{seen, level(1~5), next:'YYYY-MM-DD', correct, wrong, last}`
  - 설정: 키 `eng_settings` → `{pin:'0000', lockEnabled, xp, streak, lastStudyDate, done:{'YYYY-MM-DD':{review:true,new:true}}, slowDefault, muted, readAllOpen}`
  - 수행평가 미션: 키 `eng_perf_{missionId}`(예: `eng_perf_p1`) → `{done:true, stars(1~3), score, total, repeats, bestCombo, date}`
  - 본문 통읽기: 키 `eng_read_{passageId}`(예: `eng_read_l1_p1`) → `{listenDone, repeatDone, shadowDone, repeats}`
  - 40일 도장판(v9): 키 `yeojun_stamp40_v1` → `{ v:1, stamps:{ "1":{date:"2026-12-25", src:"auto"|"manual"} } }` (기존 `eng_*` 키와 분리)
- `mini-apps/yeojun-eng-l1/`(예전 피클 미니앱)은 **절대 건드리지 말 것**.
- 게임형 업그레이드(2026-12-23) 검증: `python3 _build/smoke_game_test.py` (QuickJS + `_build/smoke_dom_stub.js` 미니 DOM). 전체 게임 세션 + 소문자 스펠링 + 수행평가 5개 미션 완주 + 201단어 전체 큐 감사를 돌려요.
- 설정(`eng_settings`)에 `muted`(효과음 끄기, 기본 false)와 `readAllOpen`(본문 단계 전체 열어두기 엄마용, 기본 false)이 들어 있어요. 나머지 키(`eng_srs_{id}`, `eng_settings`, `eng_perf_{id}`, `eng_read_{id}`)는 예전과 그대로 호환. JSON 백업(`doBackup`)·복원(`doRestore`)·초기화(`eng_*` 키 삭제 + `yeojun_stamp40_v1`)에 `eng_perf_*`·`eng_read_*`·`eng_subway_stats`·`yeojun_stamp40_v1`도 포함돼요(백업 JSON의 `perf`·`read`·`subway`·`stamp40` 필드).
- 캐시 버전: `sw.js`의 `CACHE = 'yeojun-eng-1sem-v10'` (배포 후 폰에서 새 버전 받게 하려면 v11·v12…으로 올리기).

## 2. vocab_data.json 항목 형식

```json
{
  "id": "l1_t1_01",
  "lesson": 1,
  "lessonTitle": "Happy Together",
  "lessonTitleKo": "해피 투게더 (함께라서 행복해)",
  "tier": 1,
  "word": "subject",
  "posEasy": "이름",
  "pos": "명사",
  "meaning": "과목",
  "pronKo": "서브젝트",
  "emoji": "📚",
  "example": "What's your favorite subject?",
  "exampleWord": "subject",
  "exampleKo": "네가 가장 좋아하는 과목은 뭐니?",
  "page": 10,
  "tip": "학교에서 배우는 '과목'! 제일 좋아하는 과목을 물어볼 때 써요.",
  "flag": "text",
  "exampleNote": ""
}
```

- `id`: `l{과}_t{0|1}_{번호2자리}` (localStorage 키 `eng_srs_{id}`에 쓰이니 중복 금지)
- `tier`: `1` = 교과서 부록 New Words / `0` = 초등 기초 필수(부록에 없는 기초 단어)
- `posEasy`: `이름` / `행동` / `꾸밈` 중 하나 (아이에게 보여 주는 쉬운 품사 배지)
- `pronKo`: **한글 소리 가이드** (파닉스를 몰라도 바로 따라 읽게)
- `emoji`: 직관적 이미지 1개
- `example`: **교과서에 실제로 인쇄된 문장/표현 그대로** (지어낸 예문 금지!)
- `exampleWord`: 예문 안에서 실제로 쓰인 형태(예: `smile` → `smiles`, `buy` → `bought`) — 앱이 이 부분을 형광펜 강조하고 빈칸 문제로 만듦
- `flag`: `text`(본문·대화문 문장) / `exercise`(교과서 빈칸 연습문제 채운 문장) / `phrase`(교과서 제목·어구·단어 목록) / `note`(부록 단어인데 인쇄 지면에서 문장 미확인 → `example:null`, `exampleNote` 사용)
- `page`: 예문이 있는 교과서 쪽수 (정수)

---

## 3. 복사해서 쓰는 지시문

### 🎨 A. 색감·분위기 바꾸기

```
yeojun-english-1sem/index.html 의 <style> 맨 위 :root 변수만 고쳐서 앱 색감을 바꿔 줘.
- 지금은 크림 배경(#FFF8EC) + 네이비(#1F3A68) + 파랑(#3D6FE0) + 주황(#F28B30) 이고, 여준이가 좋아하는 철도 느낌이야.
- 바꿀 방향: "____" (예: "밝은 하늘색 + 기차 파란색", "봄 벚꽃 파스텔", "밤 기차역 느낌의 짙은 남색+노란 조명")
- --bg, --ink, --navy, --primary, --warm, --ok, --line, --card 값과, 각 과 색(LESSONS의 color: #6C63FF, #19A974, #F28B30, #B05CE6)을 어울리게 바꿔 줘.
- 글자 크기(단어 42px 이상, 터치 버튼 44px 이상)와 레이아웃은 그대로 유지해 줘. 바꾼 색의 대비가 충분한지도 확인해 줘.
```

### 📖 B. 단어·예문 추가/수정 (vocab_data.json)

```
여준이 영어 1호선의 vocab_data.json 에 단어를 추가/수정한 뒤 반영해 줘.
- 고칠 단어: (예) Lesson 2의 l2_t1_05 "then"
- 바꿀 내용: meaning(뜻), pronKo(한글 소리 가이드), emoji, tip(여준이용 한 줄 이미지 힌트), example/exampleWord/exampleKo/page
- 예문은 반드시 내가 주는 교과서 문장만 그대로 써 줘. 지어낸 예문은 금지.
- 새 항목은 같은 과의 기존 id 규칙(l{과}_t{0|1}_{번호})을 이어서 붙이고, id가 겹치지 않게 해 줘.
- 수정 후 python3 _build/inject_inline.py 를 실행해서 data.js 와 index.html 인라인 JSON을 갱신하고,
  python3 -c "import json; json.load(open('vocab_data.json', encoding='utf-8'))" 로 문법을 확인해 줘.
- _build/build_vocab.py 는 다시 실행하지 마 (vocab_data.json이 덮어써져).
```

### 🚉 C. 2학기 단원(Lesson 5~8) 추가하기

```
여준이 영어 1호선에 2학기 단원을 추가할게. 아래를 해 줘.
1. vocab_data.json의 meta.lessons 배열에 아래 과를 이어 붙여 (lesson:5~8, title, titleKo, station:"5역"..., range, color는 기존과 겹치지 않는 색).
2. words 배열에 lesson 5~8 단어를 tier1(부록 New Words) → tier0(교과서 본문에 나오지만 부록에 없는 기초 단어) 순서로 추가해 줘.
   - 내가 줄 자료: (교과서 2학기 스캔 PDF / 단어 목록 / 예문)
   - 예문은 교과서에 실제로 인쇄된 문장 그대로, exampleWord는 예문에 쓰인 형태 그대로.
   - 각 단어에 pronKo(한글 소리 가이드), emoji, tip(한 줄 이미지 힌트)도 꼭 넣어 줘.
   - id는 l5_t1_01 ... 처럼 규칙대로, 중복 없이.
3. 홈 노선도·역 카드·반복 듣기 칩은 LESSONS와 WORDS를 읽어서 자동으로 늘어나니, 코드가 과 개수를 고정해서 쓴 곳이 있으면 일반화해 줘. (index.html의 ‘Lesson 1~4’ 라고 적힌 문구도 2학기까지 맞게 다듬어 줘)
4. 수정 후 python3 _build/inject_inline.py 실행 + JSON 문법 검사. 화면 다시 열었을 때 5역부터 잘 보이는지도 점검해 줘.
```

### 🔐 D. PIN·문구·안내 바꾸기

```
여준이 영어 1호선에서 아래를 바꿔 줘.
- 기본 PIN: (예) "0000" → "____"  (index.html 맨 위 JS의 DEFAULT_SETTINGS.pin 값. 이미 기기에 저장된 PIN은 사용자가 ⚙️ 설정에서 바꿔야 해)
- PIN 틀렸을 때 문구: "____"
- 🧭 학습 안내(엄마용) 내용: "____" 을 반영해 (홈에는 긴 안내문이 없어요 — 홈은 오늘 할 미션 2개만!)
- 바꾼 뒤 python3 _build/inject_inline.py 는 안 필요하지만(데이터 아님), index.html이 깨지지 않았는지 확인해 줘.
```

### 🔊 E. 퀴즈 순서·소리·화면 바꾸기

```
yeojun-english-1sem/index.html 에서 아래를 바꿔 줘.
- (예) "소리 듣고 뜻 고르기"에서 오답 선택지 수를 3개 → 3개 유지하되 뜻 대신 이모지 추가
- (예) 느리게 속도 0.7 → 0.65
- (예) 단어 글씨 더 크게(42px → 48px), 짝 맞추기 3쌍 → 2쌍
- (예) 새 단어 미션 문제 수(지금 11문제) / 예문 해석 게임 비율 / 콤보 문구 / 효과음 음높이 바꾸기
- 주의: 타이머·빨간 X·부저음·필수 스펠링 문제는 절대 넣지 마(여준이 불안·작업기억 보호). 한 화면에 질문은 하나만. 스펠링 블록은 항상 교과서 실제 표기 그대로 `spellLetters()`로 알파벳만 뽑아 소문자 기본으로 보여 줘(`toUpperCase()` 금지 — `I`·고유명사만 대문자 유지).
- 주의: 소리 듣기 전 출발 버튼 잠금(renderIntro — 단어 듣기 AND 예문 듣기 둘 다)과 오답 재도전 큐(requeueCurrent)는 그대로 유지해 줘 — "안 눌러도 그냥 넘어가면 안 됨".
- 게임 흐름이 바뀌면 python3 _build/smoke_game_test.py (QuickJS DOM 스모크 테스트)를 돌려서 전체 세션이 예외 없이 도는지 확인해 줘.
- 바꾼 뒤 JS 구문 오류가 없는지 확인하고(브라우저에서 열어 보거나, node --check 등), 반복 듣기·보너스 블록이 그대로 동작하는지도 점검해 줘.
```

### 📦 F. 압축본·배포 다시 하기

```
yeojun-english-1sem 폴더를 수정한 뒤 downloads/yeojun-english-1sem.zip 으로 다시 압축해 줘 (index.html, data.js, vocab_data.json, manifest.json, sw.js, icon-*.png, README.md, CLAUDE_CODE_GUIDE.md, _build/ 포함).
그리고 GitHub Pages(famafami83-del 저장소)에 올릴 파일 목록을 알려 줘.
```

---

## 4. 수정 후 체크리스트

1. `python3 -c "import json; json.load(open('vocab_data.json', encoding='utf-8'))"` → 오류 없음
2. `python3 _build/inject_inline.py` → `injected inline ...` 출력
3. `index.html`의 `<script>` 부분에 구문 오류 없음 (`node --check` 또는 브라우저 개발자도구)
4. 단어 수 세기: `python3 -c "import json; d=json.load(open('vocab_data.json', encoding='utf-8')); print(len(d['words']))"`
5. 앱을 열어: 홈 → 상단 한 줄 상태 + 오늘의 미션 2개(새 단어 5개 / 복습) + 조용한 메뉴 4개 2×2(🗺️ 전체 노선도 · 📖 본문 통읽기 · 🏆 수행평가 · 🎧 반복 듣기)만 보이는지 확인 → 🗺️ 전체 노선도에서 SVG 노선도·기차 위치·역 카드(이어 타기 / 다시 타기 / 반복 듣기) → 📖 본문 통읽기 15개 카드(처음엔 2·3단계 🔒 · 흘려듣기 완주 → 2단계 🔓 → 따라 읽기 완주 → 3단계 🔓 → 섀도잉 완주 → 🏅 마스터 · +15 XP · `eng_read_*` 저장) → 🏆 수행평가 5개 미션 → 설정(백업·PIN·본문 단계 전체 열어두기 엄마용 토글) 확인 → 홈 `🎫 40일 도장판` 버튼(0/40) → 도장판(40칸 · 4구간 · Day 1 점선)에서 칸 탭 수동 토글 · 미션 완료 후 자동 도장 · 10일 마일스톤 확인
6. `flag:"note"` 단어(현재 4개: then, amazing, sentence, information)는 예문 없이 안내 문구만 나와요. 나중에 교과서 문장을 찾으면 `example`을 채워 주면 돼요.
7. 소문자 스펠링 확인: 새 단어 미션 마지막 2문제에 짧은 단어 1~2개가 소문자 블록으로 나오고, 도착 화면 `🧩 보너스 도전`도 소문자(`subject` → `s u b j e c t`)로 보이는지 확인. **마지막 글자를 누르는 순간 마지막 글자까지 초록 칸에 채워져야 하고(회색 빈 점 `·` 0개 · 블록 비활성), 0.35초 뒤에 하단 완료 바가 올라와요** — `drawSpell`에서 완성 시 `drawSpell(...)`를 먼저 다시 부른 뒤 `setTimeout(showFeedback, 350)` 순서를 꼭 지켜 주세요(캡처 버그 회귀 방지).
