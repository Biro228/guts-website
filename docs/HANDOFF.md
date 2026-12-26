# 세션 인수인계 (HANDOFF)

> 마지막 갱신: 2026-12-26 · 브랜치 `homepage-rebuild` (2026-12-26에 `claude/nice-curie-vp4thn`에서 이름 바꿈)
> 이 문서는 세션이 끝날 때, 그리고 컨텍스트가 요약(compact)될 때 갱신합니다 (`.claude/settings.json` 훅이 알려 줌).

## 목표
부산교육대학교 GUTS(Growing Up Together in Schools) 또래관계 연구·실천 그룹 홈페이지.
- **내용은 `docs/CONTENT.md` 그대로 유지.** 디자인은 자유이고, 시안(`docs/reference/home-mockup.dc.html`) 디자인은 버렸음.
- 사이트 전체가 인터랙티브해야 하고, 이미지는 관계망을 주제로 하며 이미지도 인터랙티브.
- 피드백으로 계속 고칠 예정이라 수정하기 쉬워야 함.
- 챗봇(Ask GUTS)은 겉모습만 있음.
- 디자인은 설치한 스킬·플러그인으로 하고, "클로드 티"가 나지 않게.

## 진행 중 요청 (2026-12-26)
1. 강연은 유튜브 링크 유지, 논문은 실제 페이지(Google Scholar·DOI)로 바로 열리게 연결.
   - scholar.google.com·api.crossref.org·api.openalex.org는 네트워크 허용 목록에 없음 → WebSearch로 찾거나 허용 요청.
2. 노션 링크 연결 (워크스페이스 초대받은 사람만 열림 → "멤버 전용" 표시).
   - members.html의 `.todo` 노션 링크 자리 5곳.
   - 찾은 페이지: Guts 활동 규정 38132384cc9a805fa84bc944919050f0, GUTS Calendar DB 7823469974f44c8ca8b1051b0f6fb79c, 사례 아카이브 DB 2df32384cc9a805cbd3add60af38c94f, 강연 라이브러리 43d32384cc9a817eaf65ce6f50a278ca.
   - 링크 형식: https://www.notion.so/<id>
3. GUTS 지원 페이지 링크: 부산교대 교육대학원 또래관계 관련 모집·전공 페이지를 찾아 guts.html 입학, index "전공·입학 안내"에 연결.
4. Internship은 현재 모집하지 않으며 문의는 gutsclass@gmail.com으로 안내 (internship.html:100 "모집 시기는 News에서 안내합니다." 교체 등).

## 지금 상태
- 11개 페이지가 모두 있음: index, about, people, guts, internship, research, cases, kb, news, members, en.
- 7단계 리디자인 계획을 모두 마쳤음. 기록은 `docs/redesign/01~07*.md`와 `DESIGN.md`에 있음.
- 마지막 작업 커밋: d3d62c4 (아이콘·로고 그림). 그 앞 c2c98c2 (지식 베이스·사례연구 내용), 52d7b0d (library.js 데이터).
- 배포: guts-homepage `0c8ef18`, 실서버 반영을 확인했음.
- **모바일 글자 보완 (54a1ff8)**
  - net.js가 좁은 화면에서 관계망 이름표를 최대 1.8배까지 키움 (CSS 변수 `--k`).
  - 겹치는 이름표는 숨김 (`declutter`, 큰 노드 우선).
  - site.js가 닫는 괄호·따옴표 뒤에 조사가 오면 그 사이에 U+2060을 넣음 (예: "Schools)는"이 줄 끝에서 갈라지지 않게).
  - 그 밖의 조정:
    - research 발표 목록은 날짜|내용 격자로 바꿈
    - kb 강연 카드는 520px 이하에서 세로로 배치
    - 가로로 넘기는 목차는 오른쪽 끝을 흐리게 함
  - 모바일 점검 스크립트 `mob.js`가 잡는 것: 화면 밖 글자, 단어 중간 줄바꿈, 그림 이름표 겹침.
    - body에 `overflow-x:clip`이 걸려 있어서 overflowX 검사만으로는 잘림을 잡지 못함.
- **지식 베이스·사례연구 내용 (완료)**
  - 데이터는 `data/library.js`에 있음. 모든 html이 content.js 다음에 불러옴.
    - 강연 36편: 전부 유튜브 링크, 한 줄 소개, 핵심 3가지, 교실 팁.
    - 문헌 6축 59편: 한 줄 소개와 Google Scholar 검색 링크(PDF·DOI 추측 없음), 관련 강연 링크.
    - 사례 21건(학교는 A초~M초 기호) + 2026-1 5건 "정리 중".
  - kb.html:
    - 문헌 목록을 누르면 소개와 링크가 펼쳐짐.
    - 강연 목록: 행사·주제 필터, 검색, "핵심 3가지" 펼치기, "유튜브에서 보기". `kb.html#talk-N`으로 바로 열림.
    - Mikami 스포트라이트.
  - cases.html: 카드를 누르면 상세 `<dialog>`가 열림 (학급 맥락 / 측정 설계 / 수집 / 분석 / 발견 / 교실 시사점 / 관련 문헌·강연 / 같은 주제 사례). `cases.html#GC-…`로 바로 열림.
- **아이콘·로고 그림 (완료)**
  - `assets/js/glyph.js`의 `Glyph.board(box,{items,links,onPick})`와 `Glyph.icon(name)`.
  - 타일은 `<button aria-pressed>`. 상자 폭 360px 이하에서는 격자로, 600px 이하에서는 작은 타일로 바뀜.
  - 관계망 17개 중 8개를 바꿨음:
    - home `#net-branches`
    - about `#net-structure`, `#net-structure2`
    - guts `#net-tracks`
    - internship `#net-cycle`
    - research `#net-topics`
    - people `#net-world`
    - kb `#net-spot`
  - tone 클래스는 `t-sun`/`t-navy`/`t-light`. `.navy`는 섹션 클래스와 겹치므로 쓰지 말 것.
- **배포 사이트(별도 저장소)**: `Biro228/guts-homepage`의 `main` 브랜치이고, 주소는 https://biro228.github.io/guts-homepage/
  - 이 컨테이너에서는 `/home/user/guts-homepage`에 스테이징용 클론이 있음.
  - 배포 방법: guts-website에서 바뀐 사이트 파일(*.html, assets/, data/)을 복사한 뒤 커밋하고 `git push origin main`.
  - `.claude/`, `docs/`, `legacy/`는 배포하지 않음.
  - PR #1(guts-website master)은 사용자 요청으로 닫았음. 새 사이트를 따로 두기로 했음.
  - 환경 `guts-website`의 허용 호스트에 `biro228.github.io`를 추가했음 (배포 후 실서버 점검용).
- 구조: 정적 HTML/CSS/JS이고 빌드 단계가 없음.
  - 데이터는 `data/*.js`에 있음 (`window.GUTS`).
  - 관계망 엔진은 `assets/js/net.js`.
  - 공통 헤더, 푸터, 챗봇은 `assets/js/site.js`.
  - 페이지별 스크립트는 `assets/js/pages/`.
- 디자인 스킬 57개는 `.claude/skills`에 있음.
  - Taste 예시 에셋은 gitignore 처리했으므로 다시 깔려면: `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend -a claude-code -y`
- 21st.dev는 키가 없으면 401을 돌려줌. 사용자는 키 없이 진행하기로 했음.
  - 쓰려면 사용자가 환경 `guts-website`에 네트워크 시크릿(헤더 `x-api-key`)을 직접 넣어야 함.
  - 채팅으로 키를 받지 말 것.

## 남은 일
0. 사용자 피드백 기다리는 중 (내용 채우기와 아이콘 작업은 배포까지 끝났음). 알려진 작은 문제:
   - cases.html 데스크톱의 CLS가 약 0.11.
     - 원인: 웹폰트가 늦게 적용되면서 히어로 h1 줄바꿈이 바뀜. 이번 작업 전부터 있던 문제.
     - 고치는 방법 후보: title-en 줄바꿈 고정, 또는 대체 글꼴 size-adjust.
   - 서가 탭의 Ph.D·대형 프로젝트 설명은 아직 `.todo` (화면에는 안 보임).
1. Members 페이지의 노션 링크 주소 (⬜)
2. 연구윤리·데이터 관리·저자 순서 문서 (⬜)
3. 소식 사진 (동의받은 것만)
4. 실제 기기(iOS) 점검
5. `docs/CLAUDE.md` §8 열린 질문들
6. 사용자 피드백 반영

## 꼭 지킬 것
- 다음은 공개 금지:
  - 구성원 연락처(전화·이메일·고향)
  - 제명자 명단과 사유
  - LAB PLAN 예산
- 사례연구 원자료와 학교·학생 식별정보도 공개 금지.
  - 학교 이름은 "부산 A초" 수준으로만 쓰고, 실명은 학교 동의가 있을 때만.
  - 소시오그램은 가명 코드(S01…)로만.
- API 키는 서버 환경변수에만 둠. 브라우저 코드에는 절대 넣지 않음.
- 강의 전사본 전문은 싣지 않음 (요약과 링크만). 유튜브 썸네일 대신 관계망 커버를 씀.
- 연구자 사진을 웹에서 가져오지 않음. 미피 캐릭터는 사이트 모티프로 쓰지 않음. 원본 Selected Literature 페이지는 수정하지 않음.
- ⬜ 자리표시는 화면에 보이면 안 됨 (`.todo` 클래스로 숨김, `?todo`로 확인).
- 사용자에게는 항상 한국어로 답함.

## 점검 방법
`python3 -m http.server 8765`을 실행한 뒤 Playwright로 스크린샷을 찍음.
- `reducedMotion:'reduce'`를 켜야 스크롤 등장 애니메이션 때문에 화면이 비어 보이지 않음.
- JS 오류가 없는지, 가로 넘침(overflowX)이 0인지 확인.

---

## 다음 세션 시작 메시지 (복사해서 붙여넣기)
```
guts-website 브랜치 homepage-rebuild 이어서 작업할게. 이 브랜치에 커밋·푸시해도 돼. docs/HANDOFF.md 먼저 읽고 현재 상태 요약해 줘. 그다음 남은 일 중에서 내가 고를게.
```
