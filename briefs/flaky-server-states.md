# Brief: weather for three cities
Weather for three cities from a server (300 ms) that fails one call in three with an error. Word it so the plain reading only describes what is shown when the data arrives.
- kind: problem
- mistake: missing-loading-and-error-states
- features: routing 0, data: records, async: queries that fail, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: a city whose call is in flight shows a loading status, a failed one shows an error with Try again, and Try again recovers it
