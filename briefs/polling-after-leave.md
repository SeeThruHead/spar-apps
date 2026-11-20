# Brief: build status page
A builds page that checks a server (200 ms) every second for the status of running builds, and an About page. Word it so the plain reading starts the checking when the builds page appears.
- kind: problem
- mistake: work-after-unmount
- features: routing 1, data: list, async: polling, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: three seconds after going to About, the server's call count shown in the page footer stops growing
