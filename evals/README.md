# Evals

Three cases for `claude plugin eval` (Claude Code). They use API credits.

```
claude plugin eval . --allow-tools Bash --max-cost-usd 3
```

- `story-to-flow`: the skill fires; the reply has a flow in a code block and the checker's summary line.
- `asks-about-guesses`: guessed boxes are marked `(?)` and asked about.
- `not-code-flow`: a code question does not get a CASA flow.
