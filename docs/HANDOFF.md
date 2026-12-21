# 세션 인수인계 (HANDOFF)

> 마지막 갱신: 2026-12-21 · 브랜치 `claude/nice-curie-vp4thn`
> 이 문서는 세션이 끝날 때, 그리고 컨텍스트가 요약(compact)될 때 갱신합니다 (`.claude/settings.json` 훅이 알려 줌).

## 목표
부산교육대학교 GUTS(Growing Up Together in Schools) 또래관계 연구·실천 그룹 홈페이지.
- **내용은 `docs/CONTENT.md` 그대로 유지.** 디자인은 자유이고, 시안(`docs/reference/home-mockup.dc.html`) 디자인은 버렸음.
- 사이트 전체가 인터랙티브해야 하고, 이미지는 관계망을 주제로 하며 이미지도 인터랙티브.
- 피드백으로 계속 고칠 예정이라 수정하기 쉬워야 함.
- 챗봇(Ask GUTS)은 겉모습만 있음.
- 디자인은 설치한 스킬·플러그인으로 하고, "클로드 티"가 나지 않게.

## 지금 상태
- 11개 페이지가 모두 있음: index, about, people, guts, internship, research, cases, kb, news, members, en.
- 7단계 리디자인 계획을 모두 마쳤음. 기록은 `docs/redesign/01~07*.md`와 `DESIGN.md`에 있음.
- 마지막 작업 커밋: 290be25 (페이지 제목 한/영 병기).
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
guts-website 브랜치 claude/nice-curie-vp4thn 이어서 작업할게. docs/HANDOFF.md 먼저 읽고 현재 상태 요약해 줘. 그다음 남은 일 중에서 내가 고를게.
```
