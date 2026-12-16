# Example: login and sign-up, in three passes

A flow grows in passes. This one went from a request to 61 boxes.

| Pass | Request | Result |
|---|---|---|
| 1 | *"Draw a login and sign-up flow in CASA."* | 25 boxes: signing in, signing up. Drawn in Figma |
| 2 | *"Add a forgotten password and email verification."* | 41 boxes: reset link, verify link, expired links, resends. Drawn in Figma and read back with `figma-read.js`: [`login-signup-pass2.txt`](login-signup-pass2.txt) |
| 3 | After a design review of pass 2 | 61 boxes, below. Written with the skill, text only |

**What pass 3 fixed in pass 2:**
- **A link expired on its own.** Pass 2 drew "If the link has expired" straight after "check your email", as if the error appeared without the user doing anything. In pass 3 the user opens the link (an action), the system checks it (a wait), and only then does expiry decide.
- **Sending had no wait.** "Send reset link", "Save new password" and "Resend email" went straight to success. Each now gets a wait state, a failure or timeout, and a retry (step 3 of the skill).
- **"Check your email" was a dead end.** The screen offered the user nothing to do. It now offers: open the link, send a new link, back to log in.

## The reply (pass 3)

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
c | C4 | If no answer within 10 s (?) | → S6
s | S6 | Error: could not connect | → A5
a | A5 | Try again | → S3
a | A9 | Forgot password | → S11
s | S11 | Reset form: enter your email | → A10 | A15
a | A15 | Back to log in | → S2
a | A10 | Send reset link | → S17
s | S17 | Loading: sending the reset link | → C12 | C13
c | C12 | If the link is sent | → S12
c | C13 | If sending fails or no answer within 10 s (?) | → S18
s | S18 | Error: could not send the link | → A16 | A15
a | A16 | Try again | → S17
s | S12 | Message: check your email for a reset link | → A17 | A12 | A15
a | A17 | Open the reset link | → S19
s | S19 | Loading: checking the link | → C8 | C9
c | C8 | If the link is opened within 1 h (?) | → S13
c | C9 | If the link has expired | → S14
s | S13 | New password form | → A11
a | A11 | Save new password | → S20
s | S20 | Loading: saving the new password | → C14 | C15
c | C14 | If the password is saved | → S4
c | C15 | If saving fails or no answer within 10 s (?) | → S21
s | S21 | Error: could not save the password | → A18
a | A18 | Try again | → S20
s | S14 | Error: the link has expired | → A12
a | A12 | Send a new link | → S17
a | A2 | Sign up | → S7
a | A4 | Sign up instead | → S7
s | S7 | Sign up form: email and password | → A6 | A7
a | A6 | Create account | → S8
s | S8 | Loading: creating your account | → C5 | C6 | C7
c | C5 | If the account is created | → S15
s | S15 | Message: check your email to verify it | → A20 | A13
a | A20 | Open the verify link | → S22
s | S22 | Loading: checking the link | → C10 | C11
c | C10 | If the link is valid; it signs the user in (?) | → S4
c | C11 | If the verify link has expired (?) | → S16
s | S16 | Error: the link has expired | → A14
a | A14 | Send a new link | → S23
a | A13 | Resend email | → S23
s | S23 | Loading: sending the email | → C16 | C17
c | C16 | If the email is sent | → S15
c | C17 | If sending fails or no answer within 10 s (?) | → S24
s | S24 | Error: could not send the email | → A21
a | A21 | Try again | → S23
c | C6 | If the email is already registered | → S9
s | S9 | Sign up form with error: email already in use | → A7 | A6
a | A7 | Log in instead | → S2
c | C7 | If no answer within 10 s (?) | → S10
s | S10 | Error: could not connect | → A8
a | A8 | Try again | → S8
```

61 boxes: 17 conditions, 24 states, 20 actions; 1 start(s)
- `WARN S19: the system branches here; check the conditions cover every case` Fine: "opened within 1 h" and "has expired" cover both outcomes of checking the reset link.
- `WARN S22: the system branches here; check the conditions cover every case` Fine: "is valid" and "has expired" cover both outcomes of checking the verify link.

Questions:
1. C4, C7: how long before a sign-in or sign-up request counts as no answer? (10 s is a placeholder.)
2. C13, C17: same for sending the reset and verify emails.
3. C15: same for saving the new password.
4. C8: how long is a reset link valid? (1 h is a placeholder.)
5. C11: does the verify link expire, and when?
6. C10: does opening the verify link sign the user in, or send them to log in?

## The checker

```
$ node skills/casa-flow/casa-lint.js examples/login-signup.txt
WARN S19: the system branches here; check the conditions cover every case (an "otherwise" branch)
WARN S22: the system branches here; check the conditions cover every case (an "otherwise" branch)
61 boxes: 17 conditions, 24 states, 20 actions; 1 start(s)
```
