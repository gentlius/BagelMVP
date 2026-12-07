---
name: tech-debt
description: "Track, categorize, and prioritize technical debt across the codebase. Scans for debt indicators, maintains a debt register, and recommends repayment scheduling."
argument-hint: "[scan|add|prioritize|report]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, AskUserQuestion
model: sonnet
effort: medium
---

## Phase 1: Parse Subcommand

Determine the mode from the argument:

- `scan` — Scan the codebase for tech debt indicators
- `add` — Add a new tech debt entry manually
- `prioritize` — Re-prioritize recorded debt
- `report` — Generate a summary report of current debt status

If no subcommand is provided, output usage and stop. Verdict: **FAIL** — missing required subcommand.

Resolve the tech debt register (the `Tech Debt Register` path in `.claude/docs/technical-preferences.md`; `docs/tech-debt-register.md` if that file or line is absent or still a placeholder). Treat a value beginning with `[TO BE CONFIGURED]` as a placeholder. Show the resolved path in write approval prompts.

---

## Phase 2A: Scan Mode

Search the codebase for debt indicators:

- `TODO` comments (count and categorize)
- `FIXME` comments (these are bugs disguised as debt)
- `HACK` comments (workarounds that need proper solutions)
- `@deprecated` markers
- Duplicated code blocks (similar patterns in multiple files)
- Files over 500 lines (potential god objects)
- Functions over 50 lines (potential complexity)

Categorize each finding:

- **Architecture Debt**: Wrong abstractions, missing patterns, coupling issues
- **Code Quality Debt**: Duplication, complexity, naming, missing types
- **Test Debt**: Missing tests, flaky tests, untested edge cases
- **Documentation Debt**: Missing docs, outdated docs, undocumented APIs
- **Dependency Debt**: Outdated packages, deprecated APIs, version conflicts
- **Performance Debt**: Known slow paths, unoptimized queries, memory issues

Present the findings to the user.

Ask "May I write these findings to the tech debt register (`<resolved path>`)?"

If yes, append new rows using Debt Register Format and set `Source` to `tech-debt`. Verdict: **COMPLETE** — scan findings saved.

If no, stop here. Verdict: **BLOCKED** — user declined write.

---

## Phase 2B: Add Mode

Ask the user for the description, affected files, and impact if left unfixed (plain text prompts).

Then use `AskUserQuestion` to collect the **category**:
- Prompt: "What category does this tech debt belong to?"
- Options:
  - `[A] Architecture Debt — wrong abstractions, missing patterns, coupling issues`
  - `[B] Code Quality Debt — duplication, complexity, naming, missing types`
  - `[C] Test Debt — missing tests, flaky tests, untested edge cases`
  - `[D] Documentation Debt — missing/outdated docs, undocumented APIs`
  - `[E] Dependency Debt — outdated packages, deprecated APIs, version conflicts`
  - `[F] Performance Debt — known slow paths, memory issues, unoptimized queries`

Then use `AskUserQuestion` to collect the **estimated fix effort**:
- Prompt: "What is the estimated effort to fix this item?"
- Options:
  - `[A] S — Small (under 1 day)`
  - `[B] M — Medium (1–3 days)`
  - `[C] L — Large (3–7 days)`
  - `[D] XL — Extra Large (over 1 week)`

Present the complete new entry to the user.

Ask "May I append this entry to the tech debt register (`<resolved path>`)?"

If yes, append a row using Debt Register Format and set `Source` to `tech-debt`. Verdict: **COMPLETE** — entry saved.

If no, stop here. Verdict: **BLOCKED** — user declined write.

---

## Phase 2C: Prioritize Mode

Read the tech debt register, including both legacy formats described below.

Treat missing values in legacy bullets and blank values in legacy table rows as `TBD`. Use any values the user provides and leave unknown values as `TBD`.

Score items with known `Effort` and `Impact` using `(impact_if_unfixed × frequency_of_encounter) / fix_effort`. Sort the scored items by priority score and recommend which to include in the next sprint. Leave `Priority` as `TBD` for each item with `TBD` in `Effort` or `Impact` and show it in a separate **Unscored** group.

Present the re-prioritized register and ask the user for the missing `Effort` and `Impact` values. Apply any values supplied and update the proposed priorities before asking for write approval.

Choose the approval prompt based on the entries found.

- With legacy entries, ask "May I save these priorities to the tech debt register (`<resolved path>`) and migrate the legacy entries into the new table?"
- With current entries only, ask "May I save these priorities to the tech debt register (`<resolved path>`)?"

If yes, write the reprioritized entries in a single table using Debt Register Format. Keep existing IDs and assign each migrated bullet the next ID after the highest ID across both table formats and any IDs already assigned during migration. For legacy table rows, fill the missing `Source` with `TBD`. For legacy bullets, take `Added` from the date and `Source` from the tracked path. Keep the story title and deviation together in `Description`. Keep known values and apply the format defaults to missing fields. Verdict: **COMPLETE** — register re-prioritized and saved.

If no, stop here. Verdict: **BLOCKED** — user declined write.

---

## Phase 2D: Report Mode

Read the tech debt register, including both legacy formats described below. Include all entries in the summary statistics:

- Total items by category
- Total estimated fix effort from known `Effort` values, with a separate count of entries whose effort is `TBD` (including blank legacy effort values)
- Items added vs resolved since last report
- Trending direction (growing / stable / shrinking)

Flag any items that have been in the register for more than 3 sprints.

Output the report to the user. This mode is read-only — no files are written. Verdict: **COMPLETE** — debt report generated.

---

## Phase 3: Next Steps

- Run `/sprint-plan` to schedule high-priority debt items into the next sprint.
- Run `/tech-debt report` at the start of each sprint to track debt trends over time.

### Debt Register Format

Use one current-format table. Use the heading `# Tech Debt Register` when initializing the register or rewriting it in `prioritize`.

```markdown
| ID | Category | Description | Files | Effort | Impact | Priority | Added | Sprint | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
```

- Use the next ID after the highest `TD-<number>` anywhere in the register, including the legacy table. Pad to at least three digits and start at `TD-001` if there are no IDs.
- Use `YYYY-MM-DD` for `Added` and default `Sprint` to `Backlog`.
- Use the path of the evidence that produced the entry as `Source`. For `scan` and `add`, use `tech-debt`.
- Use `TBD` for unknown values. Escape pipes inside cells as `\|`.
- If the file is absent, empty, or contains only whitespace, write the heading `# Tech Debt Register`, a blank line, the table header, and the separator, then add the new rows.
- If the current table header is present, insert the new rows immediately after that table’s last row, before any following content. If the table has no data rows, insert them immediately after the separator.
- If a nonblank file has no current table header, add one blank line at the end, then write the current table header, separator, and new rows.
- Preserve legacy entries as written when adding rows.

### Legacy Formats

Read the nine-column table without `Source`, including under the old heading `## Technical Debt Register`.

```markdown
| ID | Category | Description | Files | Effort | Impact | Priority | Added | Sprint |
```

Also read the bullets written by older versions of `/story-done`.

```markdown
- **<date>** (<story title>): <deviation> — tracked from <path>
```

Include both legacy formats alongside current rows in `report` and `prioritize`.

### Rules
- Tech debt is not inherently bad — it is a tool. The register tracks conscious decisions.
- Every debt entry must explain WHY it was accepted (deadline, prototype, missing info)
- "Scan" should run at least once per sprint to catch new debt
- Items older than 3 sprints without action should either be fixed or consciously accepted with a documented reason
