# POP! — 에이전트 지침

Claude Code와 Codex가 함께 읽는 프로젝트 지침이다. `CLAUDE.md`는 이 파일을 가리키는 한 줄(`@AGENTS.md`)이다.

## 하네스

- 하네스 원본 리포에서 배포한 생성물이 있다. 전체 목록은 `.oriens/lock.json`의 `files`에 있다. `.claude/agents/`, `.claude/skills/`, `.claude/docs/`의 배포 문서, `.oriens/notices/`, `CLAUDE.md`가 여기에 든다.
- 생성물은 손으로 고치지 않는다. 고칠 것이 있으면 하네스 원본에 요청하고, 다시 배포해서 받는다.
- 프로젝트가 직접 쓰는 것: 이 파일, `.gitignore`, `.oriens/project.json`, `production/stage.txt`, `.claude/docs/technical-preferences.md`, `.claude/settings.json`, `.claude/statusline.sh`, `.claude/rules/`, `.claude/agent-memory/`.
- `.claude/settings.json`은 프로젝트가 쓴다. 배포 도구가 다룰 수 있는 것은 그 파일의 `hooks` 키뿐이고, 지금 배포에는 그 키가 없다.
- 이 리포는 공개 리포다(`.oriens/project.json`의 `"visibility": "public"`). 그래서 배포 도구 사본, 공통 규칙, 훅, Codex용 스킬·역할 출력은 배포되지 않는다. Codex는 이 파일을 읽는다.

## 프로젝트

HTML5 모바일 웹 캐주얼 게임이다. 한 손가락 입력(드래그 + 더블탭)으로 풍선을 쪼갠다.

- 엔진: HTML5 / PixiJS 8
- 언어: TypeScript 5.x
- 빌드: Vite 5
- 테스트: Vitest(단위) + Playwright(e2e·브라우저)
- 에셋: TexturePacker(스프라이트 시트), Vite 에셋 처리, ffmpeg(오디오)
- 대상 런타임: 최신 에버그린 브라우저. 모바일 브라우저의 지원 하한은 `.claude/docs/technical-preferences.md`를 따른다.
- 배포: GitHub Pages. `main` push와 워크플로 수동 실행으로 배포한다(`.github/workflows/deploy.yml`).
- 의존성 범위는 `package.json`, 설치된 버전은 `package-lock.json`에 있다.

작업을 시작할 때 아래를 읽는다.

- `.claude/docs/technical-preferences.md`: 엔진 설정, 이름 규칙, 성능 예산, 금지 패턴, 전문 역할 라우팅
- `docs/engine-reference/html5/VERSION.md`: 엔진 API 변경과 지식 공백 경고. 위쪽 표는 참고 문서 기준 버전이고 프로젝트 버전이 아니다. 프로젝트 버전은 위의 `package.json`·`package-lock.json`을 본다.
- `.claude/docs/directory-structure.md`: 폴더 구조

PixiJS v8은 v7과 API가 크게 다르다. PixiJS 코드를 쓰거나 검토하기 전에 `docs/engine-reference/html5/breaking-changes.md`와 `docs/engine-reference/html5/deprecated-apis.md`를 확인한다.

## 협업 방식

사용자가 이끄는 협업이다. 에이전트가 혼자 끝까지 진행하지 않는다.

- 작업은 질문 → 선택지 → 결정 → 초안 → 승인 순서로 간다. 결정은 아래 「누가 정하는가」에서 그 사안을 정하는 쪽이 한다.
- 사용자가 정할 사안은 질문하고 선택지를 보인다.
- 파일을 쓰거나 고치기 전에 초안이나 요약을 보이고 "이 내용을 [파일 경로]에 써도 될까요?"라고 묻는다.
- 여러 파일에 걸친 변경은 변경 묶음 전체를 승인받는다.
- 사용자 지시 없이 커밋하지 않는다.
- 자세한 원칙과 예시: `docs/COLLABORATIVE-DESIGN-PRINCIPLE.md`

## 누가 정하는가

| 단계 | 정하는 쪽 | 예 |
|------|-----------|----|
| 팀 자율 | Director Group 11인이 안에서 정한다. 1층: creative-director · technical-director · producer. 2층: game-designer · lead-programmer · art-director · audio-director · narrative-director · qa-lead · release-manager · localization-lead | 장면 구조, UI 배치 선택지, 구현 방식, 수식 세부, 예외 처리 |
| 사용자에게 보고 | 팀이 정하고, 결정과 근거를 요약해 사용자에게 알린다 | 영역 간 충돌, 여러 GDD에 걸친 결정, 설계 검토 결과 |
| 사용자 결정 | 사용자가 정한다. 팀은 질문과 선택지를 준비한다 | 핵심 콘셉트 변경, 범위 확대·축소, 수익화 방향, 내러티브 기둥, 게임의 정체를 바꾸는 결정 |

디렉터 둘 이상이 서로 상의해서 풀 수 있는 문제는 팀이 정한다. 팀 의견이 정말 갈리거나 팀 권한을 넘을 때만 사용자 결정으로 넘긴다.

## 문서 자리

계획·결정 기록·리뷰·QA 기록·조사·인계서 같은 문서는 저장소 밖 비공개 지식베이스에 둔다. 저장소 문서는 그 문서의 위치를 적지 않는다.

코드·테스트·CI가 읽거나 코드 주석이 명세로 인용하는 문서는 종류와 관계없이 저장소에 둔다.

## 설계와 코드

- 기획을 바꿀 때는 GDD(`design/gdd/`)를 먼저 고치고, 코드는 그다음에 고친다.
- 테스트가 실패하면 GDD → 코드 → 테스트 순서로 판단한다. 코드가 GDD와 맞으면 테스트를 고치고, 맞지 않으면 코드를 고친다. 테스트를 통과시키려고 GDD와 맞는 코드를 바꾸지 않는다.
- GDD나 코드를 바꾸면 그 변경을 검증하는 테스트를 같은 커밋에서 고친다.
- 게임플레이 수치는 데이터로 둔다. 코드에 박지 않는다.
- 커밋 메시지는 Conventional Commits(`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`)로 쓴다.

## 검사

CI(`.github/workflows/ci.yml`)는 `main` push와 `main` 대상 PR에서 돈다. 환경은 Ubuntu 24.04와 Node.js 24이고, `npx playwright install --with-deps chromium`으로 Chromium과 시스템 의존성을 설치한다.

- 의존성은 메인 체크아웃에서 `npm ci`로 설치한다. 태스크 워크트리에서는 `npm ci`를 돌리지 않는다(아래 「태스크 워크트리」).
- 그다음 CI와 같은 검사를 돌린다.

```sh
npm run typecheck
npm run build
npm run test
CI=1 npm run test:e2e
```

- Windows PowerShell에서는 e2e를 `$env:CI = '1'; npm.cmd run test:e2e`로 돌린다.
- 번들 크기: `dist/`의 `.js`·`.css`·`.html` 합계가 614400 B(600KB) 이하여야 한다.
- 로컬에 e2e 브라우저가 없으면 `npx playwright install chromium`으로 설치한다.

## 작업 상태 파일

- 여러 단계로 이어지는 작업은 `production/session-state/<에이전트>-<세션 ID 또는 고유 작업명>.md`에 진행 상태를 남긴다. 이 폴더는 git이 무시한다.
- 다른 문서에 나오는 `active.md` 예시도 이 이름 규칙으로 읽는다. 여러 세션이 한 파일을 함께 쓰지 않는다.
- 컴팩션이나 재시작 뒤에는 같은 작업에서 쓴 파일을 먼저 읽고 이어 간다.
- 다른 세션의 파일을 덮어쓰거나 이어받지 않는다. 서브에이전트는 이 파일을 쓰지 않는다.

## 태스크 워크트리

공개 리포에는 하네스 도구(`.oriens/bin`)가 없다. 그래서 워크트리는 git 명령으로 만든다.

- 자리와 이름: `.claude/worktrees/<태스크ID>-<번호>-<slug>`. 브랜치 이름도 같다.
- 희소 체크아웃(cone)으로만 만든다. 대상은 하네스 폴더 넷(`.oriens .claude .codex .agents`)과 그 태스크가 고치거나 검사에 쓰는 폴더다. 루트 파일은 cone 모드가 늘 넣는다.
- 아래 만들기·링크·정리 명령은 모두 메인 체크아웃 루트에서 돌린다. `<기준 커밋>`은 태스크가 정한 기준이고, 따로 없으면 메인 체크아웃의 HEAD다.

```sh
git worktree add --no-checkout -b <이름> .claude/worktrees/<이름> <기준 커밋>
git -C .claude/worktrees/<이름> sparse-checkout set --cone -- .oriens .claude .codex .agents <태스크 폴더...>
git -C .claude/worktrees/<이름> checkout <이름>
```

- 의존성 폴더는 워크트리마다 설치하지 않는다. 링크를 만들기 전에 메인 체크아웃에 `node_modules`가 있는지 확인하고, 그 폴더로 링크한다.
  - Windows(PowerShell·cmd): `cmd /c mklink /J .claude\worktrees\<이름>\node_modules node_modules`
  - macOS·Linux: `ln -s ../../../node_modules .claude/worktrees/<이름>/node_modules`
- 링크한 워크트리에서는 `npm ci`·`npm install`을 돌리지 않는다. 링크를 따라가 메인 체크아웃의 `node_modules`를 지운다.
- 워크트리에 없는 파일은 메인 체크아웃에서 읽는다.
- 정리할 때는 링크부터 지운다(Windows는 `cmd /c rmdir .claude\worktrees\<이름>\node_modules`). 그다음 `git worktree remove .claude/worktrees/<이름>`을 하고, 병합한 브랜치를 지운다.

## push 전 검사

공개 리포에는 git 훅과 하네스 도구가 없다. push 전에 아래를 손으로 돌린다. 공개 범위를 지키는 검사는 이것뿐이다.

1. 보낼 커밋을 체크아웃한 깨끗한 작업 트리를 준비한다. `git status --porcelain`이 비어 있어야 한다.
2. 하네스 원본 리포를 `.oriens/lock.json`의 `core.commit`으로 체크아웃한다. `core/`·`oriens/`·`packs/`가 모두 있는 체크아웃이어야 하고, 그 작업 트리도 `git status --porcelain`이 비어 있어야 한다.
3. 프로젝트 루트에서 Python 3.11 이상으로 돌린다: `python -B "<oriens-core>/bin/oriens.py" check --source "<oriens-core>"`
4. 통과한 커밋만 push한다.

- `check --source`는 락 커밋의 하네스 원본과 공개 배포 근거를 다시 대조한다. 일반 `check`가 통과해도 경로와 내용 검사만 통과한 것이다.
- `check`의 내용 검사는 하네스 폴더와 `AGENTS.md`·`CLAUDE.md`만 본다. push할 커밋 하나하나의 변경과 커밋 메시지는 따로 확인한다. 비공개 지식베이스의 이름이나 경로, 로컬 절대 경로, 계정·이메일이 든 커밋은 push 전에 정리한다.

## 외부 기여

- 이 리포는 지금 외부 기여 PR을 받지 않는다.
- 외부에서 온 트리(포크의 PR 브랜치 등)에서는 `check`를 돌리지 않는다. `check`는 검사하는 트리의 프로필을 따르므로, 트리가 프로필을 바꾸면 그 트리의 코드를 실행할 수 있다. 신뢰하지 않는 트리용 검사 모드가 생기기 전까지 이 규칙을 지킨다.
- 외부 변경을 받아야 하면 내용을 검토한 뒤 이 리포의 커밋으로 다시 만든다.
