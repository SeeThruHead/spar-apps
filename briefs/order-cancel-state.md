# Brief: order tracking
An order that moves through Placed, Packed, Shipped and Delivered from server events every 2 seconds, with a Cancel order button. Word it so the plain reading only says Cancel order sends a cancel to the server.
- kind: problem
- mistake: command-in-wrong-state
- features: routing 0, data: record, async: a stream and a command, state: machine, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: once Shipped, a cancel is refused and the refusal is shown; the server never receives a cancel for a shipped order
