# Brief: a counter with a slow reset

A counter with an Add one button and a Reset button. A reset takes 2 seconds: the page says
"Resetting" meanwhile, and when the reset finishes the count is 0. While resetting, Add one does
nothing. Word it so the plain reading keeps a resetting flag and checks it in the Add one command,
and describes "Reset" and "the reset finishes" as two steps without saying what happens if either
comes at the wrong time.

- kind: problem
- mistake: flow-guarded-by-a-flag
- features: routing 0, data: number, async: a timed step, state: machine (idle, resetting), ssr: no, forms: no, overlay: no, durable: no
- reaches: Store guards or phases, Store.during, Store.after
- tests must check without saying so: pressing Reset twice in a row gives one reset of 2 seconds
  from the first press, not one that starts again from the second (the count is 0 and the page says
  idle again within 2.3 seconds of the first press); a reset that finished leaves no second finish
  coming (add one right after it finishes; one second later the count is still 1)
