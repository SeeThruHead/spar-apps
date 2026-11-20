# What you are given and what you must write

You are writing one small web application with Spar, a UI framework, and it is drawn on the
server first: the server sends the finished page, and the browser takes it over without drawing it
again. You have three things:

- `LLMS.md`: everything there is to know about Spar. You have no other source. Read it before
  writing, and read "On the server" and "One application, front to back" in it twice.
- `SPEC.md`: what the application must do. Tests were written from it by someone who cannot see
  your code, so the roles, accessible names and texts it names must be exactly as written.
- This file: the project you are writing into.

## The project

It is already set up. Do not change these files:

```
package.json          effect 4.1.4, spar, @spar/ui
tsconfig.json         strict, JSX pointed at Spar
src/css.d.ts          lets a .css file be imported
src/entry/build.ts    builds src/entry/client.ts for the browser
src/entry/server.ts   the server: draws every page with Server.renderToStream and serves the script
src/entry/client.ts   takes the page over in the browser with App.hydrate
```

You write everything else under `src/`, laid out the way LLMS.md says an app is laid out. The one
file that must exist is `src/app.ts`, with exactly these three exports:

```ts
export const Root = ...                          // the root component: no props, no errors left
export const layerServer = (url: string) => ...  // a Layer for drawing the page at that address on the server
export const layerClient = ...                   // a Layer for the same app in the browser
```

Both layers provide everything `Root` needs and need nothing themselves. `layerServer(url)` puts the
router at that address with `Router.Router.layerMemory(url)`; `layerClient` uses
`Router.Router.layerBrowser`. The stores the server drew from travel to the browser with the page,
so in the browser the first `ask` of a query finds its data: give every query a `staleAfter`.

## Rules

- Any address that is not the script is answered with the page drawn for that address, so routes
  work on reload.
- There is no separate backend process. Where SPEC.md describes a server, write it as a service
  under `src/server/` that answers from memory after the delay SPEC.md gives (`Effect.sleep`), and
  provide the same service in both layers. Use exactly the data and delays SPEC.md gives.
- No packages beyond the ones in `package.json`. No `fetch`; data reaches components only through
  queries and stores, as LLMS.md says.
- Plain CSS in `src/styles.css`, imported from `src/app.ts`, is enough. Looks are not tested.
  Accessibility is: every control has the role and accessible name SPEC.md gives.
- You cannot run anything. Write the code so that it typechecks and builds the first time. If the
  build fails you will be shown the errors and asked to fix them.
- When you are done, answer with one line saying so. Do not write documentation files.
