---
name: casa-flow
description: Turn a story or feature into a user flow in CASA (Conditions, Actions, States) and check it. Use when the user asks for a user flow, asks what can happen in a feature (failures, timeouts, edge cases), mentions CASA, or shares a Figma link to CASA boxes. Not for code control flow or BPMN.
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/casa-lint.js *)
---

# CASA flow

A flow is a conversation. The system speaks in **states** (`s`: what it shows, says, or makes the user feel). The user answers in **actions** (`a`: what they do). **Conditions** (`c`: if-clauses) start the flow and decide where it goes.

## Rules

1. Two states or two actions never connect directly.
2. An action leads to one next step, unless conditions decide.
3. What the system decides is a condition; what the user chooses is not.
4. A flow starts with a condition about what happened, not a fixed fact.
5. Every state has one thing to say.
6. A flow may `end`.
7. Two conditions may follow each other: "When on home" → "If the connection drops".

A wait is a state; time is a condition; a retry is an action looping back to the wait.

## Text form

One box per line, in one code block, no `|` inside the text. One `→`, then the next boxes:

```
kind | Tag | text | → Next1 | Next2
c | C1 | When the app opens and no one is signed in | → S1
s | S1 | Welcome: log in | → A1 | end
a | A1 | Log in | → S2
```

## Write a flow

1. Pick the start. If the story doesn't say, guess.
2. For each state, list what the user can do, including leaving (`end`).
3. For each wait or server call: a wait state, then success, failure and "no answer within 10 s". Add a retry where the user can retry.
4. Close every path with `end` or a loop back.
5. First pass: the main path and its failures. Rarer cases come later.
6. Never invent product facts. Mark every guess `(?)`.

Check it, then fix every ERROR. Run the checker as it is; don't read its source:

```bash
node ${CLAUDE_SKILL_DIR}/casa-lint.js <<'EOF'
…flow…
EOF
```

Reply with: the flow in one code block; the checker's last line, plus each kept WARN quoted with why it is fine; numbered questions for the `(?)` boxes, naming their tags.

For a full reply, see `${CLAUDE_SKILL_DIR}/example.md`. For Figma, read `${CLAUDE_SKILL_DIR}/figma.md`.
