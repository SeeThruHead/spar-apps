# What you are given and what you must write

You are writing one small web application with Spar, a UI framework. You have three things:

- `LLMS.md`: everything there is to know about Spar. You have no other source. Read it before writing.
- `SPEC.md`: what the application must do. Tests were written from it by someone who cannot see your
  code, so the roles, accessible names and texts it names must be exactly as written.
- This file: the project you are writing into.

## The project

It is already set up. Do not change these files:

```
package.json        effect 4.1.4, spar, @spar/ui, @effect/platform-browser, vite
tsconfig.json       strict, JSX pointed at Spar
vite.config.ts      the Spar build check
index.html
verify.html
src/css.d.ts        lets a .css file be imported
src/entry/main.ts   mounts what you export
src/entry/verify.ts mounts the same with recording on, for the tests
```

You write everything else under `src/`, laid out the way LLMS.md says an app is laid out. The one
file that must exist is `src/app.ts`, with exactly these two exports:

```ts
export const Root = ...   // the root component: takes no props and has no errors left
export const layer = ...  // a Layer that provides everything Root needs and needs nothing itself
```

`src/entry/main.ts` does `App.mount(Root, { target, layer })`. Do not call `App.mount` yourself and
do not write a `main.ts`.

`src/app.ts` is a `.ts` file, so it cannot hold JSX. Write components in `.tsx` files and import
them into `src/app.ts`.

## Rules

- The app is served from `/`. Any path that is not a file is answered with the page, so routes work
  on reload.
- There is no backend process. Where SPEC.md describes a server, write it as a service under
  `src/server/` that answers from memory after the delay SPEC.md gives (`Effect.sleep`), and reach
  it the way LLMS.md says server data is reached. Use exactly the data and delays SPEC.md gives.
- No packages beyond the ones in `package.json`.
- Plain CSS in `src/styles.css`, imported from `src/app.ts`, is enough. Looks are not tested.
  Accessibility is: every control has the role and accessible name SPEC.md gives.
- You cannot run anything. Write the code so that it typechecks and builds the first time. If the
  build fails you will be shown the errors and asked to fix them.
- When you are done, answer with one line saying so. Do not write documentation files.
