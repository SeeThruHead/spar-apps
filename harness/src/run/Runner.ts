import { Context, Duration, Effect, FileSystem, Layer, Option, Schema } from "effect"
import { Builder } from "../Builder.ts"
import type { Built } from "../Builder.ts"
import { Corpus } from "../Corpus.ts"
import * as Json from "../Json.ts"
import type { Entry } from "../Corpus.ts"
import * as Paths from "../Paths.ts"
import { Shell } from "../Shell.ts"
import { appResult } from "./Assemble.ts"
import { Report, outcomesOf } from "./Report.ts"
import type { Outcome } from "./Report.ts"
import { Results } from "./Results.ts"
import type { Check, Measure, Run } from "./Results.ts"
import * as Serve from "./Serve.ts"
import { standingOf } from "./Standing.ts"
import * as Surface from "./Surface.ts"

export class RunnerError extends Schema.TaggedError<RunnerError, { readonly brand: unique symbol }>()("RunnerError", {
  message: Schema.String,
  cause: Schema.Defect(),
}) {}

export const Engine = Schema.Literals(["chromium", "firefox", "webkit"])

export type Engine = typeof Engine.Type

const decodeReport = Schema.decodeUnknownEffect(Schema.fromJsonString(Report))

const Perf = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Finite))

const projectsOf = (engine: Engine): ReadonlyArray<string> =>
  engine === "chromium"
    ? ["--project=*:chromium", "--project=*:verify", "--project=*:perf", "--project=*:ssr"]
    : [`--project=*:${engine}`]

const commandOf = (engine: Engine): { readonly command: string; readonly args: ReadonlyArray<string> } =>
  engine === "webkit"
    ? {
        command: "bun",
        args: [`${Paths.upstream}/current/packages/browsers/scripts/in.ts`, "bun", "run", "e2e", ...projectsOf(engine)],
      }
    : { command: "bun", args: ["run", "e2e", ...projectsOf(engine)] }

export const properties = [
  "focusIsNeverLostToARemovedElement",
  "whatWasTypedIsNotLostByWaiting",
  "everyChangeOnScreenIsInTheLog",
  "aRefusedCommandIsVisible",
  "everyLoggedMomentHasItsSpan",
  "everySpanJoinsItsTrace",
  "noConsoleErrors",
  "noUncaughtExceptions",
  "noUnhandledPromiseRejections",
]

const violationOf = (output: string, property: string): string => {
  const start = output.indexOf(`${property} was violated:`)
  if (start === -1) return ""

  return output.slice(start, start + 1400).split(/\n\n\n|\n[A-Za-z]+ was violated:/)[0] ?? ""
}

const propertyChecks = (output: string, exitCode: number): ReadonlyArray<Check> => {
  const finished = /Test finished|finding \d+ violation|No violations/i.test(output)

  return properties.map((property) => {
    const violation = violationOf(output, property)

    return {
      name: `property: ${property}`,
      engine: "chromium",
      status: violation !== "" ? "fail" : finished || exitCode === 0 ? "pass" : "skip",
      detail: Json.text({ findings: violation === "" ? [] : [violation] }),
    }
  })
}

const Budgets = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Finite))

const budgetChecks = (
  measures: ReadonlyArray<Measure>,
  budgets: Readonly<Record<string, number>>,
): ReadonlyArray<Check> =>
  measures.flatMap((measure) => {
    const budget = budgets[measure.metric]
    if (budget === undefined) return []

    return [
      {
        name: `within budget: ${measure.metric}`,
        engine: "chromium",
        status: measure.value <= budget ? "pass" : "fail",
        detail: Json.text({ failed: measure.value <= budget ? [] : [`${Math.round(measure.value)} against a budget of ${budget}`] }),
      },
    ]
  })

const againstThisSpar = (built: Built | undefined): ReadonlyArray<Check> => {
  if (built === undefined) return []

  return [
    {
      name: "builds against this Spar commit",
      engine: "",
      status: built.ok ? "pass" : "fail",
      detail: Json.text({ failed: built.ok ? [] : [`${built.stage}: ${built.codes.join(" ")}`], findings: built.ok ? [] : [built.output.slice(0, 1500)] }),
    },
  ]
}

const unitOf = (metric: string): string => {
  if (metric.endsWith("Ms")) return "ms"
  if (metric.toLowerCase().includes("bytes")) return "bytes"

  return "count"
}

const startupOf = (app: string, outcomes: ReadonlyArray<Outcome>): ReadonlyArray<Measure> =>
  outcomes
    .filter((outcome) => outcome.app === app && outcome.engine === "perf")
    .flatMap((outcome) => Option.toArray(Schema.decodeOption(Perf)(outcome.perf)))
    .flatMap((perf) => Object.entries(perf).map(([metric, value]) => ({ metric, value, unit: unitOf(metric) })))

export class Runner extends Context.Service<
  Runner,
  {
    run(asked: {
      readonly engines: ReadonlyArray<Engine>
      readonly exploreSeconds: number
      readonly rebuild: boolean
      readonly apps: ReadonlyArray<string>
    }): Effect.Effect<Run, RunnerError>
  }
>()("corpus/run/Runner") {
  static readonly layerNoDeps = Layer.effect(
    Runner,
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const shell = yield* Shell
      const corpus = yield* Corpus
      const results = yield* Results
      const builder = yield* Builder

      const inEngine = Effect.fnUntraced(function* (engine: Engine, targetsFile: string) {
        const reportFile = `${Paths.results}/e2e-${engine}.json`

        yield* fs.remove(reportFile, { force: true })

        const ran = yield* shell.run({
          ...commandOf(engine),
          cwd: Paths.repo,
          timeout: "50 minutes",
          env: { CORPUS_TARGETS: targetsFile, CORPUS_REPORT: reportFile, SPAR_BROWSER: engine },
        })
        const written = yield* fs.exists(reportFile)
        if (!written) return yield* Effect.fail(`The ${engine} run wrote no report: ${ran.output.slice(-1500)}`)

        const report = yield* Effect.flatMap(fs.readFileString(reportFile), decodeReport)

        return outcomesOf(report)
      })

      const explored = Effect.fnUntraced(function* (target: Serve.Target, seconds: number) {
        if (target.verifyUrl === null) return { app: target.app, checks: [] }

        const ran = yield* shell.run({
          command: "bun",
          args: [
            "run",
            "bombadil",
            "browser",
            "test",
            "--headless",
            "--instrument-javascript=",
            `--time-limit=${seconds}s`,
            "--output-path",
            `${Paths.results}/explored/${target.app}`,
            "--output-path-overwrite",
            target.verifyUrl,
            "bombadil/spar.ts",
          ],
          cwd: `${Paths.repo}kit`,
          timeout: Duration.seconds(seconds + 60),
        })

        yield* fs.writeFileString(`${Paths.results}/explored/${target.app}.log`, ran.output)

        return { app: target.app, checks: propertyChecks(ran.output, ran.exitCode) }
      })

      const bundleOf = Effect.fnUntraced(function* (entry: Entry) {
        const vite = `${Paths.apps}/${entry.app}/dist/assets`
        const isVite = yield* fs.exists(vite)
        const assets = isVite ? vite : `${Paths.apps}/${entry.app}/dist`
        const exists = yield* fs.exists(assets)
        if (!exists) return []

        const files = (yield* fs.readDirectory(assets)).filter((file) => !file.startsWith("verify"))
        const sized = yield* Effect.forEach(files, (file) =>
          Effect.map(fs.readFile(`${assets}/${file}`), (bytes) => ({
            script: file.endsWith(".js"),
            raw: bytes.byteLength,
            gzip: Bun.gzipSync(new Uint8Array(bytes)).byteLength,
          })),
        )
        const scripts = sized.filter((one) => one.script)

        return [
          { metric: "scriptBytes", value: scripts.reduce((total, one) => total + one.raw, 0), unit: "bytes" },
          { metric: "scriptGzipBytes", value: scripts.reduce((total, one) => total + one.gzip, 0), unit: "bytes" },
        ] satisfies ReadonlyArray<Measure>
      })

      const rebuildAll = Effect.fnUntraced(function* (wanted: (entry: Entry) => boolean) {
        const written = (yield* corpus.entries).filter(wanted)

        yield* builder.install

        return yield* Effect.forEach(
          written.filter((entry) => entry.generation.ok),
          (entry) =>
            Effect.map(builder.build(entry.app, Paths.rootFile(entry.generation.variant ?? "spar")), (built) => ({
              app: entry.app,
              built,
            })),
          { concurrency: 1 },
        )
      })

      const upstreamCommit = shell
        .run({
          command: "git",
          args: ["-C", `${Paths.upstream}/current`, "log", "-1", "--format=%h%x09%cI%x09%s"],
          cwd: Paths.repo,
          timeout: "20 seconds",
        })
        .pipe(Effect.map((ran) => ran.output.trim().split("\t")))

      const run = Effect.fn("Runner.run")(
        function* (asked: {
          readonly engines: ReadonlyArray<Engine>
          readonly exploreSeconds: number
          readonly rebuild: boolean
          readonly apps: ReadonlyArray<string>
        }) {
          const started = yield* Effect.clockWith((clock) => clock.currentTimeMillis)
          const wanted = (entry: Entry) => asked.apps.length === 0 || asked.apps.includes(entry.app)
          const rebuilt = asked.rebuild ? yield* rebuildAll(wanted) : []
          const entries = (yield* corpus.entries).filter(wanted).map((entry) => {
            const again = rebuilt.find((one) => one.app === entry.app)

            return again === undefined ? entry : { ...entry, built: entry.built && again.built.ok }
          })
          const [commit = "", date = "", subject = ""] = yield* upstreamCommit

          yield* fs.makeDirectory(Paths.results, { recursive: true })

          yield* fs.makeDirectory(`${Paths.results}/explored`, { recursive: true })

          const { outcomes, explorations } = yield* Effect.scoped(
            Effect.gen(function* () {
              const targets = yield* Serve.all(entries, shell.marker)
              const targetsFile = `${Paths.results}/targets.json`

              yield* fs.writeFileString(targetsFile, Json.text(targets))

              const perEngine = yield* Effect.forEach(asked.engines, (engine) => inEngine(engine, targetsFile), {
                concurrency: 1,
              })

              const wandered =
                asked.exploreSeconds === 0
                  ? []
                  : yield* Effect.forEach(targets, (target) => explored(target, asked.exploreSeconds), {
                      concurrency: 1,
                    })

              return { outcomes: perEngine.flat(), explorations: wandered }
            }),
          )
          const budgets = yield* Effect.flatMap(
            fs.readFileString(`${Paths.repo}budgets.json`),
            Schema.decodeUnknownEffect(Budgets),
          )
          const apps = yield* Effect.forEach(
            entries,
            Effect.fnUntraced(function* (entry) {
              const used = yield* Effect.provideService(Surface.usedBy(entry), FileSystem.FileSystem, fs)
              const bundle = yield* bundleOf(entry)

              const assembled = appResult(
                entry,
                outcomes.filter((outcome) => outcome.app === entry.app),
                [...bundle, ...startupOf(entry.app, outcomes)],
                used,
              )
              const found = explorations.find((one) => one.app === entry.app)
              const again = rebuilt.find((one) => one.app === entry.app)

              const judged = {
                ...assembled,
                built: again === undefined ? assembled.built : again.built.ok,
                checks: [
                  ...assembled.checks,
                  ...againstThisSpar(again?.built),
                  ...(found?.checks ?? []),
                  ...budgetChecks(assembled.measures, budgets),
                ],
              }

              return { ...judged, standing: standingOf(judged, commit) }
            }),
          )
          const survivors = yield* shell.survivors
          const ended = yield* Effect.clockWith((clock) => clock.currentTimeMillis)
          const record: Run = {
            id: Json.isoOf(started),
            startedAt: Json.isoOf(started),
            sparCommit: commit,
            sparSubject: subject,
            sparDate: date,
            millis: ended - started,
            survivors: survivors.length,
            apps,
          }

          yield* results.record(record)
          yield* fs.writeFileString(`${Paths.results}/run.json`, Json.text(record))

          return record
        },
        Effect.mapError((cause) => new RunnerError({ message: String(cause), cause })),
      )

      return Runner.of({ run })
    }),
  )
}
