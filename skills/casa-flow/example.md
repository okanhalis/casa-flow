# Example: story in, reply out

**Story:** "A user logs in with email and password."

**Reply:**

```
c | C1 | When the app opens and no one is signed in (?) | → S1
s | S1 | Log in form: email and password | → A1 | end
a | A1 | Submit | → S2
s | S2 | Loading: checking your details | → C2 | C3 | C4
c | C2 | If the details are correct | → S3
c | C3 | If the details are not correct | → S4
c | C4 | If no answer within 10 s (?) | → S5
s | S3 | Home: signed in | → end
s | S4 | Log in form with error: wrong email or password | → A1 | end
s | S5 | Error: could not connect | → A2 | end
a | A2 | Try again | → S2
```

11 boxes: 4 conditions, 5 states, 2 actions; 1 start(s)

Questions:
1. C1: Does the flow start when the app opens, or from a "Log in" button?
2. C4: How long before the request counts as no answer?
