# 3단계 부품 (2026-12-21)

21st.dev는 키가 없어(레지스트리 403, MCP 401) 쓰지 않았다. 사용자 결정에 따라 **설치된 스킬로 직접** 만들었다.

## 쓴 스킬
| 스킬 | 한 일 |
|---|---|
| `ui-research` | 공개 구현과 접근성 기준을 직접 열어 보고 값과 동작을 정함(아래 표) |
| `ui-styling` | 참고만. shadcn/Radix 부품의 구조·상태 이름을 읽었고, Tailwind·shadcn은 들이지 않음 |
| `emil-design-eng` | 누름 `scale(.97)`, ease-out 곡선, 펼침은 grid-rows, 팝오버는 버튼 쪽에서 열림(transform-origin) |
| `impeccable` craft-floor | eyebrow 금지, 한쪽 띠 금지, 테두리와 그림자 중 하나만, 동그라미는 노드에만 |
| `design-system` validate-tokens | 하드코딩 색 5 → 0, px 103 → 33(남은 것은 44px 누름 영역·아이콘 크기·브레이크포인트) |

## ui-research 결과
**권고**: 고르개는 각진 토글 + `aria-pressed`, 탭은 APG 탭 규칙(화살표 이동)을 따르는 토글 묶음으로, 펼침은 `aria-expanded` 버튼 + grid-rows 전환, 대화상자는 네이티브 `<dialog>`(Esc·초점 가두기 기본 제공).

| 찾은 것 | 누가 | 어떻게 앎 | 우리 |
|---|---|---|---|
| 토글은 `data-state=on`일 때 면 색만 바뀌고 크기·테두리는 그대로 | shadcn/ui toggle.tsx | 소스 읽음 | 같게: 눌린 상태 = 네이비 면(네이비 띠 위에서는 해바라기 면) |
| 탭은 '선 아래' 변형이 따로 있음(line variant, after 2px) | shadcn/ui tabs.tsx | 소스 읽음 | 쪽 안 목차(`.toc`)에 밑줄형 사용 |
| 펼침 아이콘은 열리면 180° 회전, 200ms | shadcn/ui accordion.tsx | 소스 읽음 | FAQ는 + → − (선 두 개 중 하나 회전), 220ms ease-out |
| 시트는 열 때 500ms, 닫을 때 300ms — 닫기가 더 빠름 | shadcn/ui sheet.tsx | 소스 읽음 | Ask GUTS 창: 열기 220ms, 닫기 140ms |
| 탭 목록은 좌우 화살표로만 이동, 위아래는 스크롤에 양보 | WAI-ARIA APG tabs | 문서 읽음(w3c/aria-practices) | 6단계 키보드 점검 항목 |
| 대화상자는 열리면 안으로 초점, Esc로 닫힘, 보이는 닫기 버튼 필수 | WAI-ARIA APG dialog-modal | 문서 읽음 | `<dialog>` + 44px 닫기 버튼 유지 |
| 펼침 버튼은 `aria-expanded`, 대상은 `aria-controls` | WAI-ARIA APG disclosure | 문서 읽음 | 모바일 메뉴·두 갈래 '자세히 보기'에 적용, 메뉴는 Esc로도 닫힘 |

**뺀 것**: shadcn의 `focus-visible:ring-[3px]` 반투명 링 — 아이보리 바탕에서 해바라기 반투명 링은 대비가 낮아 2px 실선 + 3px 간격으로 대신.
**확인 못 함**: 실제 연구실 사이트(로그인 불필요 사이트도 이 환경 네트워크에서 열 수 없음).

## 부품 목록 (`assets/css/site.css`)
| 부품 | 클래스 | 바뀐 점 |
|---|---|---|
| 머리글 | `.site-header` | 현재 쪽 = 해바라기 2px 밑줄, Members는 테두리 버튼(해바라기 면 제거) |
| 모바일 메뉴 | `nav.mobile > div` | grid-rows 펼침(420ms drawer 곡선), ☰ → ✕ 변형, Esc 닫기 |
| 버튼 | `.btn` `.primary` `.dark` `.sm` | 모서리 4px, hover 들림·그림자 제거 → 면 색만 |
| 고르개 | `.pill` | 알약 → 각진 토글(4px), 눌림 = 네이비 면 |
| 쪽 안 목차 | `.toc` `.toc.scroll` | 알약 바로가기 → 밑줄 글 |
| 항목 | `.card` `a.card` `button.card` `.card.dark` `.card.plain` | 1px 선, 누를 수 있는 것만 hover 반응, 무작위 관계망 커버 제거 |
| 목록 줄 | `.list-clean` | 위·아래 선으로 묶음 |
| 단계 | `.steps` | 동그라미 번호 → 위 선 + 작은 숫자, 켜진 단계는 위 해바라기 선 |
| 묻고 답하기 | `details.qa` | 해바라기 원 → 선 두 개로 그린 +/− |
| 태그 | `.tag` | 2px 모서리 |
| 관계망 | `.net` | 토큰 연결, 띠 색(아이보리/들어간 면/네이비)에 맞춘 외곽선 |
| Ask GUTS | `.ask-fab` `.ask-panel` | 네이비 버튼, 좁은 화면에서 아이콘만, 방문자 선택기가 보이면 비켜남(`data-fab-avoid`) |
| 읽기 창 | `dialog.sheet` | 머리를 네이비 → 종이색+선, 열 때 아래에서 16px |
| 바닥글 | `.site-footer` | 3칸 격자 |

## 페이지에서 바꾼 것
- 8쪽 모두: 제목 위 라벨(.kicker) 제거, 제목 속 영문 부제 제거(CONTENT.md에 없는 반복), '→' 꼬리 제거(내용 속 흐름 화살표는 유지)
- 홈: 네이비 무대 히어로, 제목은 위 전체 폭 2줄. CONTENT.md의 키커 문구 "BNUE · 또래관계 연구와 실천 공동체"는 지우지 않고 버튼 아래 소속 줄로 옮김. 숫자는 한 줄 표로
- 카드 커버 `Net.cover()` 호출 제거(홈·사례·강연·멤버·스토리·프로젝트). 함수는 net.js에 그대로 둠
- 이탤릭 영문 부제 → 같은 글꼴의 해바라기색 한 줄(네이비 위 대비 7.8)
- 한쪽 굵은 띠(.quote, .accept, .outputs) 제거 → 글 크기·굵기로

## 남은 검사 결과(4~6단계로 넘김)
- impeccable detect: 43 → 40건. 제목 위 라벨 경고 8 → 0. 남은 것 중 `pulsing-dot`은 챗봇 '입력 중' 점(실제 상태 표시)이라 유지, `cramped-padding`은 띠(section) 자체에 안쪽 여백이 없다는 경고로 `.wrap`이 여백을 가져 오탐. `cream-palette`는 브랜드 아이보리 계열이라 의도.
- taste look: 홈 지식베이스 카드 3개가 '같은 크기 세 칸'으로 잡힘 → 6단계에서 판단.
