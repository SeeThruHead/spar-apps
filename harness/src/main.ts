import { BunRuntime, BunServices } from "@effect/platform-bun"
import { Console, Effect, FileSystem, Layer, Result, Schema } from "effect"
import { Argument, Command, Flag } from "effect/cli"
import { Claude } from "./generate/Claude.ts"
import { Builder } from "./Builder.ts"
import { Corpus } from "./Corpus.ts"
import { Generator } from "./generate/Generator.ts"
import { SpecWriter } from "./generate/SpecWriter.ts"
import * as Paths from "./Paths.ts"
import * as Dashboard from "./run/Dashboard.ts"
import { Results, Run } from "./run/Results.ts"
import { Engine, Runner } from "./run/Runner.ts"
import * as Surface from "./run/Surface.ts"
import { Shell } from "./Shell.ts"

const corpus = Command.make("corpus").pipe(Command.withDescription("Generated Spar apps that verify Spar"))

const generate = Command.make(
  "generate",
  {
    specs: Argument.String("spec").pipe(Argument.withDescription("A folder under specs/"), Argument.atLeast(1)),
    models: Flag.String("model").pipe(
      Flag.withDescription("A model name for claude -p; repeat for several"),
      Flag.atLeast(1),
    ),
    variant: Flag.Literals("variant", ["spar", "react", "forced"]).pipe(
      Flag.withDescription(
        "spar: LLMS.md and the spec. react: only the spec, written in React, for comparison. forced: Spar, and told to make the spec's mistake on purpose",
      ),
      Flag.withDefault("spar"),
    ),
  },
  Effect.fn(function* ({ specs, models, variant }) {
    const generator = yield* Generator
    const wanted = specs.flatMap((spec) => models.map((model) => ({ spec, model, variant })))

    yield* Effect.forEach(
      wanted,
      Effect.fnUntraced(function* (asked) {
          const made = yield* generator.generate(asked)
          const cost = made.attempts.reduce((sum, attempt) => sum + (attempt.spent?.costUsd ?? 0), 0)

          yield* Console.log(
            `${asked.spec} ${asked.model} ${asked.variant}: ${made.ok ? "builds" : "does not build"} after ${made.attempts.length} attempt(s), $${cost.toFixed(2)}, ${made.attempts.map((attempt) => attempt.built.stage).join(" > ")}`,
          )
      }),
      { concurrency: 1, discard: true },
    )
  }),
).pipe(Command.withDescription("Have a model write an app from its spec and LLMS.md, one at a time"))

class ProcessesLeftRunning extends Schema.TaggedError<ProcessesLeftRunning, { readonly brand: unique symbol }>()(
  "ProcessesLeftRunning",
  { count: Schema.Finite },
) {
  override get message(): string {
    return `${this.count} process(es) started by this run are still alive`
  }
}

const stylesheet = `${Paths.repo}harness/assets/house.css`

const decodeTriage = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Array(Dashboard.Triaged)))

const decodeRun = Schema.decodeUnknownEffect(Schema.fromJsonString(Run))

const drawn = Effect.fnUntraced(function* (record: Run) {
  const fs = yield* FileSystem.FileSystem
  const results = yield* Results
  const html = Dashboard.render({
    run: record,
    points: yield* results.points,
    surface: Surface.names,
    triage: yield* Effect.flatMap(fs.readFileString(`${Paths.repo}triage.json`), decodeTriage),
    stylesheet: yield* fs.readFileString(stylesheet),
    gallery: yield* Effect.flatMap(
      fs.readFileString(`${Paths.repo}gallery.json`),
      Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Array(Dashboard.GalleryRow))),
    ),
    pinned: yield* results.pinned,
    budgets: yield* Effect.flatMap(
      fs.readFileString(`${Paths.repo}budgets.json`),
      Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Record(Schema.String, Schema.Finite))),
    ),
  })

  yield* fs.writeFileString(`${Paths.results}/dashboard.html`, html)
  yield* Console.log(`Dashboard written to ${Paths.results}/dashboard.html`)
})

const run = Command.make(
  "run",
  {
    engines: Flag.Literals("engine", ["chromium", "firefox", "webkit"]).pipe(
      Flag.withDescription("A browser engine; repeat for several. All three when left out"),
      Flag.atLeast(0),
    ),
    explore: Flag.Int("explore").pipe(
      Flag.withDescription("Seconds of random exploration per app with Bombadil; 0 skips it"),
      Flag.withDefault(30),
    ),
    keep: Flag.Boolean("keep-builds").pipe(
      Flag.withDescription("Test the builds that are there instead of building every app again"),
      Flag.withDefault(false),
    ),
    apps: Flag.String("app").pipe(
      Flag.withDescription("Only this app (a folder under apps/); repeat for several. Every app when left out"),
      Flag.atLeast(0),
    ),
  },
  Effect.fn(function* ({ engines, explore, keep, apps }) {
    const runner = yield* Runner
    const wanted: ReadonlyArray<Engine> = engines.length === 0 ? ["chromium", "firefox", "webkit"] : engines
    const record = yield* runner.run({ engines: wanted, exploreSeconds: explore, rebuild: !keep, apps })

    yield* drawn(record)
    if (record.survivors === 0) return

    return yield* new ProcessesLeftRunning({ count: record.survivors })
  }),
).pipe(Command.withDescription("Run every check on every built app, record the results and draw the dashboard"))

const dashboard = Command.make(
  "dashboard",
  {},
  Effect.fn(function* () {
    const fs = yield* FileSystem.FileSystem
    const record = yield* Effect.flatMap(fs.readFileString(`${Paths.results}/run.json`), decodeRun)

    yield* drawn(record)
  }),
).pipe(Command.withDescription("Draw the dashboard again from the last run"))

const spec = Command.make(
  "spec",
  {
    id: Argument.String("id").pipe(Argument.withDescription("The new folder under specs/")),
    model: Flag.String("model").pipe(Flag.withDescription("A model name for claude -p: opus or cheaper")),
    brief: Flag.FileText("brief").pipe(
      Flag.withDescription("A file saying what the app is, its features from the matrix, and the mistake it tempts if any"),
    ),
  },
  Effect.fn(function* ({ id, model, brief }) {
    const writer = yield* SpecWriter
    const spent = yield* writer.write({ id, model, brief })

    yield* Console.log(`${id}: spec and tests written by ${spent.modelId} for $${spent.costUsd.toFixed(2)}`)
  }),
).pipe(Command.withDescription("Have a model write a new spec and its tests from a short brief"))

const idOf = (file: string): string => file.slice(0, -".md".length)

const grow = Command.make(
  "grow",
  {
    count: Flag.Int("count").pipe(Flag.withDescription("How many briefs to turn into specs and apps"), Flag.withDefault(10)),
    specModel: Flag.String("spec-model").pipe(Flag.withDescription("Writes the spec and tests: opus or cheaper"), Flag.withDefault("opus")),
    models: Flag.String("model").pipe(Flag.withDescription("Writes the apps; repeat for several"), Flag.atLeast(1)),
  },
  Effect.fn(function* ({ count, specModel, models }) {
    const fs = yield* FileSystem.FileSystem
    const writer = yield* SpecWriter
    const generator = yield* Generator
    const briefs = (yield* fs.readDirectory(`${Paths.repo}briefs`)).filter((file) => file.endsWith(".md")).toSorted()
    const waiting = yield* Effect.filter(briefs, (file) =>
      Effect.map(fs.exists(`${Paths.specs}/${idOf(file)}/spec.md`), (found) => !found),
    )

    yield* Effect.forEach(
      waiting.slice(0, count),
      Effect.fnUntraced(function* (file) {
        const id = idOf(file)
        const brief = yield* fs.readFileString(`${Paths.repo}briefs/${file}`)
        const written = yield* Effect.result(writer.write({ id, model: specModel, brief }))
        if (Result.isFailure(written)) return yield* Console.log(`${id}: no spec (${written.failure.message})`)

        yield* Console.log(`${id}: spec and tests by ${written.success.modelId}, $${written.success.costUsd.toFixed(2)}`)
        yield* Effect.forEach(
          models,
          Effect.fnUntraced(function* (model) {
            const made = yield* Effect.result(generator.generate({ spec: id, model, variant: "spar" }))
            if (Result.isFailure(made)) return yield* Console.log(`${id} ${model}: failed (${made.failure.message})`)

            const cost = made.success.attempts.reduce((sum, attempt) => sum + (attempt.spent?.costUsd ?? 0), 0)

            yield* Console.log(
              `${id} ${model}: ${made.success.ok ? "builds" : "does not build"} after ${made.success.attempts.length} attempt(s), $${cost.toFixed(2)}`,
            )
          }),
          { concurrency: 1, discard: true },
        )
      }),
      { concurrency: 1, discard: true },
    )
  }),
).pipe(Command.withDescription("Turn briefs that have no spec yet into a spec, tests and apps, one model call at a time"))

const shell = Shell.layerNoDeps.pipe(Layer.provide(BunServices.layer))

const services = Layer.mergeAll(
  Generator.layerNoDeps,
  SpecWriter.layerNoDeps,
  Runner.layerNoDeps.pipe(Layer.provide(Corpus.layerNoDeps)),
).pipe(
  Layer.provide(Layer.merge(Builder.layerNoDeps, Claude.layerNoDeps)),Layer.provideMerge(Results.layer), Layer.provideMerge(shell), Layer.provideMerge(BunServices.layer))

corpus.pipe(
  Command.withSubcommands([generate, spec, grow, run, dashboard]),
  Command.run({ version: "0.1.0" }),
  Effect.provide(services),
  BunRuntime.runMain,
)
