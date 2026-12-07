# Technical Preferences

<!-- Template for the project-owned .claude/docs/technical-preferences.md. /setup-engine copies this template there and fills the copy. -->
<!-- All agents reference this file for project-specific standards and conventions. -->

## Engine & Language

- **Source Directories**: [TO BE CONFIGURED] — /setup-engine suggests the engine default

- **Engine**: [TO BE CONFIGURED — run /setup-engine]
- **Language**: [TO BE CONFIGURED]
- **Rendering**: [TO BE CONFIGURED]
- **Physics**: [TO BE CONFIGURED]

## Input & Platform

<!-- Written by /setup-engine. Read by /ux-design, /ux-review, /test-setup, /team-ui, and /dev-story -->
<!-- to scope interaction specs, test helpers, and implementation to the correct input methods. -->

- **Target Platforms**: [TO BE CONFIGURED — e.g., PC, Console, Mobile, Web]
- **Input Methods**: [TO BE CONFIGURED — e.g., Keyboard/Mouse, Gamepad, Touch, Mixed]
- **Primary Input**: [TO BE CONFIGURED — the dominant input for this game]
- **Gamepad Support**: [TO BE CONFIGURED — Full / Partial / None]
- **Touch Support**: [TO BE CONFIGURED — Full / Partial / None]
- **Platform Notes**: [TO BE CONFIGURED — any platform-specific UX constraints]

## Typography

- **Studio-Recommended Typeface**: Pretendard — https://github.com/orioncactus/pretendard
  - **License**: SIL Open Font License 1.1 — 게임 빌드에 임베드·재배포 자유(폰트 파일 단독
    판매만 금지). 스튜디오 기본 추천으로 안전.
  - **Coverage**: 한글 + 영문 + 일본어 — KR/EN/JP 출시에 적합.
  - **Status**: **추천 기본값이며 강제 아님.** 타이포그래피 최종 권한은 프로젝트 Art Bible에
    있으며, 장르·브랜드에 맞는 다른 서체로 override 가능.
  - **Version**: 채택 시점에 GitHub Releases 최신 stable을 pin한다. **버전을 이 문서에
    하드코딩하지 말 것**(stale 유발).
  - **Install (채택 시, 엔진별)**:
    - HTML5: `npm i pretendard` → `@font-face`/CSS import로 self-host(런타임 CDN 금지).
      한글은 dynamic-subset 빌드로 용량 절감.
    - Godot: variable `.ttf` import → Theme 기본 폰트로 지정.
    - Unity: TMP Font Asset 생성(한글은 dynamic SDF atlas).
    - Unreal: 폰트 import → 기본 Slate/UMG typography에 지정.

## Naming Conventions

- **Classes**: [TO BE CONFIGURED]
- **Variables**: [TO BE CONFIGURED]
- **Signals/Events**: [TO BE CONFIGURED]
- **Files**: [TO BE CONFIGURED]
- **Scenes/Prefabs**: [TO BE CONFIGURED]
- **Constants**: [TO BE CONFIGURED]

## Performance Budgets

- **Target Framerate**: [TO BE CONFIGURED]
- **Frame Budget**: [TO BE CONFIGURED]
- **Draw Calls**: [TO BE CONFIGURED]
- **Memory Ceiling**: [TO BE CONFIGURED]

## Testing

- **Framework**: [TO BE CONFIGURED]
- **Minimum Coverage**: [TO BE CONFIGURED]
- **Required Tests**: [TO BE CONFIGURED]

## Forbidden Patterns

<!-- Add patterns that should never appear in this project's codebase -->
- [None configured yet — add as architectural decisions are made]

## Allowed Libraries / Addons

<!-- Add approved third-party dependencies here -->
- [None configured yet — add as dependencies are approved]

<!-- Read by /tech-debt, /story-done, and /cross-verify. -->
## Project Paths

- **Tech Debt Register**: docs/tech-debt-register.md

## Architecture Decisions Log

<!-- Optional quick reference to ADR files. The ADR files in docs/architecture/ are the index. -->

## Engine Specialists

<!-- Written by /setup-engine when engine is configured. -->
<!-- Read by /code-review, /architecture-decision, /architecture-review, and team skills -->
<!-- to know which specialist to spawn for engine-specific validation. -->

- **Primary**: [TO BE CONFIGURED — run /setup-engine]
- **Language/Code Specialist**: [TO BE CONFIGURED]
- **Shader Specialist**: [TO BE CONFIGURED]
- **UI Specialist**: [TO BE CONFIGURED]
- **Additional Specialists**: [TO BE CONFIGURED]
- **Routing Notes**: [TO BE CONFIGURED]

### File Extension Routing

<!-- Skills use this table to select the right specialist per file type. -->
<!-- If a row says [TO BE CONFIGURED], fall back to Primary for that file type. -->

| File Extension / Type | Specialist to Spawn |
|-----------------------|---------------------|
| Game code (primary language) | [TO BE CONFIGURED] |
| Shader / material files | [TO BE CONFIGURED] |
| UI / screen files | [TO BE CONFIGURED] |
| Scene / prefab / level files | [TO BE CONFIGURED] |
| Native extension / plugin files | [TO BE CONFIGURED] |
| General architecture review | Primary |
