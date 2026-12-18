---
name: flow
description: Turns a story or feature into a checked CASA user flow (Conditions, Actions, States). Use for user flows, CASA, a Figma link to CASA boxes, or "what can go wrong" in a feature (failures, timeouts, edge cases). Not for code control flow or BPMN.
allowed-tools: Bash(node "${CLAUDE_SKILL_DIR}/casa-lint.js" *)
---

# CASA flow

A flow is a conversation. The system speaks in **states** (`s`: what it shows, says or makes the user feel). The user answers in **actions** (`a`: what they do). **Conditions** (`c`: if-clauses) start the flow and decide where it goes.

## Rules

1. Two actions never connect directly. Two states connect only as a story step, when the UI plays them one after another (a box opens, then the cards inside): write `→ then S3`, as its only next step.
2. An action leads to one next step; only conditions branch.
3. What the system decides is a condition; what the person does is an action.
4. Start with a condition about what happened: "When on home", then "If the connection drops".
5. Each state says one thing.

Every wait is the same pattern: a wait state, then conditions for success, failure and "no answer within 10 s", and a retry action back to the wait where the user can retry.

## Text form

One box per line, in one code block, no `|` inside the text:

```
kind | Tag | text | → Next1 | Next2
c | C1 | When the app opens and no one is signed in | → S1
s | S1 | Welcome: log in | → A1 | end
a | A1 | Log in | → S2
```

## Write a flow

1. Pick the start. If the story doesn't say, guess.
2. For each state, list what the user can do (actions), what the system may detect (conditions), and leaving (`end`).
3. Close every path with `end` or a loop back.
4. First pass: the main path and its failures. Rarer cases come later.
5. Never invent product facts; mark every guess `(?)`.
6. When adding to an earlier flow, keep its tags and number new boxes after them.

Then run the checker as it is (don't read its source) and fix every ERROR:

```bash
node "${CLAUDE_SKILL_DIR}/casa-lint.js" <<'EOF'
…flow…
EOF
```

**Reply** with the flow in one code block, then numbered questions for the `(?)` boxes, naming their tags. Mention a WARN only if you keep it, in one line: why it is fine.

If unsure of the reply's shape, read `${CLAUDE_SKILL_DIR}/example.md`. For a Figma link, or to draw in Figma, read `${CLAUDE_SKILL_DIR}/figma.md` first.
