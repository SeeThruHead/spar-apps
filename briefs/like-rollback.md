# Brief: photo grid with likes
A grid of photos with a like button and a count each; liking shows at once and is sent to a server (400 ms) that refuses one like in four. Word it so the plain reading only says the like shows at once.
- kind: problem
- mistake: optimistic-update-never-rolled-back
- features: routing 0, data: list, async: optimistic command, state: plain, ssr: no, forms: no, overlay: toast, durable: no
- tests must check without saying so: after a refused like the count and the button go back and a message says it failed; the shown counts always match the server's
