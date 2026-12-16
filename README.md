# CASA

**Draw any user flow with three kinds of box: conditions, actions and states. Or tell an AI agent the story, and it draws the flow for you.**

One moment in a product can go more ways than anyone can keep in mind at once. A sign-in can succeed, fail, time out, or hit an expired link. Each of these ways is a case, and a case nobody drew is one that users meet first.

CASA, short for Conditions, Actions, States, draws every flow with three kinds of box, so each case gets its own path. It reads a flow as communication between two sides, here a user and a system.

| Box | Is | Example |
|---|---|---|
| **Action** | What the user does. Hovering or inspecting to reveal something counts too. | "Try again" |
| **State** | What the system shows: what the user sees, reads or hears, even what they feel, such as a phone's vibration. A state offers the user's next actions, or waits while the system decides. | "Loading: checking your details" |
| **Condition** | An if-clause that starts a flow or decides which way it goes. | "If the link has expired" |

The rules (the checker cites them by number):

1. Two states or two actions never connect directly.
2. A state may offer several actions. An action leads to one next step, unless conditions decide.
3. A branch the system or the circumstances decide is a condition, one path per outcome. When the user chooses, no condition is needed.
4. A condition that sums up what happened can start a flow ("Three days without a login"). A fixed fact cannot ("If the user is new").
5. Every state has one thing to say.
6. A flow may end, and "end" is drawn too.
7. Two conditions may follow each other: "When" says where the flow starts, "If" what happened there.

Waits, failures, timeouts and retries are all drawn: a wait is a state, time is a condition, a retry loops back.

A flow doesn't have to be complete at once. Draw it rough but end to end, then fill its gaps in later passes, most important first.

## Try it

The `casa-flow` folder is a skill: instructions an AI agent follows. It is made with Claude and tested with Claude Code.

1. **Install it.** In Claude Code, copy the `casa-flow` folder into `~/.claude/skills/`. Other agents that read `SKILL.md` skills can load the same folder (untested).
2. **Tell it a story.** For example: *"Draw a login and sign-up flow in CASA."*
3. **Get the flow back** as text, one box per line, checked against the rules by `casa-lint.js` (needs Node.js), with a question for every guess it marked `(?)`.
4. **Grow it.** *"Add a forgotten password and email verification."*
5. **Draw it in Figma** (optional, needs the Figma connector). The skill draws the boxes and arrows in a new page or file, and can read a drawn flow back as text. For a style of your own, add a component set named `CASA/Box` (properties `Kind`, `Tag`, `Label`) to your file, and the skill uses it.

See [`examples/login-signup.md`](examples/login-signup.md) for a full run in three passes: from one request to a 61-box flow, with the checker's output and the questions the skill asked back.

The text form looks like this:

```
c | C1 | When the app opens and no one is signed in | → S1
s | S1 | Welcome: log in | → A1
a | A1 | Log in | → S2
s | S2 | Loading: checking your details | → C2 | C3
c | C2 | If the details are correct | → S3
c | C3 | If they are not correct | → S1
s | S3 | Home: signed in | → end
```

## Version

**v0.1.** CASA is developed by experiment, so this version is updated over time. See [`CHANGELOG.md`](CHANGELOG.md).

Next, I want a story to go in and a flow *and* a working prototype to come out. It has been tried and is still in the making.

## Join in

If you try it, tell me how you used it in this repo's [Discussions](https://github.com/okanhalis/casa-flow/discussions), or reach out directly on [LinkedIn](https://www.linkedin.com/in/okanhalis) if you can't share it openly. If you want to improve CASA, or start something new with it, I'd like to work on it with you.

CASA is a framework by Okan Halis, used for years with design, engineering, product and QA teams.

## Licence

[MIT](LICENSE)
