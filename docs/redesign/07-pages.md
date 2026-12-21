# 7단계 — News · Members · English

같은 시스템(tokens.css 3층 토큰, site.css 컴포넌트, 괘선 목록, 사각 토글)으로 세 쪽을 만들었다. 문구는 CONTENT.md §2-5, §3-1, §9, §10 그대로.

| 쪽 | 구성 | 데이터 |
|---|---|---|
| `news.html` | 제목 → 분류 토글(전체·성과·행사·학기 리뷰, 데이터에 있는 분류만) → 날짜 \| 분류 / 제목 / 설명 목록. 날짜·설명이 비면 칸을 그리지 않음 | `GUTS.news` (Home과 같은 `.news-list` 컴포넌트, site.css로 옮김) |
| `members.html` | 노션 링크 모음(1차 구현). 자료 5종 + 자물쇠 '노션' 표시. 링크 주소와 '연구윤리·데이터 관리·저자 순서'(새로 작성)는 ⬜이라 `.todo`로 숨김 — `?todo`로 확인. `noindex` | 정적 HTML |
| `en.html` | `lang="en"`. 영문 요약(§2-5) + Projects / Collaborations, 대표 논문 4편(§3-1), 협력 연구자 명단 | `GUTS.collaborators` |

- Members 페이지에서 헤더 Members 버튼에 `aria-current`(해바라기색 테두리).
- 점검: taste look.mjs 세 쪽 모두 지적 없음, axe 위반 0, 가로 넘침 없음, CLS(Slow 4G) 최대 0.03 — 분류 토글 줄은 높이를 미리 잡음.
- 남은 확인: Members 노션 링크 주소, 연구윤리 문서, 소식 사진(동의된 것).
