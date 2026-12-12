# 함정 15건 — 이미 겪었다, 반복 금지

Phase 2 착수 전에 훑는다. 각 항목은 실증에서 실제로 밟았거나 밟을 뻔한 것이다.

1. **Codex adversarial-review는 대형 diff에서 hung.** 65파일 diff에서 실제 검사는 1분 30초에 끝났는데 이후 22분간 무활동으로 최종 findings를 못 냈다(23분 경과 후 취소). 1파일 diff는 완주했다. → 검증 대상 diff를 작게 쪼개고, Claude evaluator를 주 게이트로 둔다. adversarial-review는 보조.

2. **SPEC 설계 결함이 실행 결함으로 나타난다.** SPEC 예시가 파서로 읽을 수 없는 구조면 Codex가 그대로 재현해 산출물이 조용히 깨진다(원자 59% 소실 사례). → 목표 산출 형식을 파서로 검증 가능한 구조로 준다. `spec-guide.md` 규율 1.

3. **슬래시 커맨드는 모델이 직접 못 부른다.** `/codex:transfer`·`/codex:status` 등은 `disable-model-invocation: true`다. → companion.mjs를 Bash로 직접 호출한다(`commands.md`).

4. **`companion task`에 `--help`가 없다.** `task --help`를 치면 실제 Codex 스레드가 시작된다(인자를 프롬프트로 해석). → 서브커맨드 목록은 `companion --help`로 본다.

5. **`companion adversarial-review --background`가 2분 Bash timeout에 걸린다.** background인데도 기동이 느려 Bash가 2분에 끊긴다. 하지만 **job은 뜬다.** → `status --all`로 `review-...` job-id를 회수한 뒤 폴링한다. 이 명령은 `run_in_background: true`로 감싼다.

6. **git 무결성 검사가 거짓 양성을 낸다.** 대상이 git repo가 아니면 `git status --porcelain`이 빈 문자열을 반환하고 `[ -z "$(...)" ]`가 참이 돼 "unchanged"로 오판한다. → git repo가 아니면 `find <dir> -type f -newermt "<N> minutes ago"`로 최근 수정 파일을 확인한다.

7. **workspace-write 샌드박스는 worktree 커밋을 차단한다.** worktree의 git 메타데이터는 본 저장소(`<repo>/.git/worktrees/<name>/`)에 있는데 샌드박스 쓰기 허용 범위는 worktree 폴더뿐이라 `index.lock` 생성이 거부된다. Codex는 구현을 마치고 커밋만 실패한다. → SPEC에서 커밋 지시를 아예 빼고 "커밋은 검토자가 한다"로 역할을 고정한다.

8. **모델-CLI 버전 불일치가 400 에러로 나타난다.** `~/.codex/config.toml`의 model이 설치된 CLI보다 새 버전을 요구하면 API가 400을 반환하고 작업이 시작조차 안 된다. 증상만 보면 원인을 알기 어렵다. → Phase 0에서 `codex --version`을 확인하고, 400 "requires a newer version"이면 `codex update`(standalone 자체 업데이터).

9. **검토 스크립트 자체의 함정 2개.**
   - (a) `git diff --stat`은 untracked 신규 파일을 보여주지 않는다. Codex가 새 파일을 만들었으면 diff만 보고 "누락"으로 오판한다. → 검토는 `git status -s`로 전체 파일 목록부터 확인한다.
   - (b) `grep <패턴> <파일> || echo "✅ 없음"` 패턴은 **파일이 존재하지 않아도 ✅를 출력한다** (grep이 파일 부재로 실패해도 nonzero). → 파일 실존을 먼저 확인하고 grep한다.

10. **`codex exec`가 기동 직후 hung — 원격 MCP 서버가 원인일 수 있다** (2026-07-21 실증).
   세션 로그에 `task_started` 하나만 남기고 130분 무활동(도구 호출 0·토큰 0·파일 변경 0),
   프로세스는 살아 있어 완료/실패 알림이 영원히 안 온다. `~/.codex/config.toml`에 등록된
   원격 MCP 서버(url 타입)가 접속을 붙잡으면 기동이 막히는 것으로 추정 — 같은 설정으로
   직전 3회는 통과했으므로 **비결정적**이다. 1번 항목(adversarial-review hung)과는 다른
   유형이다(그쪽은 검사 후 멈춤, 이쪽은 시작 전 멈춤).
   → 대응 2개를 함께 쓴다.
   - **예방**: 태스크에 MCP가 불필요하면 `-c 'mcp_servers={}'`로 끄고 실행한다.
   - **탐지(필수)**: 위임 직후 **활동 감시기**를 함께 건다 — `~/.codex/sessions/`의 해당
     세션 로그에서 도구 호출(function_call·local_shell_call) 발생 여부를 30초 간격으로
     폴링, 8분간 0이면 STALL 판정 후 kill·재기동. "완료 알림 대기"만으로는 hung을 영원히
     못 잡는다.

11. **`codex exec`가 "Reading additional input from stdin..."에서 멈춘다 — 표준 입력이 열려 있으면 EOF까지 기다린다** (2026-08-28 실증).
   heredoc으로 SPEC을 쓴 뒤 같은 Bash 명령 안에서 `&& codex exec ...`로 이어 붙였더니 로그 39바이트에서 8분 무활동, 작업 트리 변경 0건. 별도 명령으로 띄운 직전 태스크(T1)는 같은 인자 형식으로 정상 완주했다. 10번(원격 MCP)과 증상이 같지만 원인이 다르다 — 이쪽은 stdin이 닫히지 않은 것.
   → **항상 `< /dev/null`을 붙인다**: `codex exec --sandbox workspace-write "$(cat SPEC.md)" < /dev/null > run.log 2>&1`. 로그 첫 줄이 "Reading additional input from stdin..."이고 30초 안에 다음 줄이 안 나오면 이 함정이다. 활동 감시기(10번)가 잡아 준다.

12. **config.toml의 기본 모델이 `codex exec`에서 400으로 거부된다 — Desktop·플러그인 경로에서 되는 모델이 exec에서는 안 될 수 있다** (2026-10-01 실증).
   `~/.codex/config.toml`의 `model = "gpt-6-sol"`은 Codex Desktop과 Claude Code 플러그인 경로 세션에서는 정상이었지만, `codex exec`에서는 `"The 'gpt-6-sol' model is not supported when using Codex with a ChatGPT account."`(400)로 시작조차 안 됐다. 8번(버전 불일치)과 메시지가 다르다.
   → Phase 0에서 `-m <모델>` 짧은 호출로 확인한다: `codex exec -m gpt-6-astra -c 'mcp_servers={}' --ephemeral --sandbox read-only --skip-git-repo-check "Reply with exactly: OK" < /dev/null`. 세션 로그(`~/.codex/sessions/`)에서 `"originator":"codex_exec"`인 세션의 `"model"` 값이 exec에서 통한 모델이다(2026-10-01 기준 gpt-6-astra·gpt-5.6-sol). 위임 명령에 `-m`을 명시한다.
   → 웹 검색이 필요한 리서치 위임은 `codex --search exec …`(최상위 플래그) 또는 `codex exec --enable web_search …`로 켠다. `codex exec --search`는 없다.

13. **SPEC의 입력 파일 표에 적은 파일이 실제 `_codex-inbox/`에 없었다** (2026-10-01 실증).
   질문지(brief.md)를 `docs/research/`에 쓰고 inbox에는 복사하지 않은 채 위임했다. Codex는 규율 6대로 "정본 질문지가 없어 진행 불가"를 에러 원문과 함께 보고하고 멈췄다(조용한 실패는 아니었지만 한 라운드가 통째로 날아갔다).
   → 위임 직전 결정론 점검 1줄: SPEC의 입력 파일 표에 적힌 파일명을 전부 `ls _codex-inbox/<작업>/`으로 대조한다. 하나라도 없으면 띄우지 않는다.

14. **문서 재구성 위임에서 Codex가 「아래 N가지」의 하위 항목을 상위 단계로 올린다** (2026-11-06 실증).
   「들여쓰기 2단계까지」와 「항목 하나에 정책 하나」를 함께 지키라고 했더니, 하위 항목을 다시 나누면서 깊이가 3단계가 되자 하위 항목 전체를 상위 단계로 올렸다. 7개 티켓 중 5개에서 「N가지」가 가리키는 대상이 사라졌고, 1곳(「아래 2가지 상태에서 알림을 보내지 않는다」)은 부정이 걸리는 범위가 바뀌었다. 기계 대조(링크·체크 항목·숫자)는 모두 통과해 독립 사실 대조에서만 잡혔다.
   → SPEC에 「`아래 N가지` 밑 하위 항목은 들여쓰기를 유지한다. 깊이가 넘치면 하위 항목 안의 문장을 나누지 말고 한 항목에 둔다」를 넣는다. 결정론 게이트에 「`아래 N가지` 다음 줄이 더 깊이 들여쓰였는가」 검사를 넣는다.

15. **SPEC의 일반 제약을 Codex가 기존 파일에도 적용해 무관한 코드를 옮긴다** (2026-11-26 실증).
   SPEC의 하드 제약에 「파일 하나 400줄 이하」라고만 적었더니, Codex가 새로 만드는 파일뿐 아니라 수정 허용 경로 안의 기존 파일에도 적용했다. 이번 작업과 무관한 기존 처리 코드 600여 줄을 새 파일 2개로 옮기고, 기존 테스트 파일을 나누고, README의 빈 줄 100여 개를 지웠다. 동작은 같고 테스트도 통과해서 자기 검증과 완료 조건으로는 잡히지 않았다. 검토자가 `git diff --stat`에서 삭제 600여 줄을 보고 알아챘고, 기존 파일을 원래대로 되돌린 뒤 필요한 추가분만 다시 넣었다.
   → 크기·형식·명명 같은 일반 제약에는 적용 대상을 적는다: 「이 제약은 이번에 새로 만드는 파일에만 적용한다. 기존 파일은 이 제약에 맞추려고 나누거나 옮기거나 다시 정렬하지 않는다」.
   → 하드 제약에 「기존 파일에서는 이번 목표에 필요한 줄만 바꾼다. 이동·이름 변경·서식 정리를 하지 않는다」를 넣는다.
   → 검토는 `git diff --stat`의 삭제 줄 수부터 본다. 추가가 목적인 작업에서 기존 파일의 삭제가 수십 줄을 넘으면 재배치를 의심한다.
