# Changelog

## v0.1 (December 2026)

First public version.
- A Claude Code plugin and its own marketplace: `/plugin install casa --marketplace okanhalis/casa-flow`; the skill is `/casa:flow`.
- The skill lives in `skills/flow/`, with its licence and a short example inside.
- Evals for `claude plugin eval` in `evals/`.
- The skill `flow`: write a flow from a story and check it (`SKILL.md`); read it from Figma and draw it there (`figma.md`, `figma-read.js`, loaded only when needed).
- `casa-lint.js`: checks a flow written as text against the rules.
- Example: a login and sign-up flow, in three passes (61 boxes).
- A GitHub check runs the checker on every example.
