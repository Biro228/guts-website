#!/usr/bin/env bash
# SessionStart 훅: 세션 인수인계(토스) 규칙을 Claude에게 주입한다.
# $1 = compact | start
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || true
mode="${1:-start}"
if [ "$mode" = "compact" ]; then
  msg='컨텍스트가 가득 차서 방금 요약(compact)되었습니다. 작업을 이어가기 전에 먼저 docs/HANDOFF.md 를 새로 쓰거나 갱신하세요(다음 세션용 토스 메시지). 담을 것: 목표, 지금까지 결정 사항, 완료한 것(마지막 커밋), 남은 일(우선순위 순), 지켜야 할 제약(보안·내용 유지 규칙), 필요한 환경/키/설정, 그리고 맨 아래에 다음 세션에 그대로 붙여넣을 시작 메시지. 그다음 현재 작업 브랜치에 커밋하고 push하고, 사용자에게 한국어로 짧게 알린 뒤 원래 작업을 이어가세요.'
else
  if [ -f docs/HANDOFF.md ]; then
    msg='이 저장소에는 이전 세션의 인수인계 문서 docs/HANDOFF.md 가 있습니다. 작업을 시작하기 전에 먼저 읽고 그 내용을 기준으로 이어가세요. 세션을 마무리할 때나 컨텍스트가 요약될 때 이 문서를 갱신하고 커밋·push합니다.'
  else
    msg='세션을 마무리할 때나 컨텍스트가 요약될 때 docs/HANDOFF.md(다음 세션용 토스 메시지)를 작성하고 커밋·push하세요.'
  fi
fi
jq -n --arg m "$msg" '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:$m}}'
