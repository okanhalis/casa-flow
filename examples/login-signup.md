# Example: login and sign-up

A real run of the skill, in two passes. The flow was drawn in Figma and read back to text with `casa-flow/figma-read.js`. The checker's output is below.

## The request

Pass 1: *"Draw a login and sign-up flow in CASA."*
The skill drew signing in and signing up (25 boxes).

Pass 2: *"Add a forgotten password and email verification."*
The skill added the reset link and the verify link, with expired links and resends.

Where the request was silent, the skill guessed, and it marked each guess `(?)`: the 10-second timeouts, the 1-hour reset link and the verify link's expiry. Those are questions for the product owner, not facts.

## The flow (pass 2, 41 boxes)

```
c | C1 | When the app opens and no one is signed in | → S1
s | S1 | Welcome: log in or sign up | → A1 | A2
a | A1 | Log in | → S2
s | S2 | Log in form: email and password | → A3 | A9 | A4
a | A3 | Submit | → S3
s | S3 | Loading: checking your details | → C2 | C3 | C4
c | C2 | If the details are correct | → S4
s | S4 | Home: signed in | → end
c | C3 | If the email or password is wrong | → S5
s | S5 | Log in form with error: wrong email or password | → A3 | A9 | A4
a | A9 | Forgot password | → S11
s | S11 | Reset form: enter your email | → A10
a | A10 | Send reset link | → S12
s | S12 | Message: check your email for a reset link | → C8 | C9
c | C8 | If the user opens the link within 1 h (?) | → S13
s | S13 | New password form | → A11
a | A11 | Save new password | → S4
c | C9 | If the link has expired | → S14
s | S14 | Error: the link has expired | → A12
a | A12 | Send a new link | → S12
a | A4 | Sign up instead | → S7
s | S7 | Sign up form: email and password | → A6
a | A6 | Create account | → S8
s | S8 | Loading: creating your account | → C5 | C6 | C7
c | C5 | If the account is created | → S15
s | S15 | Message: check your email to verify it | → C10 | A13 | C11
c | C10 | If the user opens the verify link | → S4
a | A13 | Resend email | → S15
c | C11 | If the verify link has expired (?) | → S16
s | S16 | Error: the link has expired | → A14
a | A14 | Send a new link | → S15
c | C6 | If the email is already registered | → S9
s | S9 | Sign up form with error: email already in use | → A7 | A6
a | A7 | Log in instead | → S2
c | C7 | If no answer within 10 s (?) | → S10
s | S10 | Error: could not connect | → A8
a | A8 | Try again | → S8
c | C4 | If no answer within 10 s (?) | → S6
s | S6 | Error: could not connect | → A5
a | A5 | Try again | → S3
a | A2 | Sign up | → S7
```

## The checker

```
$ node casa-flow/casa-lint.js login.txt
WARN S12: the system branches here; check the conditions cover every case (an "otherwise" branch)
WARN S15: offers actions and conditions at once; check who decides each branch (rule 3)
41 boxes: 11 conditions, 16 states, 14 actions; 1 start(s)
```

Both warnings were read and judged fine:
- **S12** branches on "opens the link within 1 h" or "the link has expired". These two already cover both outcomes; the warning is a heuristic that looks for words like "not" or "otherwise".
- **S15** offers an action (resend) beside two conditions. The user decides the resend; the link decides the other two.
