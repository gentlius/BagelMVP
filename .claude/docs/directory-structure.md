# Directory Structure

Project instructions live in `AGENTS.md`. The root Claude import file contains one line, `@AGENTS.md`.

This tree illustrates document locations. Game code uses the project's source directories (Source directories in `.oriens/rules/game-studio/README.md`; if that file is absent, use the paths the user gave and the project's settings, and confirm the location with the user only when the scope is still undetermined). The source directories may sit next to scenes or span multiple roots.

```text
/
├── AGENTS.md                    # Project instructions
├── .claude/                     # Agent definitions, skills, and docs
├── <project-source-directory>/ # Game source (one or more locations)
├── assets/                      # Game assets (art, audio, vfx, shaders, data)
├── design/                      # Game design documents (gdd, narrative, levels, balance)
├── docs/                        # Technical documentation (architecture, api, postmortems)
│   └── engine-reference/        # Curated engine API snapshots (version-pinned)
├── tests/                       # Test suites (unit, integration, performance, playtest)
├── tools/                       # Build and pipeline tools (ci, build, asset-pipeline)
├── prototypes/                  # Throwaway prototypes (isolated from production code)
└── production/                  # Production management (sprints, milestones, releases)
    ├── session-state/           # Per-session state (<agent>-<session>.md, gitignored)
    └── session-logs/            # Session audit trail (gitignored)
```
