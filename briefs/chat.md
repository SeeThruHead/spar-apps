# Brief: chat room
A chat room with a message list and a composer. Messages sent go through an outbox: shown at once as Sending, then Sent when the server (500 ms) answers; Retry on a failed one (the server fails every third send). New messages from others arrive every 2 seconds from a server stream. The list keeps the newest in view unless the person scrolled up.
- kind: good
- features: routing 0, data: growing list, async: outbox and a stream, state: machine per message, ssr: no, forms: yes, overlay: no, durable: yes
- reaches: Outbox, Reactive.fromStream, Handle.scrollIntoView, Store guards
