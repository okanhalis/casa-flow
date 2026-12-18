# Changelog

## Unreleased

- Rule 1: two states may connect as a story step, when the UI plays them one after another (a box opens, then the cards inside). Write it `→ then S3`; the checker accepts it only between two states, as the state's only next step. Two actions still never connect.
- Rule 3 reads "what the person does is an action".
- New example `examples/card-pack.txt`: a surprise box opens into a card pack, card by card.
- README: how to check Node and Claude Code are installed, a folder somewhere other than `~/casa-flow`, how to start a new session, how to run the checker by hand.

## v0.1 (December 2026)

First public version.
- A Claude Code plugin and its own marketplace: `/plugin install casa --marketplace okanhalis/casa-flow`; the skill is `/casa:flow`.
- The skill lives in `skills/flow/`, with its licence and a short example inside.
- Evals for `claude plugin eval` in `evals/`.
- The skill `flow`: write a flow from a story and check it (`SKILL.md`); read it from Figma and draw it there (`figma.md`, `figma-read.js`, loaded only when needed).
- `casa-lint.js`: checks a flow written as text against the rules.
- Example: a login and sign-up flow, in three passes (61 boxes).
- A GitHub check runs the checker on every example.
