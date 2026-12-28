# 세션 인수인계 (HANDOFF)

> 마지막 갱신: 2026-12-27 · 브랜치 `homepage-rebuild` (2026-12-26에 `claude/nice-curie-vp4thn`에서 이름 바꿈)
> 이 문서는 세션이 끝날 때, 그리고 컨텍스트가 요약(compact)될 때 갱신합니다 (`.claude/settings.json` 훅이 알려 줌).

## 목표
부산교육대학교 GUTS(Growing Up Together in Schools) 또래관계 연구·실천 그룹 홈페이지.
- **내용은 `docs/CONTENT.md` 그대로 유지.** 디자인은 자유이고, 시안(`docs/reference/home-mockup.dc.html`) 디자인은 버렸음.
- 사이트 전체가 인터랙티브해야 하고, 이미지는 관계망을 주제로 하며 이미지도 인터랙티브.
- 피드백으로 계속 고칠 예정이라 수정하기 쉬워야 함.
- 챗봇(Ask GUTS): 브라우저 검색 답은 동작 중. AI 요약은 Cloudflare Worker를 켜면 동작(아래 "Ask GUTS 무료 챗봇" 절).
- 디자인은 설치한 스킬·플러그인으로 하고, "클로드 티"가 나지 않게.

## Ask GUTS 무료 챗봇 (2026-12-28)
- 사용자 결정: 유료 Claude API 대신 무료로. "방법 1(브라우저 검색) 만들고 방법 2(Cloudflare 무료 AI)까지 한 번에."
- 방법 1 `assets/js/ask.js`(모든 쪽에서 site.js 다음에 불림): 공개 자료(data의 강연·문헌·사례·소식·연혁·모집·협력 연구자·과목·멤버 이야기 + 9개 쪽 본문의 h2/h3 단락, `.todo` 제외)를 처음 질문할 때 색인. 한국어 bigram + BM25, 영어 화면이면 번역문도 색인. `AskGUTS.search(q, k)`.
- 방법 2 `worker/ask-guts/`(사이트 배포 대상 아님): Cloudflare Worker + Workers AI. 브라우저가 찾은 단락 최대 5개와 질문을 보내면 그 단락만 근거로 [1] 번호를 단 답을 돌려줌. API 키 없음(binding). Origin 허용 목록, 길이 제한, 사이트 안 링크만, IP별(20)·전체(300) 하루 한도(KV 선택). 모델은 `MODEL` 변수(기본 `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, 실제 계정에서 한국어 품질 확인 필요).
- `site.js` send(): 검색 → endpoint가 있으면 Worker에 물음(20초 제한) → 실패·한도 초과 시 검색 결과 3개 → 그래도 없으면 기존 routes 안내. 답 아래 "근거 자료" 링크, AI 답에는 "AI 요약 · 틀릴 수 있어요" 표시.
- **켜려면 사용자가 할 일**: Cloudflare 무료 계정에서 Worker 만들고 코드 붙여 넣기, Workers AI binding `AI`, 변수 4개 → workers.dev 주소를 `GUTS.chat.endpoint`에 넣기. 단계는 `docs/ASK-GUTS-WORKER.md`. 아직 주소를 받지 않아 endpoint는 비어 있음(=방법 1만 동작).
- 점검: Worker를 가짜 AI로 로컬에서 돌려 정상·사전요청(OPTIONS)·다른 사이트 거절·잘못된 링크·빈 질문·IP 한도·전체 한도 확인. 사이트↔가짜 Worker 연결, 서버 꺼짐 시 검색 답으로 넘어감, 영어 화면 확인. 실제 Cloudflare에서는 아직 시험하지 못함.
- 원래 계획(`docs/CLAUDE.md` §2)은 Claude API였음. 요청·응답 형식을 같게 두었으니 나중에 Worker 속 모델만 바꾸면 됨(그때 키는 Worker Secret).

## 환경: Cloudflare 플러그인 (2026-12-28)
- 사용자 요청으로 Cloudflare 공식 agent-setup을 따라 `cloudflare@cloudflare` 플러그인(스킬 + MCP 설정)을 설치함. guts-website 환경 허용 목록에 `developers.cloudflare.com` 추가.
- 환경 설정 스크립트(사용자 승인)가 새 컨테이너마다 `claude plugin marketplace add cloudflare/skills` + `claude plugin install cloudflare@cloudflare`를 실행(실패해도 세션은 시작됨).
- Cloudflare MCP 서버(`mcp.cloudflare.com`)는 허용 목록에 없어 연결 실패(ERR_PROXY_TUNNEL). 쓰려면 그 호스트 허용 + 브라우저 OAuth 필요. 스킬(`cloudflare:wrangler`, `cloudflare:workers-best-practices` 등)은 사용 가능.
- `cf` CLI는 설치하지 않음(안내서상 선택, 브라우저 로그인 필요).

## 사이트 전체 영어 전환 (2026-12-27 완료)
- 요청: "EN을 눌렀을 때는 정말 KO로 보였던 모든 사이트들이 영어로 바뀌는 거야."
- 동작: 헤더 KO | EN은 **같은 쪽**을 그 언어로 다시 엶(`?lang=en|ko`). 고른 언어는 localStorage `guts.lang`에 기억되어 다른 쪽으로 가도 유지. en.html(영문 개요)은 늘 영어이고, 거기서 KO를 누르면 홈으로 감.
- 구조(빌드 도구 없음):
  - `assets/js/i18n.js` — 모든 쪽 head 맨 앞(404는 base 스크립트 다음)에서 불림. 언어를 정하고 `<html lang>`을 맞춤. EN이면 `data/i18n-en.js`를 동기로 불러, 화면 글자·aria-label·title·placeholder·alt·meta·문서 제목을 영어로 바꾸고, 나중에 그려지는 글은 MutationObserver로 바꿈. 바꾸는 동안 `html.i18n-wait`로 잠깐 숨김(2.5초 안전장치).
  - `data/i18n-en.js` — `한국어 원문(공백 하나로 줄임) → 영어` 사전, 약 1,280개. **한국어 문구를 새로 넣거나 고치면 여기에 영어도 넣어야 함.** 사전에 없으면 숫자 패턴(`N건 표시`, `전체 N편 중 M편` 등)과 부분 일치로 바꾸고, 그래도 남은 한국어는 그대로 보임.
  - 데이터 객체(`GUTS.*`)는 번역하지 않음. 필터·비교 코드가 한국어 값을 그대로 쓰기 때문. 검색(사례·강연)은 번역문도 함께 찾음.
  - `data-no-i18n` 속성을 단 요소는 바꾸지 않음(언어 토글).
  - 영어 화면에서는 제목 옆 영문 부제(`.title-en`)를 숨김(본 제목과 겹침).
  - Ask GUTS 길잡이 규칙(`GUTS.chat.routes`)에 영어 낱말을 더함.
- 점검: 12쪽 × (팝업·챗봇·문헌 축 6개·사례 상세·방문자 선택)을 EN으로 열어 남은 한국어 0, JS 오류 0, 가로 넘침 0(1280·390), axe 통과. KO 화면은 그대로(사전을 불러오지 않음).
- 번역 원칙: 학교는 "School A", 가명 코드 유지, KISP는 "Korean school abroad". 비공개 규칙 그대로(새 정보를 더하지 않음). 멤버 이야기는 말투를 살려 옮김.
- 모바일 점검(2026-12-27): 360·390px에서 KO·EN 12쪽 모두 글자 잘림·넘침 없음. 홈 방문자 이름표가 영어로 길어져 낱말 중간에서 끊기거나 그림 밖으로 나가던 것을 고침(좁은 화면 EN 글자 13px, `fitBtns()`가 이름표를 그림 안쪽으로 당김). 관계망 이름표도 그림 가장자리 밖으로 나가지 않게 net.js `lx()`에서 안쪽으로 당김.
- 점검 스크립트 참고: mob.js가 보고하는 `SPAN.lbl "Ask" "GUTS"`는 모바일에서 일부러 숨긴 Ask GUTS 글자(화면 낭독기용)라 문제 아님. `net-growth 밖: FAIRY`는 연혁 마지막 단계 전에는 숨겨진 노드라 문제 아님.
- 남은 일: 원어민 감수(특히 멤버 이야기와 대학원 소개 문단), 남은 한국어 자동 점검 스크립트를 저장소에 둘지 결정.

## 정돈된 관계도·For Members·아이콘 추가 (2026-12-27, 40c1041 · 배포 0f6a5ab)
- 푸터의 기관 문구(부산교육대학교 교육학과)는 삭제함: `GUTS.site.footer.org`가 비어 있으면 쓰지 않음.
- 푸터의 "노션 원본 기준 날짜"도 삭제함(`footer.sourceDate`는 남아 있지만 화면에 쓰지 않음). 그 자리에 GUTS 마스코트 버튼(.guts-buddy)을 둠.
- People 관계망 아래 선 범례(hint)는 사용자 요청으로 삭제함.
- 로고 활용(2026-12-27):
  - 파비콘 `assets/logos/favicon.svg`(네이비 둥근 사각형 + 아이보리 마스코트), PNG 대체 `favicon-32.png`, 홈 화면 아이콘 `apple-touch-icon.png`(180), `icon-512.png`.
  - 링크 공유 미리보기 `assets/og.png`(1200×630). 모든 쪽 head에 og:*·twitter:card를 넣음. og:url과 og:image는 배포 주소(https://biro228.github.io/guts-homepage/) 기준의 절대 주소. 설명이 없던 쪽은 첫 lead 문단으로 description을 만듦.
  - 홈 관계망 가운데 노드는 마스코트로 바꾸고 아래에 "GUTS" 이름표를 둠. 방문자 버튼을 고르거나 올리면 그쪽을 바라봄(왼쪽이면 좌우 반전).
  - 마스코트 눈 깜빡임: play.js의 `GutsMascot`이 원본 SVG의 하위 경로 중 작은 점 두 개(눈)를 따로 떼어 그림. `GutsMascot.blink(el)`이 2.5~7초마다(가끔 두 번) 깜빡임. 하단·404 마스코트, 홈 관계망 가운데, Ask GUTS 버튼과 창 머리에 적용.
  - `404.html`: GitHub Pages가 없는 주소마다 보여 주는 쪽. 어느 경로에서 열려도 파일이 맞게 불리도록 head 첫 스크립트가 `<base>`를 /guts-homepage/(로컬은 /)로 맞춤. 큰 마스코트(.guts-buddy.lg)가 두리번거리고, 누르면 깡총.
- assets/js/play.js(모든 페이지, site.js 다음에 불러옴): 사용자와 상호작용하는 애니메이션.
  - 헤더 로고: 세션 첫 방문에 한 번 펼쳐지고(sessionStorage), 올리면 인사하듯 흔들림.
  - 하단 마스코트: 보이면 선으로 그려진 뒤 채워지고, 포인터 쪽으로 고개를 돌림. 누르면 깡총 뛰며 작은 관계망(노드·선)이 퍼짐.
  - 카드: 포인터를 따라 은은한 빛. 누를 수 있는 카드(a/button.card)는 살짝 기울기도 함.
  - [data-count] 숫자는 보일 때 세어 올라감. .ai 아이콘은 올리거나 누르면 통통 튐. .btn.primary는 포인터를 살짝 따라옴.
  - 스크롤: 위쪽 해바라기색 진행 막대, 헤더는 내릴 때 숨고 올릴 때 다시 나옴(320px 아래부터), 내용(.section-head·.card·.stat·.grid 자식 등)은 들어올 때 떠오르며 나타남(처음 화면에 보이는 것은 제외), 쪽 안 목차(.toc)는 지금 보는 부분에 aria-current, 왼쪽 아래 "맨 위로" 버튼.
  - 포인터: 네이비 영역·푸터에 포인터를 따라가는 빛, 관계망은 포인터 근처 노드에 빛(노드는 움직이지 않음).
  - 방문자: localStorage `guts.last`에 마지막으로 본 쪽을 기억했다가, 홈에 다시 오면 시간대 인사와 "이어 보기" 안내(세션당 한 번, 12초 뒤 닫힘). 고른 방문자 유형(`guts.visitor`)의 추천 링크가 가리키는 메뉴에 해바라기 점. 45초 동안 동작이 없으면 Ask GUTS 버튼이 한 번 손짓.
  - 동작 줄이기 설정이면 모두 끔.
- 헤더 버튼과 members 페이지 제목은 "For Members" (`GUTS.site.members.label`).
- net.js 새 옵션:
  - 선 `[a,b,길이,class]` (class 예: spoke, x, ring, tie).
  - 노드 이름표 위치: `lo:[dx,dy]`, `la:'start'|'end'`, `lp:'top'`.
  - mount 옵션: `anchor`(제자리 힘), `springBack`(놓으면 제자리), `kMax`(모바일 글자 확대 상한).
  - 이름표 폭 추정치는 라틴 문자 .54em, 한글 1em.
- 문헌 지도(kb.js, 2026-12-27 개편):
  - 처음 화면: 여섯 축만 보임. 노드 크기 = 문헌 수, 선 = 축 사이 litLinks 수(2개 이상이면 굵게).
  - 축을 누르면(또는 위 축 버튼) 그 축으로 확대해 들어감: 가운데 축, 둘레에 문헌, 같은 축 안의 관계는 해바라기 실선.
  - 다른 다섯 축은 위쪽 띠에 작게 있고, 이 축 문헌과 이어진 관계는 점선. 누르면 그 축으로 이동.
  - 되돌아가기는 가운데 축을 다시 누르기(또는 "전체" 버튼). 되돌아가기 버튼은 없앰.
  - 전환은 `swap()`이 맡음. 이전 그림을 복제해 그 축 자리를 중심으로 확대(들어갈 때)하거나 축소(나올 때)하며 사라지게 하고, 새 그림은 반대 방향으로 들어오게 함(WAAPI 560ms, 동작 줄이기 설정이면 전환 없음).
  - 배치는 `jit(id, 폭)`으로 이름마다 고정된 작은 흔들림을 줘서 너무 가지런하지 않게 함.
- People 관계망: 멤버 노드는 뺌. Dr. Jingu Kim과 국제 협력 연구자 13명만 둠.
  - 함께 연구한 무리끼리 모아 손으로 배치함(people.js `P`의 x,y와 이름표 위치). 오른쪽 Radboud, 아래 Caravita·Sijtsema·Rambaran, 왼쪽 Turku, 위 그 밖의 네트워크. PI에서 나가는 선은 옅게, 연구자끼리의 선(공동 연구 실선, 같은 기관 점선)은 진하게(#net-people 전용 CSS). 가운데서의 거리(3겹)는 노션 People의 Dr.Jingu Kim, GUTS Networks, Collaboration 페이지 기준.
    - 1겹: 공저·추천인 (Cillessen, Sijtsema, Caravita, Salmivalli, Garandeau)
    - 2겹: Radboud·Turku 연구 그룹 동료 (Lansu, van den Berg, Rambaran, Malamut)
    - 3겹: 그 밖의 네트워크 (Klimstra, DeLay, Mainhard, Tolmatcheff)
  - 연구자끼리의 선: 실선 = 공동 연구(공저·NLS), 점선 = 같은 기관. 표는 people.js 안의 `P`와 `E`.
  - Mainhard 소속은 노션 두 곳이 다름(Leiden / Utrecht). 최신 페이지(GUTS Networks)에 따라 Leiden으로 씀. Tolmatcheff 소속은 노션에 없어 비워 둠.
- 움직이는 아이콘 21종:
  - 추가한 11종: chat, calendar, school, lock, sun, check, bulb, globe, heart, pencil, gear.
  - 배치는 모두 28곳. 위치는 `grep data-anim *.html`로 확인.

## 관계망·팝업·움직이는 아이콘 (2026-12-27, 84c3152 · 배포 0d218b9)
- net.js:
  - 포인터를 피하던 힘을 없앰.
  - 노드끼리 밀어내는 힘에 겹침 방지(반지름 합 + 8)를 더함.
  - 노드를 끌어 옮길 수 있음 (터치 포함, `fixed` 노드는 놓은 자리에 고정, `ax` 앵커도 옮김).
- 모집 안내 팝업:
  - `[data-recruit]` 요소를 누르면 site.js가 만든 `dialog.rec-dlg`가 열림.
  - 문구는 `GUTS.recruit`(site-config.js)에 있고, 모집을 다시 열면 `open: true`로 바꾸고 문구를 고침.
  - 둔 곳: internship 히어로, #join 버튼, 홈 Internship 카드.
- 움직이는 아이콘 `assets/js/anim.js`:
  - `<span class="ai" data-anim="이름">`, 또는 JS에서 `Anim.icon(이름)`.
  - 10종: talk, book, scan, megaphone, chart, plane, sprout, link, mail, cap.
  - 보일 때만 움직이고, 동작 줄이기 설정이면 멈춘 그림으로 보임.
  - 둔 곳: kb 강연(talk)·문헌(book), cases 하는 법(scan), news 히어로(megaphone), research 발표·출판(chart), people 국제 협력(plane), about 연혁(sprout), index 두 갈래(link), internship 참여 방법(mail), guts 입학(cap), 모집 팝업(mail).
  - 함정: SVG 조각에 class를 두 번 쓰면 뒤의 class가 무시됨 → `class="ac 이름"`처럼 한 속성에 합칠 것.
- About 구조도와 People 관계망의 PI 표기는 "Dr. Jingu Kim". 본문 문장의 "김진구 교수"는 그대로 둠.

## 언어 선택 (2026-12-26, 4fb5413 · 배포 5cd1108)
- 헤더 오른쪽 KO | EN 토글. 기본 KO. EN을 누르면 en.html(영문 개요 1페이지)로, KO를 누르면 index.html로 감. 설정은 `GUTS.site.lang`.
- en.html에서는 헤더 메뉴(`labelEn`)와 접근성 라벨이 영어로 바뀜.
- 2026-12-27: 전 페이지 영문화 완료(위 "사이트 전체 영어 전환" 절).

## 링크 보강 (2026-12-26, 완료·배포 guts-homepage 70692cf, 작업 커밋 2eb30f8)
- 논문: 59편 중 50편에 `doi` 필드(Crossref로 제목 일치 확인). DOI가 있으면 "논문 보기 (DOI)"로 연결하고, Google Scholar 링크도 같이 둠. DOI가 없는 9편은 Scholar만: 책 장, 학위논문, 매뉴얼, 제목 미상 4편.
- 노션(멤버 전용): 링크 모음은 `GUTS.notion`(site-config.js)에 있음.
  - 강연 36편에 `notion` 필드(강연 라이브러리 DB의 각 페이지).
  - members.html 5곳.
  - kb 문헌·강연 머리말, cases 현황에 원본 DB 링크.
- 교육대학원 지원: 2027 모집요강의 전공명은 **학교·교육심리**(야간제). 학교 사이트에는 전공 소개 페이지가 아직 없음.
  - guts.html 입학 섹션: 모집요강 공지(gs.bnue.ac.kr/board/detail/board01/44483), 입학전형 기본계획(/content/enter01), 입학안내 게시판(/board/enter04).
  - index: "교육대학원 지원" 링크.
  - 참고: 모집요강은 학교 이름을 "부산대학교 교육대학원(現 부산교대)"으로 표기함. 사이트 본문은 아직 "부산교육대학교"임.
- Internship: "현재 모집하지 않습니다. 문의 gutsclass@gmail.com". 넣은 곳: internship 히어로(.notice), #join 섹션(메일 버튼), 홈 카드, 방문자 안내, 챗봇 경로.
- 환경 허용 호스트 추가: api.crossref.org, gs.bnue.ac.kr. Node fetch는 `NODE_USE_ENV_PROXY=1`이 필요함.
- 남은 것:
  - 푸터 이메일(site-config `footer.email`)은 비어 있음. gutsclass@gmail.com을 넣을지 사용자 확인 필요.
  - members "연구윤리·데이터 관리·저자 순서"는 아직 `.todo`.

## 지금 상태
- 11개 페이지가 모두 있음: index, about, people, guts, internship, research, cases, kb, news, members, en.
- 7단계 리디자인 계획을 모두 마쳤음. 기록은 `docs/redesign/01~07*.md`와 `DESIGN.md`에 있음.
- 마지막 작업 커밋: d3d62c4 (아이콘·로고 그림). 그 앞 c2c98c2 (지식 베이스·사례연구 내용), 52d7b0d (library.js 데이터).
- 배포: guts-homepage `0f6a5ab`, 실서버 반영을 확인했음.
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
0. Ask GUTS Worker 주소 받기 → `GUTS.chat.endpoint`에 넣고 실제 답 품질 확인(모델 조정). 그 밖에는 사용자 피드백 기다리는 중(영어 번역 감수 포함) (내용 채우기와 아이콘 작업은 배포까지 끝났음). 알려진 작은 문제:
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
