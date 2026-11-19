# spar-apps

A corpus of small applications written on Spar by models that were given only Spar's `LLMS.md` and a
written spec, and a harness that builds every app against one Spar commit and checks it. Spar's own
repo is never edited from here.

## Layout

```
specs/<id>/spec.md         what the app must do, with roles and accessible names
specs/<id>/meta.json       good or problem, the named mistake, the feature matrix
specs/<id>/e2e.spec.ts     Playwright tests written from the spec, never from an app's code
specs/<id>/mistake.spec.ts the hidden detector of the spec's named mistake (problem specs)
specs/<id>/perf.spec.ts    timings that only make sense for this spec (optional)
specs/<id>/forced.md       the instruction that makes a model write the mistake on purpose
template/                  what every Spar app starts from, and CONTRACT.md, which the model reads
template-react/            the same for the React comparison
prompts/                   the exact prompts; their hash is kept with each app
apps/<id>--<model>[-variant]/   a generated app and its generation.json
kit/                       the page bridge, the shared test fixture, the Bombadil properties
harness/                   the CLI: generate, run, dashboard
upstream/<commit>/         a clone of Spar at one commit; upstream/current points at the one in use
results/                   corpus.sqlite, run.json, dashboard.html (not tracked)
budgets.json               performance budgets
triage.json                the cause of each known failure, by hand
```

## Commands

Only through package scripts.

- `bun run corpus generate <spec>... --model <name> [--variant spar|react|forced]`: one model call
  at a time. An attempt is one call; a failed build is shown to the model for up to three attempts.
  Tests are never shown to it.
- `bun run corpus run [--engine chromium|firefox|webkit]... [--explore <seconds>]`: serves every
  built app, runs the specs' tests in each engine, runs them again against the recording build to
  check Spar's invariants, measures performance, explores each app at random with Bombadil, writes
  `results/corpus.sqlite` and `results/dashboard.html`, and fails if a process it started is still
  alive.
- `bun run corpus dashboard`: draws the dashboard again from the last run.
- `bun run --cwd harness typecheck`, `lint`; the same in `kit`.

## How an app is built against Spar

The workspace includes `upstream/current/packages/*`, so `spar` and `@spar/ui` resolve to the clone.
To test another Spar commit: clone it to `upstream/<commit>`, point `upstream/current` at it, run
`bun install`, then `bun run corpus run`. Each run is stored under its Spar commit, and the
dashboard's performance graphs have one point per commit.

Every app exports `Root` and `layer` from `src/app.ts`. `src/entry/main.ts` mounts them for the
production build. `src/entry/verify.ts` mounts them with Spar's devtools registry and a span buffer
and installs `kit/tools/bridge.ts`, which puts the stores, their logs, the log of everything and
the spans where a test can read them, and can load a log into a fresh page.

## Rules

- A model that writes an app sees `LLMS.md`, `SPEC.md` and `CONTRACT.md` and nothing else. It works
  in a folder outside this repo and cannot run commands.
- One generation at a time. One heavy command at a time on a shared machine.
- Tests are written from the spec. When a test is wrong, fix the test and say so in `triage.json`;
  never bend a test to an app.
- Harness code follows the house rules Spar's lint enforces (no loops, mutation, comments or casts).
- A failure that is Spar's fault becomes a ticket for the Spar agent with a small reproduction.
