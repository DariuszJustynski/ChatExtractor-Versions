# Contributing

## Repository Structure

This repository stores historical versions of Chat Extractor as self-contained folders:

```
Wersja 1/   -> v1.0.0
Wersja 2/   -> v2 (package.json says 1.0.0, but architecture differs)
Wersja 3/   -> v3.0.0
Wersja 4/   -> v4.0.0
```

Each version folder contains its own `package.json`, source code, and configuration.

## Adding a New Version (e.g., Wersja 5)

1. Create folder `Wersja 5/` at repository root.
2. Place the complete, self-contained project inside it.
3. Add version-specific docs inside the folder:
   - `Wersja 5/README.md`
   - `Wersja 5/docs/RUN.md`
   - `Wersja 5/docs/FEATURES.md`
   - `Wersja 5/docs/LIMITATIONS.md`
4. Update the following root-level docs:
   - `README.md` — add row to versions table
   - `CHANGELOG.md` — add new version entry at top
   - `docs/VERSIONS.md` — add version summary
   - `docs/ARCHITECTURE.md` — describe architectural changes
   - `docs/KNOWN_ISSUES.md` — list new issues
   - `docs/TESTING.md` — add smoke tests

## Commit Rules

- Use [Conventional Commits](https://www.conventionalcommits.org/) format.
- One logical commit per version audit/update.
- Prefix: `docs(vN):` for version-specific changes, `chore(repo):` for infrastructure.

Examples:
```
docs(v5): audit + docs for Wersja 5
chore(repo): update .gitignore for new output dirs
fix(v4): correct model name in engine-planner
```

## Documentation Standards

- Be explicit and technical. No marketing language.
- Every claim about features/behavior must be backed by evidence (file name, line number, or code reference).
- Keep per-version docs consistent in structure across all versions.
- Use English for all documentation files.

## Code Changes

- Do NOT modify source code in version folders unless fixing a critical bug that prevents the version from running.
- Any code fix must be minimal, explicitly justified, and isolated in its own commit.
- Document any code fix in CHANGELOG.md and the version's LIMITATIONS.md.
