---
name: casa-flow
description: Write, check, read and draw user flows in CASA (Conditions, Actions, States), a framework for drawing a user flow with three kinds of box. Use when the user tells a story or describes a feature and wants its flow, asks to check a flow against the CASA rules, shares a Figma link to a flow drawn with CASA boxes, or asks to draw a CASA flow in Figma.
---

# CASA flow

CASA draws a user flow as communication between two sides. Here they are a user and a system: the system speaks in **states**, the user answers in **actions**, and **conditions** sit between turns. Conditions are the circumstances, and every place where the system decides, waits, fails or times out.

## The elements

| Kind | Code | Is | Examples |
|---|---|---|---|
| State | `s` | What the system shows or says: a screen, pop-up, message, badge, notification, timer, loading. Also what the user hears or feels, such as a vibration | "Pop-up: connection problem, trying to connect", "Timer: technical loss in 30 s" |
| Action | `a` | What the user does: tap, type, drag, open, retry. Hovering or inspecting to reveal something counts too | "Try again", "Claim reward" |
| Condition | `c` | An if-clause: where the flow starts, what happened, a gate, a branch the system decides, time | "When in a match", "If my connection drops", "If not solved within 30 s" |

**A new state** begins when the message or the set of actions on offer changes.

## The rules

1. **Two states or two actions never connect directly.** The other side or a condition stands between them.
2. **A state may offer several actions. An action leads to one next step, unless conditions decide.**
3. **A branch the system or the circumstances decide is drawn as a condition.** It is never hidden inside an action or a state. When the user chooses, no condition is needed.
4. **A condition that sums up what happened can start a flow. A fixed fact only gates one.** "Three days without a login" can start a flow. "If the user is new" cannot.
5. **Every state has one thing to say.**
6. **A flow may break off.** "End" is a valid outcome and is drawn.
7. **Two conditions may follow each other.** The first says where the flow starts, the next what happened there: "When in a match" → "If my connection drops".

**Hard cases are drawable:**
- Time is a condition ("within 30 seconds").
- A wait is a state ("trying to connect").
- Each outcome is a condition: success, failure, timeout.
- Retry is an action that loops back to the waiting state.
- A path that returns to its entry condition ("connected" → "When on the home screen") is closed: it is back to normal use.

## Text form

One box per line:

```
kind | Tag | text | → T1 | T2
```

- **kind:** `c`, `s` or `a`.
- **Tag:** the kind letter plus a number (C1, S2, A3), counted per kind.
- **→:** lists the next boxes. `→ end` closes a path.

```
c | C1 | When in a match | → C2 | C5
c | C2 | If my connection drops | → S1
s | S1 | Timer: connection lost, reconnecting. Technical loss in a countdown | → C3 | C4
c | C3 | If it reconnects | → S2
c | C4 | If it does not reconnect | → S3
s | S2 | Back in the match | → end
s | S3 | End of match: technical loss | → end
c | C5 | If the opponent's connection drops | → S4
s | S4 | Timer: waiting for the opponent. Technical win in a countdown | → C6 | C7
c | C6 | If they reconnect | → S5
c | C7 | If they do not reconnect | → S6
s | S5 | Back in the match | → end
s | S6 | End of match: technical win | → end
```

## Jobs

### 1. Write a flow from a story

The user tells a story ("I forgot my password and want a new one") or describes a feature. Give back the flow in text form.

1. **Find the starts.** Ask: on which screen, or after what event, does this begin? Write the start as a summing-up condition, or as a screen condition followed by an event condition (rule 7).
2. **For every state, list what the user can do.** These are actions. If the user can ignore the state, say what happens: a time condition, or `end`. A state may list `end` beside its actions (`→ A1 | end`).
3. **For every place the system decides, waits or calls a server,** draw:
   - a wait state;
   - outcome conditions: success, failure, and a timeout "within N seconds";
   - a retry action that loops back to the wait, where the user can retry. Where only the system can act (a restaurant that must accept an order), draw the timeout's outcome instead.
4. **For every interruption that matters, draw its own start** (in a later pass, unless the story names it; see step 7). Examples: a connection drop, a second user, the app going to the background. Use mirrored flows when two people are affected.
5. **Close every path** with `end`, or with a loop back to an entry condition.
6. **Keep text short:** a state is what is shown, an action a verb, a condition an "if". Do not invent product facts. Where the story is silent, write the box and mark it `(?)`. After the flow, list the `(?)` boxes as questions for the user in your reply.
7. **Start rough, end to end.** A first pass may cover only the main path and its failures. Fill the gaps in later passes, most important first, when the user asks.
8. **Check it** with job 2 before handing it over.

### 2. Check a flow against the rules

Run the checker on the text form (needs Node.js), with the path to this skill's folder:

```bash
node ~/.claude/skills/casa-flow/casa-lint.js flow.txt
```

The order of the lines does not matter to the checker.

It finds:
- **Errors:** S→S or A→A (rule 1); an action that branches to something other than conditions (rule 2); missing or dangling tags; a box with no next step.
- **Warnings:** a flow starting on a state or action (rule 4); unreachable boxes; loops with no way out; a system branch with no "otherwise" (a heuristic: it looks for negations in English and Turkish).

It cannot check rule 5 (one thing to say), or whether a start condition is a fixed fact (rule 4). Read those yourself and report them as judgement, not as errors.

### 3. Read a flow from Figma (read-only)

Needs the Figma MCP connector. CASA flows in Figma are drawn with a box component (the CASA style file's `CASA/Box`, or a set of your own) whose variant property gives the kind: State, Action or Condition. Arrows are connectors, or vectors named `Arrow C1-C2`. The flow reads left to right: start conditions in the left column, branches stacked.

1. **Parse the URL.** It has the form `figma.com/design/<fileKey>/…?node-id=1-2`; the node is `1:2`.
2. **Get an overview.** Call `get_metadata` and `get_screenshot` on the node.
3. **Load the Figma guidance** your Figma connector asks for before `use_figma` (the `figma-use` skill).
4. **Extract the flow.** Run this read-only `use_figma` script, setting `FRAME_ID`:

```js
const FRAME_ID = '1:2';
const root = await figma.getNodeByIdAsync(FRAME_ID);
if (!root) return { error: `no node ${FRAME_ID}` };
const KIND = { Condition: 'c', State: 's', Action: 'a' };
const boxes = root.findAll(n => n.type === 'INSTANCE' && /(casa|flow)\/box/i.test(n.name + ' ' + (n.mainComponent?.parent?.name || '')));
const info = boxes.map(b => {
  const p = Object.fromEntries(Object.entries(b.componentProperties || {}).map(([k, v]) => [k.split('#')[0], v.value]));
  const texts = b.findAll(n => n.type === 'TEXT').map(t => t.characters.trim());
  const type = Object.values(p).find(v => KIND[v]) || texts.find(t => KIND[t]);
  const r = b.absoluteBoundingBox;
  return { id: b.id, kind: KIND[type] || '?', label: texts.filter(t => t !== type && !/^[CSA]\d+$/.test(t)).join(' ').replace(/\s+/g, ' '), x: r.x, y: r.y };
});
let edges = root.findAll(n => n.type === 'CONNECTOR').map(c => [c.connectorStart.endpointNodeId, c.connectorEnd.endpointNodeId]).filter(([a, b]) => a && b);
// vector arrows drawn by job 4 carry the tags in their names: "Arrow C1-C2"
const tagOf = Object.fromEntries(boxes.map(b => [b.findOne(n => n.type === 'TEXT' && /^[CSA]\d+$/.test(n.characters.trim()))?.characters.trim(), b.id]));
root.findAll(n => n.type === 'VECTOR' && /^Arrow \w+-\w+$/.test(n.name)).forEach(v => { const [a, b] = v.name.slice(6).split('-'); if (tagOf[a] && (tagOf[b] || /^end$/i.test(b))) edges.push([tagOf[a], tagOf[b] || 'end']); });
// order: walk from boxes nobody points to (top first), then from the leftmost box not yet reached
const inc = new Set(edges.map(e => e[1])), order = [], seen = new Set();
const visit = id => { if (seen.has(id)) return; seen.add(id); order.push(id); edges.filter(e => e[0] === id).forEach(e => visit(e[1])); };
info.filter(n => !inc.has(n.id)).sort((a, b) => a.y - b.y || a.x - b.x).forEach(n => visit(n.id));
info.sort((a, b) => a.x - b.x || a.y - b.y).forEach(n => visit(n.id));
const byId = Object.fromEntries(info.map(n => [n.id, n])), count = { c: 0, s: 0, a: 0, '?': 0 }, tag = {};
// keep the file's own tags (a text like "C1" in the box); number the rest per kind
const own = Object.fromEntries(Object.entries(tagOf).filter(([t, id]) => t !== 'undefined' && byId[id]).map(([t, id]) => [id, t]));
const used = new Set(Object.values(own));
for (const id of order) if (byId[id]) { if (own[id]) { tag[id] = own[id]; continue; } let t; do t = byId[id].kind.toUpperCase() + (++count[byId[id].kind]); while (used.has(t)); tag[id] = t; used.add(t); }
const lines = order.filter(id => byId[id]).map(id => { const n = byId[id];
  const to = edges.filter(e => e[0] === id).map(e => e[1] === 'end' ? 'end' : tag[e[1]] || `?${e[1]}`);
  return `${n.kind} | ${tag[id]} | ${n.label} | ${to.length ? '→ ' + to.join(' | ') : '→ end'}`; });
return { boxes: info.length, edges: edges.length, unknownKinds: info.filter(n => n.kind === '?').length, lines };
```

5. **Check what it missed.**
   - If the file uses other box names, `unknownKinds > 0`. Read the screenshot and set the kinds by hand.
   - If boxes have no arrows, take the order from the screenshot.
6. **Report.** Give the lines grouped by start, then run job 2 on them.

### 4. Draw a flow in Figma (write)

Needs the Figma MCP connector. Writing to the user's files changes them: **ask the user first.** Then work on a new page, a duplicate or a new file, never on their original frames.

1. **Write the text form first** (job 1) and check it (job 2).
2. **Load the Figma guidance** your Figma connector asks for before `use_figma`. For a new file, ask which team or plan to use.
3. **Pick the style.**
   - **With the CASA style file:** duplicate it to your drafts and draw in the copy. Use instances of its `CASA/Box` component set: set `Kind` to State, Action or Condition, `Tag` to the box's tag, `Label` to its text. Load the box's fonts first. To make your own style, change the component in your copy.
   - **Without it:** build each box as an auto-layout frame, `figma.createAutoLayout('VERTICAL')`, fixed width, height hugging the text: a coloured header row (the kind and the tag) and a label row (text `FILL` + `textAutoResize = 'HEIGHT'`). Default colours: Condition `#9b45c4` (dashed stroke), State `#1f9d60`, Action `#d9772b`; body tinted.
4. **Lay it out.** Left to right, one column per step, branches stacked; start conditions in the left column. "End" pills go under or beside the last box, not in an extra column.
5. **Draw the arrows as vectors.** `figma.createConnector` does not exist in design files. What works: `figma.createVector()` + `setVectorNetworkAsync` with elbow points, inner vertices with a corner radius, and the arrow head as `strokeCap: 'ARROW_LINES'` **on the last vertex inside the vector network**. Setting the vector's own `strokeCap` after `setVectorNetworkAsync` removes the arrow heads. Use one shared attach height per row so straight arrows stay straight. Name each vector `Arrow C1-C2` (source and target tags), so job 3 can read the flow back.
6. **Verify.** Return the node ids and look at `get_screenshot` of the frame before handing it over.
