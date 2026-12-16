---
name: casa-flow
description: Turn a story or feature into a user flow in CASA (Conditions, Actions, States), check a flow against the CASA rules, or read and draw CASA flows in Figma. Use when the user asks for a user flow or screen flow, asks what can happen in a feature (failures, timeouts, edge cases), mentions CASA, or shares a Figma link to CASA boxes. Not for code control flow or BPMN unless CASA is named.
---

# CASA flow

A flow is communication between a user and a system. The system speaks in **states**, the user answers in **actions**, and **conditions** decide which way it goes.

| Kind | Code | Is |
|---|---|---|
| State | `s` | What the system shows, says, or makes the user feel: a screen, message, timer, loading, vibration |
| Action | `a` | What the user does: tap, type, open, retry, hover to reveal |
| Condition | `c` | An if-clause: where the flow starts ("When…"), what happened ("If…"), a branch the system decides, time |

A new state begins when the message or the set of actions on offer changes.

## Rules

1. Two states or two actions never connect directly.
2. A state may offer several actions. An action leads to one next step, unless conditions decide.
3. A branch the system or the circumstances decide is a condition. When the user chooses, no condition is needed.
4. A condition that sums up what happened can start a flow ("Three days without a login"). A fixed fact cannot ("If the user is new").
5. Every state has one thing to say.
6. A flow may end: `→ end`.
7. Two conditions may follow each other: "When in a match" → "If my connection drops".

A wait is a state. Time is a condition ("If no answer within 10 s"). Each outcome is a condition. A retry is an action that loops back to the wait.

## Text form

One box per line, all in one code block. No bullets or bold. No `|` inside the text. Write `end` in lower case.

```
kind | Tag | text | → Next1 | Next2
c | C1 | When the app opens and no one is signed in | → S1
s | S1 | Welcome: log in or sign up | → A1 | end
a | A1 | Log in | → S2
```

Tags are the kind letter and a number (C1, S2, A3), numbered per kind in reading order.

## Write a flow from a story

1. **Start.** Decide where it begins: a summing-up condition, or "When <screen>" followed by "If <event>". If the story doesn't say, guess and mark it `(?)`.
2. **Each state:** list what the user can do. If they can leave or ignore it, draw that too: `end` may sit beside actions or conditions.
3. **Each wait or server call:** a wait state; then conditions for success, failure, and "no answer within 10 s (?)". Failure and timeout may share one error state when the user sees the same message (rule 5); otherwise give each its own. Add a retry action where the user can retry.
4. **Close every path** with `end`, or with a loop back to an entry.
5. **First pass:** the main path and its failures. Interruptions (connection drop, app in background) and rarer cases come in later passes, unless the story names them.
6. **Never invent product facts.** Where the story is silent, write the box and mark it `(?)`.

**Check it** by piping the flow into the checker in this skill's folder (needs Node.js):

```bash
node <this skill's folder>/casa-lint.js <<'EOF'
…the flow…
EOF
```

Fix every ERROR. Read each WARN and keep it only if you can say why it is fine. The checker can't judge rule 5, or whether a start is a fixed fact (rule 4): read those yourself.

**Reply with exactly:**
1. the flow in one code block;
2. the checker's last line, then each WARN you kept, quoted, with why it is fine;
3. a numbered list of questions for the `(?)` boxes, each naming its tags; boxes that raise the same question share one.

## Figma

Only when the user asks to read a flow from Figma or draw one there: read `figma.md` in this folder.
