# Path-Specific Rules

The pack publishes its working rules in the game-studio rule index at
`.oriens/rules/game-studio/README.md`. Projects that use path-specific rules
provide their own files in `.claude/rules/` and map them to their actual layout.
This table describes responsibilities a project can use for its own rules.

| Responsibility | Topics |
| ---- | ---- |
| Gameplay code | Data-driven values, delta time, no UI references |
| Engine code | Zero allocations in hot paths, thread safety, API stability |
| AI code | Performance budgets, debuggability, data-driven parameters |
| Network code | Server authority, versioned messages, security |
| UI code | Keep game state ownership outside UI, localization readiness, accessibility |
| Design documents | Eight required sections, formula format, edge cases |
| Narrative | Lore consistency, character voice, canon levels |
| Data files | JSON validity, naming conventions, schema rules |
| Tests | Test naming, coverage requirements, fixture patterns |
| Prototypes | Prototype standards, README, documented hypothesis |
| Shaders | Naming conventions, performance targets, cross-platform rules |
