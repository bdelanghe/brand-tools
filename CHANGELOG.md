# Changelog

## 0.1.0 — 2026-08-23

### Minor

- Extracted from `@bdelanghe/brand`'s `tools/`, which was published-by-declaration but never actually shipped — brand had no registry release at all, so `files` listing `tools/` was never contradicted. `coverage`, `content`, `a11y` and `meta` now ship as their own package with `bin` entries, and brand's tarball carries tokens and assets only.
- The three tools that read brand's own assets resolve the installed package through its `./package.json` export instead of assuming they sit inside brand's repo. `@bdelanghe/brand` is a peer dependency, so they check whatever version the consumer installed, and a missing one reports what to install rather than a module-loader stack trace.
