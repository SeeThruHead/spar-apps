# Brief: live poll
A poll with four options; voting sends the vote to a server (300 ms) and the results bar chart updates from a server stream every second; one vote per person, a second is refused and shown. Results show percentages that always add up to 100.
- kind: good
- features: routing 0, data: counts, async: command and a stream, state: machine (not voted, voting, voted), ssr: no, forms: no, overlay: no, durable: yes
- reaches: Reactive.fromStream, Store guards, Store.layerDurable
