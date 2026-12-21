# 4단계 — 움직임

사용한 스킬: find-animation-opportunities → remove-animations → emil-design-eng · animate → choreograph → gsap-scrolltrigger · cinematic-scroll-storytelling(참고).
공통 곡선: ease-out `cubic-bezier(.23,1,.32,1)`, 서랍 `(.32,.72,0,1)`. 시간은 tokens.css `--s-motion-*`(80/140/220/420/700ms).

## 1. 뺀 것 (remove-animations)
| 위치 | 이유 |
|---|---|
| 숫자 카운트업(site.js) | 데이터 값을 움직이면 읽기가 늦어짐 — 기능 데이터는 정지 |
| 관계망 상시 drift(net.js 기본값) | 목적 없는 장식, 배터리·CPU 상시 소모 |
| 선 흐름 `.net.flow`(people.js, site.css) | 장식 |
| Internship 자동 넘김 타이머 | 사용자가 읽는 중에 내용이 바뀜 |
| 사례연구 막대 채우기(cases) | 수치 막대는 처음부터 정답 길이로 |
| 히어로 GUTS 노드 펄스 링 | 반복 장식, 시선 분산 |
| `.reveal` 스크롤 등장 일괄 적용 | 모든 섹션이 같은 방식으로 떠오르는 'AI 템플릿' 느낌 |

## 2. 남기거나 새로 넣은 것 (find-animation-opportunities 결과 중 채택)
| 위치 | 목적 | 값 |
|---|---|---|
| 히어로 첫 진입 | 관계망이 '무대'임을 한 번 보여 줌 | choreograph 아래 표, 세션당 1회 |
| 방문자 선택 → 안내 교체 | 바뀐 내용을 알림 | 안내 자식 요소 180ms 페이드 |
| 지식베이스 미리보기 | 펼침 위치 연결 | grid-rows 0fr→1fr, 420ms ease-out, 닫힐 때 visibility 지연 |
| 펼침 `.more`(두 갈래 카드) | 같은 패턴 재사용 | 동일 |
| Ask GUTS 말풍선 | 새 메시지 출현 | `@starting-style` opacity 0, translate 6px, 220ms |
| 버튼 누름 | 손가락 반응 | `:active` scale .97, 80ms |
| 시트·모바일 메뉴 | 공간 연결 | 서랍 곡선 |
| About 연혁 | 스크롤 위치 = 현재 연도 | ScrollTrigger(아래) |

## 3. 히어로 안무 (choreograph, WAAPI)
| ms | 요소 | 동작 |
|---|---|---|
| 0 | h1 | 14px 위로 + 페이드, 640ms |
| 90 | 영문 태그라인 | 같은 방식 |
| 160 | 소개 문단·CTA | 같은 방식 |
| 220 | "누구신가요?" | 같은 방식 |
| 260 → ~780 | 관계선 | 허브에서 가까운 순으로 그려짐, 지연 `260+520·√(i/N)` |
| 선 도착 시 | 노드·이름표 | 페이드 + scale .9→1 |
| 900 | 안내 카드 | 페이드 |

움직이지 않는 것: 헤더, 배경, 레이아웃. 같은 세션에서 다시 오면 생략(`sessionStorage guts.intro`).

## 4. 스크롤 (gsap-scrolltrigger)
- GSAP 3.15.1을 `assets/vendor/gsap/`에 그대로 둠(빌드 도구 없음).
- About 연혁: 각 행이 화면 55% 선을 지나면 그 연도로 전환(`onToggle`), 레일 `.tl-fill`은 scrub로 scaleY 0→1.
- `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` 안에서만 scrub. GSAP가 없으면 IntersectionObserver로 대체.
- cinematic-scroll-storytelling의 Lenis·핀 고정·패럴랙스는 지식베이스형 사이트에 과하다고 보고 쓰지 않음.

## 5. 관계망 엔진(net.js) 최소 수정
- 첫 렌더 전에 260틱 미리 안정화 → 화면에서 노드가 튀지 않음.
- 움직임이 멈추면(포인터·드래그 없음, 변위 < .03) 루프 정지.
- drift 기본값 false. 공개 API에 `links` 추가(안무용).

## 6. 줄임 동작
- `prefers-reduced-motion: reduce`: site.css 일괄 차단 + 히어로 안무 생략 + 연혁 scrub 생략(전환만). Playwright `reducedMotion:'reduce'`로 확인, 콘솔 오류 없음.
