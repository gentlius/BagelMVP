# Setup Requirements

The oriens tool and core agent hook scripts use Python 3.11+ and its standard library.

## Required

| Tool | Purpose | Install |
| ---- | ---- | ---- |
| **Git** | Version control, branch management | [git-scm.com](https://git-scm.com/) |
| **Python 3.11+** | Oriens commands, core agent hook scripts, and Git checks | [python.org](https://www.python.org/) |
| **Claude Code** | AI agent CLI when using the Claude adapter | `npm install -g @anthropic-ai/claude-code` |

## Shell Tools

- The Claude adapter uses Bash to launch Python hook commands. On Windows, use
  Git Bash from Git for Windows.
- `/cross-verify` uses Bash and Awk. Project-owned shell hook examples also use Bash.
- The hook-input schema examples describe optional `jq` parsing for custom hooks.

## Git Hooks 설치 (비공개 배포)

비공개 배포를 마친 뒤 프로젝트 루트에서 Git 훅을 설치한다.

```sh
python -B .oriens/bin/oriens.py hooks install
```

`pre-commit`은 `check --staged`, `pre-push`는 `check`와 같은 모드로 검사한다.
CI에서 `python -B .oriens/bin/oriens.py check --ci`를 실행한다. 각 모드에서 팩 검사도 함께 호출된다.

> 새 클론에서도 Git 훅을 설치한다. 하네스 러너가 있는 체크아웃에서 훅이 Python 3.11 이상을 찾지 못하면 커밋 또는 푸시가 실패한다.

## Checks in Public Deployments

공개 배포에서는 코어 훅과 프로젝트 러너를 배포 대상에서 제외하고, 공개 범위 검사를 통과한 로컬 훅 등록만 남긴다.
공개 프로젝트의 루트에서 oriens-core 체크아웃의 러너로 `python -B <oriens-core>/bin/oriens.py check`를 실행한다.

## Verifying Your Setup

Run these commands to check prerequisites:

```sh
git --version
python --version       # 3.11 or later
bash --version         # For the Claude adapter or Bash-based workflows
```

## Recommended IDE

Claude Code works with any editor, but the template is optimized for:
- **VS Code** with the Claude Code extension
- **Cursor** (Claude Code compatible)
- Terminal-based Claude Code CLI
