# CASA

![A login and sign-up flow drawn in CASA: purple conditions, green states, orange actions](docs/login-flow.png)

**Draw any user flow with three kinds of box: conditions, actions and states. Or tell an AI agent the story, and it draws the flow for you.**

One moment in a product can go more ways than anyone can keep in mind at once. A sign-in can succeed, fail, time out, or hit an expired link. Each of these ways is a case, and a case nobody drew is one that users meet first.

CASA, short for Conditions, Actions, States, draws every flow with three kinds of box, so each case gets its own path. It reads a flow as communication between two sides, here a user and a system.

| Box | Is | Example |
|---|---|---|
| **Action** | What the user does. Hovering or inspecting to reveal something counts too. | "Try again" |
| **State** | What the system shows: what the user sees, reads or hears, even what they feel, such as a phone's vibration. A state offers the user's next actions, or waits while the system decides. | "Loading: checking your details" |
| **Condition** | An if-clause that starts a flow or decides which way it goes. | "If the link has expired" |

The rules (the checker cites them by number):

1. Two actions never connect directly. Two states connect only as a story step, when the UI plays them one after another (a box opens, then the cards inside); the arrow is written `→ then S3`.
2. An action leads to one next step; only conditions branch.
3. What the system decides is a condition; what the person does is an action.
4. Start with a condition about what happened: "When on home", then "If the connection drops".
5. Each state says one thing.

A flow may end, and "end" is drawn too. Waits, failures, timeouts and retries are all drawn: a wait is a state, time is a condition, a retry loops back.

A flow doesn't have to be complete at once. Draw it rough but end to end, then fill its gaps in later passes, most important first.

## Install

You need [Claude Code](https://code.claude.com) and [Node.js](https://nodejs.org) (the checker runs on Node). To see if you have them, type `claude --version` and `node --version` in a terminal; each prints a version number. The Figma connector is only needed to draw or read flows in Figma.

Commands starting with `/plugin` are typed inside a Claude Code session. Commands starting with `claude plugin` are typed in a terminal.

**From GitHub**, inside Claude Code:

```
/plugin install casa --marketplace okanhalis/casa-flow
```

Then start a new session (quit Claude Code and run `claude` again), or type `/reload-plugins` inside the session.

On older Claude Code versions, add the marketplace first:

```
/plugin marketplace add okanhalis/casa-flow
/plugin install casa@casa-flow
```

**From a downloaded folder** (a zip someone sent you, no GitHub needed): put the folder somewhere it can stay, such as `~/casa-flow`, then in a terminal:

```
claude plugin marketplace add ~/casa-flow
claude plugin install casa@casa-flow
```

If you put the folder somewhere else, such as Downloads, use its path instead of `~/casa-flow` (`~` is your home folder). Then start a new session: quit Claude Code and run `claude` again. Claude Code reads the plugin from this folder, so keep it where it is: if you move or delete it, the plugin stops loading. To update, put the new version's files in the same folder, then start a new session or run `/reload-plugins`.

You can also just open Claude Code in the folder and say "set this up so I can use it".

To update a GitHub install: `claude plugin update casa@casa-flow`. If you copied the skill by hand before, delete that copy so only one is loaded.

To use CASA you only need `skills/flow/`. The rest of the repo is for its development: `examples/`, `evals/` (tests), `.github/` (the GitHub check) and `CHANGELOG.md`.

<details><summary>Without the plugin system</summary>

```
git clone https://github.com/okanhalis/casa-flow
cp -r casa-flow/skills/flow ~/.claude/skills/casa-flow
```

Other agents that read `SKILL.md` skills can load the same folder (untested).
</details>

## Use

Ask in your own words, or type `/casa:flow`:

```
Draw a login and sign-up flow in CASA.
What can go wrong when a user pays by card? Draw it as a flow.
Add a forgotten password and email verification.
```

You get the flow as text, one box per line, checked against the rules by `casa-lint.js` (needs Node.js), and a numbered question for every guess the skill marked `(?)`. With the Figma connector, it can also draw the flow in a Figma file, or read a drawn flow back as text. For a style of your own, add a component set named `CASA/Box` (properties `Kind`, `Tag`, `Label`) to your file.

The text form:

```
c | C1 | When the app opens and no one is signed in | → S1
s | S1 | Welcome: log in | → A1
a | A1 | Log in | → S2
s | S2 | Loading: checking your details | → C2 | C3
c | C2 | If the details are correct | → S3
c | C3 | If they are not correct | → S1
s | S3 | Home: signed in | → end
```

To check a flow by hand, save it as a text file and run `node <folder>/skills/flow/casa-lint.js flow.txt`, where `<folder>` is where the repo is (such as `~/casa-flow`). It prints `OK`, or a WARN or ERROR line per problem.

See [`examples/login-signup.md`](examples/login-signup.md) for a full run in three passes: from one request to a 61-box flow (the picture above is pass 2).

## Version

**v0.1** (plugin version `0.1.0`). CASA is developed by experiment, so this version is updated over time. See [`CHANGELOG.md`](CHANGELOG.md).

Next, I want a story to go in and a flow *and* a working prototype to come out. It has been tried and is still in the making.

## Join in

If you try it, tell me how you used it in this repo's [Discussions](https://github.com/okanhalis/casa-flow/discussions), or reach out directly on [LinkedIn](https://www.linkedin.com/in/okanhalis) if you can't share it openly. If you want to improve CASA, or start something new with it, I'd like to work on it with you. Issues and pull requests that fix a rule, the checker or the docs are welcome; for a new idea, start a Discussion first.

CASA is a framework by Okan Halis, used for years with design, engineering, product and QA teams.

## Licence

[MIT](LICENSE)
