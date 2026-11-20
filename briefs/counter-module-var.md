# Brief: click counter with history
A few counters with plus and minus buttons and a history of the last 20 changes. Word it so the plain reading keeps a running total in a variable outside the framework.
- kind: problem
- mistake: updates-outside-the-log
- features: routing 0, data: numbers, async: none, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: the total shown always equals the sum of the counters, including after Reset all
