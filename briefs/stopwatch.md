# Brief: stopwatch with laps
A stopwatch with Start, Stop, Lap and Reset, showing elapsed time to the hundredth of a second and a list of laps with each lap's time and the fastest and slowest marked. Keyboard: Space starts and stops, L takes a lap.
- kind: good
- features: routing 0, data: list, async: a clock, state: machine (idle, running, stopped), ssr: no, forms: no, overlay: no, durable: no
- reaches: Events.onDocument, Clock-driven Reactive.fromStream, Store guards
