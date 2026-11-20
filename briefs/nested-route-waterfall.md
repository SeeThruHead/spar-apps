# Brief: team wiki
A wiki with /space/:space and /space/:space/page/:page, where the space's sidebar and the page each load from a server (300 ms). Word it so the plain reading has the page part load only after the space part has loaded.
- kind: problem
- mistake: child-fetch-parent-could-start
- features: routing 2, data: records, async: two independent loads, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: opening a page address directly shows both parts within one round trip (both appear within 150 ms of each other)
