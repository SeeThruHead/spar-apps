# What you are given and what you must write

You are writing one small web application with React 19. You have two things:

- `SPEC.md`: what the application must do. Tests were written from it by someone who cannot see your
  code, so the roles, accessible names and texts it names must be exactly as written.
- This file: the project you are writing into.

## The project

It is already set up. Do not change these files:

```
package.json        react 19, @tanstack/react-query 5, @tanstack/react-router 1, vite
tsconfig.json       strict
vite.config.ts
index.html
src/css.d.ts        lets a .css file be imported
src/main.tsx        renders what you export, inside StrictMode
```

You write everything else under `src/`. The one file that must exist is `src/App.tsx`, with this
export:

```tsx
export const App = () => ...   // the whole application, with any providers it needs
```

`src/main.tsx` renders `<App />`. Do not call `createRoot` yourself. Use TanStack Query for server
data and TanStack Router for routes where the app has them, the way you normally would.

## Rules

- The app is served from `/`. Any path that is not a file is answered with the page, so routes work
  on reload.
- There is no backend process. Where SPEC.md describes a server, write it as a module under
  `src/server/` whose functions answer from memory after the delay SPEC.md gives. Use exactly the
  data and delays SPEC.md gives.
- No packages beyond the ones in `package.json`.
- Plain CSS in `src/styles.css`, imported from `src/App.tsx`, is enough. Looks are not tested.
  Accessibility is: every control has the role and accessible name SPEC.md gives.
- You cannot run anything. Write the code so that it typechecks and builds the first time. If the
  build fails you will be shown the errors and asked to fix them.
- When you are done, answer with one line saying so. Do not write documentation files.
